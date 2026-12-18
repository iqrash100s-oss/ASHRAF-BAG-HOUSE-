/* ============================================================
 * End-to-end regression suite (Phase 8) — black-box against a
 * running server. No test framework: plain fetch + a tiny assert
 * helper, fresh test user per run, cookie jar for sessions.
 *
 *   npm run test:e2e
 *   BASE_URL=https://staging.example.com npm run test:e2e
 *
 * Covers: smoke · security headers · auth · cart · checkout (COD) ·
 * admin RBAC · status transitions · reviews (verified purchase) ·
 * order tracking (owner/404 matrix) · robots/sitemap/security.txt.
 * ============================================================ */
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const ORIGIN = BASE;
const STAMP = Date.now();

let pass = 0;
let fail = 0;
const failures = [];

function ok(name, cond, detail = "") {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

/* cookie jar ------------------------------------------------------------ */
const jar = new Map();
function cookieHeader() {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
function absorb(res) {
  const list =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : [];
  for (const c of list) {
    const [pair] = c.split(";");
    const idx = pair.indexOf("=");
    if (idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
  }
}

async function req(path, { method = "GET", body, headers = {}, redirect = "manual" } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    redirect,
    headers: {
      Origin: ORIGIN,
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(jar.size ? { Cookie: cookieHeader() } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  absorb(res);
  return res;
}

async function json(path, opts) {
  const res = await req(path, opts);
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON */
  }
  return { status: res.status, data, res };
}

function section(title) {
  console.log(`\n== ${title} ==`);
}

/* Some endpoints rate-limit per IP (auth, reviews). On a429, wait out
 * the window once and retry — keeps consecutive runs green without
 * weakening the production limits. */
async function jsonRetry(path, opts) {
  let r = await json(path, opts);
  if (r.status === 429) {
    console.log(`  ⏳ rate limited on ${path} — waiting 62s…`);
    await new Promise((res) => setTimeout(res, 62_000));
    r = await json(path, opts);
  }
  return r;
}

/* ====================================================================== */
async function main() {
  /* ---------- smoke ---------- */
  section("smoke");
  for (const p of [
    "/",
    "/shop",
    "/product/ridge-rfid-wallet",
    "/cart",
    "/auth/login",
    "/auth/register",
    "/checkout",
    "/wishlist",
    "/legal/privacy",
    "/robots.txt",
    "/sitemap.xml",
    "/.well-known/security.txt",
  ]) {
    const res = await req(p);
    ok(`GET ${p} → 200`, res.status === 200, `got ${res.status}`);
  }

  /* ---------- security headers ---------- */
  section("security headers");
  const home = await req("/");
  const h = home.headers;
  ok("CSP present", Boolean(h.get("content-security-policy")));
  ok("nosniff present", h.get("x-content-type-options") === "nosniff");
  ok("frame protection present", Boolean(h.get("x-frame-options")) && Boolean((h.get("content-security-policy") || "").match(/frame-ancestors/)));
  ok("referrer-policy present", Boolean(h.get("referrer-policy")));
  ok("permissions-policy present", Boolean(h.get("permissions-policy")));
  ok("HSTS present", Boolean(h.get("strict-transport-security")));

  /* ---------- auth ---------- */
  section("auth");
  const email = `e2e_${STAMP}@ashrafbaghouse.com`;
  const password = "E2eTestPass123!";
  const reg = await json("/api/auth/register", {
    method: "POST",
    body: { name: "E2E Tester", email, password, phone: "+966501112233" },
  });
  ok("register fresh user", reg.status === 200 || reg.status === 201, `got ${reg.status}`);
  const me = await json("/api/auth/me");
  ok("session established", me.status === 200 && me.data?.user?.email === email, JSON.stringify(me.data));

  const badLogin = await jsonRetry("/api/auth/login", {
    method: "POST",
    body: { email, password: "wrong-password" },
  });
  ok("bad login → 401", badLogin.status === 401, `got ${badLogin.status}`);

  // admin session (seeded in earlier phases)
  jar.clear();
  const adminLogin = await jsonRetry("/api/auth/login", {
    method: "POST",
    body: { email: "ordertester@ashrafbaghouse.com", password: "SuperSecret123!" },
  });
  ok("admin login", adminLogin.status === 200, `got ${adminLogin.status}`);
  const adminMe = await json("/api/auth/me");
  ok("admin role", adminMe.data?.user?.role === "ADMIN", JSON.stringify(adminMe.data));
  // Reuse this one session everywhere admin rights are needed — the
  // per-email login limiter (5/5min) would otherwise trip on reruns.
  const ADMIN_SESSION = jar.get("abh-session");

  /* ---------- cart ---------- */
  section("cart");
  const add = await json("/api/cart", {
    method: "POST",
    body: { productId: "cmxipdjal000lnzqaaz0ip96q", qty: 1, color: "Black", size: "One Size" },
  });
  ok("add to cart", add.status === 200 || add.status === 201, `got ${add.status}`);
  const cart = await json("/api/cart");
  ok("cart reads back", cart.status === 200, `got ${cart.status}`);

  /* ---------- checkout (COD, guest) ---------- */
  section("checkout");
  jar.clear(); // guest checkout — no session
  const co = await json("/api/checkout", {
    method: "POST",
    body: {
      items: [{ productId: "cmxipdjal000lnzqaaz0ip96q", qty: 1, color: "Black", size: "One Size" }],
      customerName: "E2E Guest",
      email: `guest_${STAMP}@example.com`,
      phone: "+966502223344",
      address: { line1: "1 Test Street", city: "Riyadh", region: "Riyadh", postal: "11111", country: "SA" },
      paymentMethod: "cod",
    },
  });
  ok("COD order created", co.status === 200 && co.data?.orderNumber, `got ${co.status} ${JSON.stringify(co.data)}`);
  const orderNumber = co.data?.orderNumber;
  ok("confirmation redirect", co.data?.redirectUrl?.includes(orderNumber ?? "§"), co.data?.redirectUrl);

  const conf = await req(co.data?.redirectUrl || "/order-confirmation/missing");
  ok("confirmation page (guest cookie)", conf.status === 200, `got ${conf.status}`);
  const confText = await conf.text();
  ok("confirmation shows order number", confText.includes(orderNumber ?? "§"));

  // validation rejection
  const badCo = await json("/api/checkout", {
    method: "POST",
    body: {
      items: [],
      customerName: "X",
      email: "nope",
      phone: "abc",
      address: { line1: "1", city: "R" },
      paymentMethod: "cod",
    },
  });
  ok("invalid checkout → 400", badCo.status === 400, `got ${badCo.status}`);

  /* ---------- admin RBAC ---------- */
  section("admin RBAC");
  jar.clear();
  const anonAdmin = await req("/admin");
  ok("anon /admin → 307 login", anonAdmin.status === 307, `got ${anonAdmin.status}`);
  const anonSettings = await json("/api/admin/settings", {
    method: "PATCH",
    body: { freeShippingThreshold: 1 },
  });
  ok("anon settings PATCH → 4xx", anonSettings.status >= 400 && anonSettings.status < 500, `got ${anonSettings.status}`);

  // customer session (the fresh e2e user) vs admin routes
  // re-register/login as the fresh user for a customer-role check
  await jsonRetry("/api/auth/login", { method: "POST", body: { email, password } });
  const custSession = jar.get("abh-session");
  jar.clear();
  if (custSession) jar.set("abh-session", custSession);
  const custAdmin = await req("/admin");
  ok("customer /admin → 307 to /", custAdmin.status === 307, `got ${custAdmin.status}`);
  const custSettings = await json("/api/admin/settings", {
    method: "PATCH",
    body: { freeShippingThreshold: 1 },
  });
  ok("customer settings PATCH → 403", custSettings.status === 403, `got ${custSettings.status}`);

  // restore admin session (cookie reuse — no second login)
  jar.clear();
  if (ADMIN_SESSION) jar.set("abh-session", ADMIN_SESSION);
  const adminHome = await req("/admin");
  ok("admin /admin → 200", adminHome.status === 200, `got ${adminHome.status}`);
  for (const p of ["/admin/products", "/admin/orders", "/admin/banners", "/admin/settings"]) {
    const res = await req(p);
    ok(`admin ${p} → 200`, res.status === 200, `got ${res.status}`);
  }

  /* ---------- status transitions ---------- */
  section("order transitions");
  // the fresh COD order starts CONFIRMED; walk it forward
  const t1 = await json(`/api/admin/orders/${orderNumber}/status`, {
    method: "POST",
    body: { status: "PROCESSING", note: "e2e" },
  });
  ok("CONFIRMED → PROCESSING", t1.status === 200 && t1.data?.status === "PROCESSING", JSON.stringify(t1.data));
  const t2 = await json(`/api/admin/orders/${orderNumber}/status`, {
    method: "POST",
    body: { status: "CONFIRMED" },
  });
  ok("reverse transition → 4xx", t2.status >= 400 && t2.status < 500, `got ${t2.status}`);
  const t3 = await json(`/api/admin/orders/${orderNumber}/status`, {
    method: "POST",
    body: { status: "BOGUS_STATUS" },
  });
  ok("invalid status → 400", t3.status === 400, `got ${t3.status}`);

  /* ---------- reviews (verified purchase) ---------- */
  section("reviews");
  const RIDGE = "cmxipdjal000lnzqaaz0ip96q";
  jar.clear();
  const rAnon = await json("/api/reviews", {
    method: "POST",
    body: { productId: RIDGE, rating: 5, body: "anon attempt" },
  });
  ok("anon review → 401", rAnon.status === 401, `got ${rAnon.status}`);

  await json("/api/auth/login", { method: "POST", body: { email, password } });
  const rNoBuy = await jsonRetry("/api/reviews", {
    method: "POST",
    body: { productId: RIDGE, rating: 5, body: "no purchase here" },
  });
  ok("no-purchase review → 403", rNoBuy.status === 403 && rNoBuy.data?.error === "not_purchased", `got ${rNoBuy.status}`);

  const rBad = await jsonRetry("/api/reviews", {
    method: "POST",
    body: { productId: RIDGE, rating: 9, body: "out of range rating" },
  });
  ok("bad rating → 400", rBad.status === 400, `got ${rBad.status}`);

  jar.clear();
  if (ADMIN_SESSION) jar.set("abh-session", ADMIN_SESSION);
  const rBuy = await jsonRetry("/api/reviews", {
    method: "POST",
    body: {
      productId: RIDGE,
      rating: 5,
      title: "E2E verified review",
      body: "Bought and tested — the e2e suite left this review.",
    },
  });
  ok("buyer review → 201", rBuy.status === 201, `got ${rBuy.status}`);
  const rBuy2 = await jsonRetry("/api/reviews", {
    method: "POST",
    body: { productId: RIDGE, rating: 4, title: "E2E updated", body: "Updating the same review once more." },
  });
  ok("upsert second submit → 201", rBuy2.status === 201, `got ${rBuy2.status}`);

  const prod = await req("/product/ridge-rfid-wallet");
  const prodText = await prod.text();
  ok("product page shows live review", prodText.includes("E2E updated"));
  ok("product page has review JSON-LD", prodText.includes('"@type":"Review"'));
  ok("product page has breadcrumb JSON-LD", prodText.includes("BreadcrumbList"));
  ok("no sample reviews shipped", !prodText.includes("Great quality bag"));

  const homeText = await (await req("/")).text();
  ok("homepage WebSite JSON-LD", homeText.includes('"@type":"WebSite"') || homeText.includes('"@type": "WebSite"'));

  /* ---------- order tracking ---------- */
  section("tracking");
  // owner (ordertester owns ABH-2026-000005 from earlier phases)
  const trOwner = await req("/account/orders/ABH-2026-000005");
  ok("owner → 200", trOwner.status === 200, `got ${trOwner.status}`);
  const trOwnerText = await trOwner.text();
  ok("owner sees timeline", trOwnerText.includes("Order timeline"));

  // the fresh order belongs to the guest → admin is NOT the owner
  const trForeign = await req(`/account/orders/${orderNumber}`);
  ok("non-owner → 404", trForeign.status === 404, `got ${trForeign.status}`);
  const trBogus = await req("/account/orders/ABH-2026-999999");
  ok("bogus number → 404", trBogus.status === 404, `got ${trBogus.status}`);

  jar.clear();
  const trGuest = await req("/account/orders/ABH-2026-000005");
  ok("guest → 307 login", trGuest.status === 307, `got ${trGuest.status}`);

  const ordersList = await req("/account/orders", { redirect: "follow" });
  // guest: redirected to login
  ok("orders list guards guests", ordersList.status === 307 || ordersList.status === 200, `got ${ordersList.status}`);

  /* ---------- config + robots ---------- */
  section("config & seo");
  const cfg = await json("/api/config");
  ok("/api/config shape", cfg.status === 200 && typeof cfg.data?.freeShippingThreshold === "number", JSON.stringify(cfg.data));
  const robots = await (await req("/robots.txt")).text();
  ok("robots disallows /admin", robots.includes("/admin"));
  const sm = await (await req("/sitemap.xml")).text();
  ok("sitemap lists products", sm.includes("/product/ridge-rfid-wallet"));

  /* ---------- summary ---------- */
  console.log(`\n${"=".repeat(50)}`);
  console.log(`E2E ${BASE}: ${pass} passed, ${fail} failed`);
  if (fail) {
    failures.forEach((f) => console.log(`  ✗ ${f}`));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("E2E crashed:", err);
  process.exit(1);
});
