# Ashraf Bag House — Architecture & Folder Structure
### Premium Bag Store E-Commerce · PHASE 1–9 Document

---

## 1. Brand Identity

| Field | Value |
|---|---|
| **Brand Name** | **Ashraf Bag House** (أشرف بيت الحقائب) |
| Tagline (EN) | Carry the Journey |
| Tagline (AR) | احمل رحلتك |
| Business Type | Bags & Accessories Store |
| Design Style | Modern · Luxury · Minimal · Premium |
| Default Currency | SAR (configurable → USD, PKR) |
| Languages | English + Arabic (full RTL) |
| Color System | **Onyx & Gold** — deep near-black surfaces, champagne-gold accent, warm ivory neutrals |
| Typography | Display: *Playfair Display* · Body: *Inter* · Arabic: *Tajawal* (self-hosted via `next/font`, zero layout shift) |

> The brand name, currency, colors, and copy live in **`src/lib/site.ts`** (single source of truth).
> Changing the store name or currency never touches component code.

---

## 2. Technology Stack (stable, compatible versions)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router, React, TypeScript)** | Server components for SEO/fast pages, API routes for backend, file-based routing |
| Styling | **Tailwind CSS** | Design-token driven, dark mode via CSS variables, minimal CSS |
| Backend | **Next.js Route Handlers (`src/app/api/**`)** | Single deployable, typed end-to-end |
| Database | **PostgreSQL + Prisma ORM** | Typed queries, migrations, relations, validation |
| Auth | **NextAuth-style session auth (credentials + bcrypt)** | Role-based access (customer/admin), Phase 4 |
| Payments | **Payment gateway adapter interface** (Stripe/Tap/HyperPay-ready) | No raw card data ever touches our servers |
| Images | **Local `/public/images` + `next/image`** (Cloud storage adapter later) | Optimized, WebP/AVIF, lazy loaded |
| State | **React Context + `localStorage` persistence** (cart, wishlist, theme, locale) | No heavyweight state lib needed |
| Validation | **Zod** | Shared client/server schema validation |

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  React Components · Theme(Light/Dark) · Locale(EN/AR + RTL)     │
│  Cart/Wishlist Context (localStorage-persistent)                │
└──────────────────────────┬──────────────────────────────────────┘
                           │ fetch (typed)
┌──────────────────────────▼──────────────────────────────────────┐
│                     NEXT.JS SERVER (App Router)                 │
│  ┌──────────────┐  ┌──────────────────┐  ┌───────────────────┐  │
│  │ Server       │  │ Route Handlers   │  │ Middleware        │  │
│  │ Components   │  │ /api/**  (Zod)   │  │ locale + auth +   │  │
│  │ (SSR/SSG)    │  │ rate-limited     │  │ security headers  │  │
│  └──────┬───────┘  └────────┬─────────┘  └───────────────────┘  │
│         │                   │                                    │
│  ┌──────▼───────────────────▼────────────────────────────────┐  │
│  │              SERVICE LAYER  (src/lib/**)                   │  │
│  │  products.service · orders.service · auth.service …        │  │
│  └──────────────────────────┬────────────────────────────────┘  │
└─────────────────────────────┼───────────────────────────────────┘
                              │ Prisma Client (pooled)
┌─────────────────────────────▼───────────────────────────────────┐
│                     POSTGRESQL DATABASE                          │
│  Users · Categories · Products · ProductImages · Variants       │
│  Cart/CartItems · Orders/OrderItems · Payments · Reviews        │
│  Wishlist · Addresses · Coupons · Inventory                     │
└─────────────────────────────────────────────────────────────────┘

External services (require API keys — clearly marked in .env.example):
  • Payment gateway      • Email/transactional (`src/lib/email/*` — Resend-compatible,
                        console `[email]` fallback when keys are absent)
  • Cloud image storage  • Analytics (optional)
```

**Key principles**

1. **Server-first rendering** — homepage/product pages render on the server for SEO and Core Web Vitals; interactive islands (cart, filters) hydrate on the client.
2. **Service layer** — components never touch the DB directly; they call typed services in `src/lib/`. **Since Phase 2 the service (`products.ts`) queries PostgreSQL through Prisma** and silently falls back to the typed sample catalog if the DB is unreachable — components never know which source answered. Server pages pass plain data to client islands; URL search-params are the single source of truth for filters.
3. **Design tokens, not hard-coded colors** — every color/spacing/radius is a CSS variable (`--color-gold`, `--surface`, …) exposed to Tailwind. Light/dark themes = swapping variable values on `<html>`.
4. **Single-pass i18n + settings** — a `SettingsProvider` holds `{locale, dir, currency}` (`en`→LTR, `ar`→RTL), dictionaries live in `src/i18n/`, `<html dir>` flips automatically, persisted in `localStorage`, no-FOUC bootstrap script in the root layout. Currency conversion happens only at display time (`lib/format.ts`).

---

## 4. Folder Structure (complete target tree)

```
ashraf-bag-house/
├── README.md                     # Install commands, phase roadmap, env setup
├── ARCHITECTURE.md               # This document
├── package.json
├── next.config.ts                # image domains, security headers, i18n-safe config
├── tsconfig.json
├── postcss.config.mjs            # Tailwind plugin
├── .env.example                  # every required key, documented
├── scripts/e2e.mjs                # ✅ PHASE 8  black-box E2E regression suite
├── tests/unit.test.ts             # ✅ PHASE 8  node:test unit suite (npm test)
├── DEPLOYMENT.md                  # ✅ PHASE 9  production runbook
├── Dockerfile                     # ✅ PHASE 9  multi-stage image (migrate at boot)
├── docker-compose.yml             # ✅ PHASE 9  app + PostgreSQL16 + Caddy
├── Caddyfile                      # ✅ PHASE 9  auto-HTTPS reverse proxy
│
├── prisma/
│   ├── schema.prisma             # FULL database schema (all 15 tables)
│   └── seed.ts                   # realistic sample products/categories
│
├── public/
│   └── images/                   # hero, categories, products (generated, optimized)
│
└── src/
    ├── middleware.ts             # locale detection, security headers, admin guard
    │
    ├── app/
    │   ├── layout.tsx            # root layout: fonts, theme/lang bootstrap, header/footer
    │   ├── globals.css           # Tailwind + design tokens (light/dark)
│   ├── page.tsx              # HOMEPAGE (server: live counts from DB)
│   ├── robots.ts             # SEO
│   ├── sitemap.ts            # SEO (static + /shop/[slug] + /product/[slug])
│   ├── error.tsx             # error handling
│   ├── loading.tsx           # loading states (skeletons)
│   ├── not-found.tsx         # 404
│   ├── shop/
│   │   ├── page.tsx          # ✅ PHASE 2  catalog grid + URL filters
│   │   └── [slug]/page.tsx   # ✅ PHASE 2  category landing (SSG ×12)
│   ├── product/[slug]/       # ✅ PHASE 2  product detail + JSON-LD (SSG ×12)
│   ├── search/page.tsx       # ✅ PHASE 2  full results (noindex)
│   ├── cart/page.tsx         # ✅ PHASE 3  full bag page (noindex)
│   ├── wishlist/page.tsx     # ✅ PHASE 3  wishlist page (noindex)
│   ├── auth/
│   │   ├── login/ register/ forgot-password/ reset-password/   ✅ PHASE 4
│   ├── account/              # ✅ PHASE 4  layout + profile/orders/addresses/security
│   ├── api/
│   │   ├── search/route.ts   # ✅ PHASE 2  live suggestions
│   │   ├── products/route.ts # ✅ PHASE 2  ?ids= batch hydration
│   │   ├── cart/route.ts     # ✅ PHASE 3  cart CRUD (GET/POST/PUT/PATCH/DELETE)
│   │   ├── wishlist/route.ts # ✅ PHASE 3  wishlist (GET/POST/DELETE)
│   │   ├── auth/route.ts     # ✅ PHASE 4  register · login · logout · me · forgot · reset
│   │   ├── account/route.ts  # ✅ PHASE 4  profile · password · addresses
│   │   ├── checkout/route.ts # ✅ PHASE 5  place order (quote → stock tx → payment)
│   │   ├── payments/         # ✅ PHASE 5  tap & stripe webhooks (re-fetch)
│   │   ├── config/route.ts   # ✅ PHASE 6  public store config (shipping/COD/announcement)
│   │   ├── reviews/route.ts   # ✅ PHASE 7  verified-purchase review writes
│   │   └── admin/            # ✅ PHASE 6  products · orders/status · banners · settings
│   ├── admin/                # ✅ PHASE 6  dashboard · products · orders · banners · settings
│   └── (routes added by phase)
│       ├── order-confirmation/[orderNumber]/   # ✅ PHASE 5  real payment status
│       └── account/orders/[orderNumber]/      # ✅ PHASE 7  owner-only tracking + timeline
│
├── proxy.ts                  # ✅ PHASE 4  session guard for /account & /admin
│
├── components/
│   ├── layout/               # Header, AnnouncementBar, MobileNav, SearchBar, Footer
│   ├── home/                 # Hero, CategoryGrid, ProductRail, OfferBanner,
│   │                         # Reviews, Newsletter, InstagramGrid, FeaturedCollections
│   ├── shop/                 # ✅ ShopBrowser, ShopFilters, ShopToolbar, SearchResults
│   ├── product/              # ✅ Gallery, ProductInfo, ProductPurchase, Reviews, Related
│   ├── cart/                 # ✅ CartDrawer, WishlistDrawer, CartPageContent, WishlistPageContent
│   ├── checkout/             # ✅ PHASE 5  CheckoutPageContent, OrderConfirmation
│   ├── admin/                # ✅ PHASE 6  AdminShell + admin section views
│   ├── auth/                 # ✅ Login/Register/Forgot/Reset forms
│   ├── account/              # ✅ AccountShell, Profile, Orders, AddressBook, Password
│   ├── products/             # ProductCard, ProductGrid, Rating, Price, QuickView
│   ├── admin/                # ✅ PHASE 6  AdminShell, Dashboard, Products, Orders, Banners, Settings
│   └── ui/                   # Button, Badge, Input, Skeleton, Drawer, Breadcrumb…
    │
    ├── i18n/
    │   ├── en.ts                 # English dictionary
    │   ├── ar.ts                 # Arabic dictionary
    │   └── index.ts              # locale helpers
    │
    ├── lib/
│   ├── site.ts               # ★ brand name, currencies, nav, site config
│   ├── constants.ts          # categories, order statuses, shipping rules
│   ├── format.ts             # currency/number/date formatting (locale-aware)
│   ├── auth.ts               # ✅ sessions (SHA-256 at rest), bcrypt-12, guards, CSRF
│   ├── rate-limit.ts         # ✅ in-memory sliding window (auth endpoints)
│   ├── session-cookie.ts     # ✅ cookie name shared with proxy.ts (edge-safe)
│   ├── products.ts           # ✅ async catalog service: Prisma + sample fallback
│   ├── sample-catalog.ts     # typed12-product catalog (seed source + fallback)
│   ├── shop-params.ts        # pure URL ⇄ filter helpers (client + server safe)
│   ├── db.ts                 # Prisma client singleton (dev-HMR safe)
│   ├── validation.ts         # Zod schemas (shared client/server)
│   ├── orders.ts             # ✅ PHASE 5  quote → transactional create → markOrderPaid
│   ├── payments/             # ✅ PHASE 5  gateway adapters (tap, stripe) + registry
│   ├── email/                # ✅ PHASE 7  Resend-compatible adapter + console fallback
│   ├── notifications.ts      # ✅ PHASE 7  order/reset templates + fire-and-forget sends
│   ├── reviews.ts            # ✅ PHASE 7  verified-purchase rules + rating recompute
│   ├── orderStatus.ts        # ✅ status labels/badges + TRANSITIONS (client-safe)
│   ├── settings.ts           # ✅ PHASE 6  StoreSettings + banners (DB → site.ts fallback)
│   ├── store-config.ts       # ✅ PHASE 6  cached client config from GET /api/config
│   └── utils.ts              # cn() class merger, slugify, etc.
    │
    ├── context/
    │   ├── ThemeProvider.tsx     # light/dark + persistence + no-FOUC
    │   ├── SettingsProvider.tsx  # EN/AR + RTL + currency + persistence
    │   ├── CartProvider.tsx      # cart + wishlist (localStorage-persistent)
    │   └── UIProvider.tsx        # global quick-view modal state
    │
    └── types/
        └── index.ts              # Product, Category, CartItem, Order, Review…
```

---

## 5. Data Model (Prisma / PostgreSQL — full schema in `prisma/schema.prisma`)

```
User ──< Address ──< Order ──< OrderItem >── Product ──< ProductImage
  │        │           │           │            └──< ProductVariant (color/size/stock/SKU)
  │        │        Payment        │
  │        │                       └── Coupon (applied)
  │     Review >── Product        Cart ──< CartItem >── Product
  └──< Wishlist >── Product       Inventory (per-variant qty, low-stock threshold)
Category (self-referencing parent/child) ──< Product
```

- **Money is stored as integer minor units** (`priceFils`/cents) — never floats.
- **SKUs are unique**, one `ProductVariant` per color×size combination with its own stock.
- **Phase 2 shape of `Product`**: `brand` (Signature/Luxe/Urban/Trek), `colors Json`
  (`[{name, hex}]` — colour filter runs in JS over the JSON column), `sizes String[]`,
  implicit m2m `ProductCategories`, `ProductImage` rows ordered by `sortOrder`.
- **Order status workflow**: `PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED`
  (branches: `CANCELLED`, `REFUNDED`) — enforced by an enum + guarded status-transition API.
- **Passwords**: bcrypt hashed (never reversible), roles: `CUSTOMER | ADMIN`.
- **Card data**: NEVER stored — only gateway tokens/references in `Payment`.

---

## 6. Request Flows

**Homepage (server-rendered, Phase 1→2)**
```
page.tsx (server) → Promise.all(getBestSellers, getNewArrivals, getCategoryCounts)
                  → lib/products.ts (Prisma ⇄ sample fallback) → client sections
```

**Shop / category / search (Phase 2)**
```
/shop?brand=…&color=…&sort=…   → parseShopParams() → getFilteredProducts() (Prisma)
   → ShopBrowser (client): filters patch the URL (shallow routing), server re-renders grid
/shop/[slug]                   → category forced, SSG via generateStaticParams (12 pages)
/search?q=…                    → searchProducts() (name/nameAr/SKU/brand, EN+AR)
GET /api/search?q=…            → top-8 suggestions for the header's live search
GET /api/products?ids=a,b      → batch hydration for the wishlist drawer
```

**Product detail (Phase 2)**
```
/product/[slug] (SSG ×12) → getProductBySlug → Gallery + ProductInfo (client island)
   → JSON-LD: Product + Offer (SAR, InStock/OutOfStock) + AggregateRating
   → metadata: title/description/canonical/OG image per product
   → RelatedSection (same category) + static reviews block
```

**Auth & account (Phase 4)**
```
Register/Login form → POST /api/auth/{register,login} (Zod + rate limit + Origin check)
   → bcrypt verify/create (cost12, dummy-compare on unknown email)
   → Session row (id = SHA-256(token)) + httpOnly `abh-session` cookie
   → mergeGuestIntoUser(): browsing cart & wishlist move onto the account
Guard: proxy.ts (cookie presence) → layout requireUser() (real session check)
Forgot: POST /api/auth/forgot → PasswordReset row (hashed,1h, single-use)
        → link to console until the Phase-7 email provider is attached
Reset:  POST /api/auth/reset → new password + revoke ALL sessions
Account: /account → profile PATCH · orders (live query) · addresses CRUD · change password
         (revokes every session except the current one)
```

**Cart & wishlist (Phase 3 — API persistence)**
```
CartProvider (client) ── localStorage mirror (instant + offline fallback)
     │  load: GET /api/cart + /api/wishlist → union-merge with local → PUT differences
     │  mutations: optimistic local update + background POST/PATCH/DELETE (never blocks UI)
     ▼
/api/cart · /api/wishlist  →  Zod-validated  →  guest httpOnly cookie `abh-guest`
     ▼
PostgreSQL: Cart ─< CartItem (color/size/qty) · Wishlist (guestId, productId)
     ▲
/cart page (summary + cross-sell) · /wishlist page (grid via /api/products?ids=)
   both noindexed; Phase 4 attaches userId to the same rows on login
```

**Add to cart (works already in Phase 1)**
```
ProductCard "Add" → CartProvider.add() → localStorage → header badge updates
                                   └─ (Phase 3) syncs with POST /api/cart
```

**Checkout (Phase 5)**
```
/checkout (server: saved addresses) → CheckoutPageContent → Zod (client)
   → POST /api/checkout  {items: productId+qty only, customer, address, method}
        ├─ quoteOrder(): DB prices + availability + shipping → TOTAL (never client math)
        ├─ cod  → createOrder tx: atomic stock decrement + Order + Payment(COD/PENDING)
        │          + OrderEvent → order CONFIRMED → /order-confirmation/[number]
        └─ tap/stripe (keys required, else 409 gateway_unavailable)
               → gateway.createCheckout(total, ref=orderNumber) FIRST (no orphan orders)
               → createOrder tx (order PENDING, Payment CARD/PENDING + chg_/cs_ id)
               → browser redirected to the hosted gateway page
   Return: /order-confirmation/[number]?via=… → ONE server-side gateway.verify()
   Webhook: POST /api/payments/{tap,stripe}/webhook → signature/hashstring check
            → RE-FETCH charge from the gateway API (payload never trusted)
            → amount+currencey == order → markOrderPaid() idempotent:
              Payment→CAPTURED (last4 only) · PENDING→CONFIRMED · OrderEvent
Access: `abh-order` one-time cookie (set at creation) OR owning session; everyone
        else → real 404 via proxy existence check (no order-number probing)
Stock:  updateMany{stock gte qty} decrement inside the tx — shortage aborts all
NEVER accepts/stores raw card data · never fakes a success state
```

**Admin (Phase 6)**
```
Guard:   proxy.ts /admin → DB session + role ADMIN (pre-render, correct status)
         → layout requireAdmin() (defence) → every admin API getSessionAdmin() (403)
Products create/update → Zod adminProductSchema → tx (images replaced wholesale,
         categories set, colors Json + sizes) · duplicate slug/SKU →409 · delete = unpublish
Orders  list/detail (server queries) → POST /api/admin/orders/[n]/status
         → transitionOrder(): TRANSITIONS whitelist, claim updateMany{status},
         + OrderEvent · CANCELLED → stock increment back + payment PENDING→FAILED
         · REFUNDED → payment CAPTURED→REFUNDED · no manual "mark paid"
Banners/Settings → admin CRUD · quoteOrder() reads StoreSettings (authoritative) ·
         client display via GET /api/config (site.ts defaults until saved)
```

---

**Notifications & reviews (Phase 7)**

- **Tracking** `/account/orders/[orderNumber]` — `proxy.ts` verifies existence +
  ownership on document loads (real 404 via the `/404` rewrite), the page
  re-verifies with `getOrderForAccess` and renders the `OrderEvent` timeline.
- **Email** — `sendEmail()` never throws: with `EMAIL_API_KEY` + `EMAIL_FROM` it
  POSTs to the Resend-compatible API, otherwise it prints the full message as
  `[email] …` in the server console. Triggers: `checkout` (admin + COD
  confirmation), `markOrderPaid` (card confirmation), `transitionOrder` (status
  mail), `auth/forgot` (reset link).
- **Reviews** — verified purchase (order for that product, not
  CANCELLED/REFUNDED) → upsert on `@@unique([productId, userId])` → recompute
  `product.rating`/`reviewCount`. Auto-published; the product page fetches the
  live list + the caller's eligibility.

## 7. Security Baseline (implemented progressively)

| Control | Where |
|---|---|
| Password hashing (bcrypt, cost 12) | ✅ Phase 4 (`lib/auth.ts`) |
| Zod input validation on every API | ✅ from Phase 2 |
| Route guard (`proxy.ts` → /account presence, /admin **session+role**) | ✅ Phase 4 + 6 (three-layer RBAC) |
| Real-404 pre-checks (existence/access before render) | ✅ Phase 5 (`proxy.ts` detail routes — PPR shell can't soft-404) |
| Rate limiting on auth, checkout, admin & review APIs (per-IP + per-email) | ✅ Phases 4–7 (`lib/rate-limit.ts`) · asserted by E2E Phase 8 |
| Security headers (CSP, X-Frame-Options…) | `next.config.ts` |
| HttpOnly/SameSite cookies for sessions | ✅ Phase 4 (`abh-session`, SHA-256 at rest) |
| Origin check on state-changing requests | ✅ Phase 4 (`assertSameOrigin`) |
| Env secrets only via `.env` (git-ignored) | `.env.example` documents each |
| Payment via hosted gateway pages only | ✅ Phase 5 (Tap/Stripe re-fetch verification, last4 only, amount match) |
| Order access (one-time cookie or owner;404 otherwise) | ✅ Phase 5 (`lib/orders.ts getOrderForAccess` + proxy) |
| Order workflow enforced server-side (transition whitelist + events) | ✅ Phase 6 (`lib/orderStatus.ts TRANSITIONS`) |
| Admin mutations: admin-only + Origin + Zod + rate limit | ✅ Phase 6 (`/api/admin/*`) |
| Review writes: session + Origin + rate limit + **server-side purchase check** | ✅ Phase 7 (`/api/reviews`) |
| Email is never faked: configured → provider, otherwise honest console `[email]` | ✅ Phase 7 (`lib/email/index.ts`) |
| Response hardening: CSP · nosniff · frame protection · Referrer-Policy · Permissions-Policy · COOP · HSTS | ✅ Phase 8 (`next.config.ts headers()`) |
| Vulnerability disclosure contact | ✅ Phase 8 (`/.well-known/security.txt`) |
| Regression coverage: unit (workflows/schemas/money) + black-box E2E | ✅ Phase 8 (`npm test`, `npm run test:e2e`) |

---

**Hardening, performance & testing (Phase 8)**

- **Headers** — `next.config.ts headers()` applies one CSP + hardening set to
  every response (the proxy matcher only covers some routes). The CSP stays
  strict because the app has no external origins; `frame-ancestors` currently
  allows `*.e2b.app` for the preview — pin to `'none'` on production.
- **Disclosure** — `/.well-known/security.txt` publishes the contact address.
- **Images & loading** — every thumbnail/product image runs through
  `next/image` (no raw `<img>` remains), the hero is `priority` for LCP, fonts
  are `next/font` self-hosted (zero CLS), and `/shop` + `/admin` ship their own
  skeleton `loading.tsx` states.
- **Structured data** — homepage `WebSite`+`Organization`, product
  `BreadcrumbList` + real `Review` nodes (Phase 7's live reviews).
- **Tests** — `npm test` (Node's built-in runner + `tsx`, zero new deps) covers
  the transition graph, bilingual labels, all Zod schemas and money math;
  `npm run test:e2e` is a black-box suite (smoke, headers, auth, cart,
  checkout, RBAC, transitions, reviews, tracking, SEO files) with per-run fresh
  users, cookie reuse to respect login limits, and a 429 backoff.
- **Audit** — the 4 high advisories are Prisma CLI transitive deps (dev
  tooling); fixing requires Prisma 7 → Phase 9, not `--force`.

## 8. Installation & Run Commands

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (copy and fill keys)
cp .env.example .env.local

# 3. Database (Phase 2 — embedded PostgreSQL, no sudo)
npm run db:start                # 127.0.0.1:5433, data in ../.ashraf-pgdata
npx prisma migrate deploy       # apply committed migrations
npm run db:seed                 # idempotent:12 categories + 12 products
npx prisma migrate dev --name x # (dev) create a new migration
npx prisma studio               # (dev) database browser

# 4. Start dev server (http://localhost:3000)
npm run dev

# 5. Production build (requires the DB running for static generation)
npm run build && npm start

# 6. Lint
npm run lint
```

> Keep the PostgreSQL data directory **outside the project** (default
> `../.ashraf-pgdata`) — WAL writes inside the repo stall the Next.js watcher.

---

**Production operations (Phase 9)**

- **Config** — `site.url` follows `NEXT_PUBLIC_SITE_URL` (set before build);
  all cookies carry `Secure` in production; `X-Powered-By` is off; a
  self-contained `global-error.tsx` covers root-layout failures.
- **Health** — `GET /api/health` pings the database (`SELECT 1`): `200 ok` /
  `503 degraded` with uptime + latency — the deployment monitor endpoint.
- **Delivery** — `DEPLOYMENT.md` is the single runbook (env table, managed PG,
  VPS/systemd/nginx, Docker, DNS/webhook cutover, verification, rollback);
  `Dockerfile` + `docker-compose.yml` ship a working container stack.
- **Dependency posture** — Prisma 7 was evaluated in Phase 9 and reverted:
  it still pulls the vulnerable `effect` (dev-only CLI path) while requiring
  a datasource/adapter migration — revisit when upstream patches it.

## 9. Phase Roadmap

| Phase | Scope | Status |
|---|---|---|
| **1** | Setup · architecture · branding · homepage · theme · RTL/i18n · sample catalog | ✅ Done |
| **2** | Catalog, categories, search, filters, product detail (PostgreSQL live) | ✅ Done |
| **3** | Cart & wishlist (full persistence + API) | ✅ Done |
| **4** | Auth: register/login/forgot/reset + account area | ✅ Done |
| **5** | Checkout + payment gateway integration (COD + Tap/Stripe) | ✅ Done |
| **6** | Admin dashboard, inventory, orders, banners, settings (RBAC) | ✅ Done |
| 7 | Order tracking, notifications, reviews | ✅ Done |
| 8 | SEO, security hardening, performance, testing | ✅ Done |
| 9 | Production deployment & domain | ✅ Done |

---

*Services requiring API keys (never committed): `TAP_SECRET_KEY`, `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET` (COD needs none), `EMAIL_*`, `STORAGE_*`, `DATABASE_URL` —
all documented in `.env.example`.*
