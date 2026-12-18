# Ashraf Bag House — Premium Bag Store 🛍️

**Modern luxury e-commerce for bags & accessories · English + Arabic (RTL) · SAR/USD/PKR**

| | |
|---|---|
| **Brand** | Ashraf Bag House (أشرف بيت الحقائب) — *Carry the Journey* |
| **Stack** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL + Prisma |
| **Style** | Onyx & Gold · Playfair Display + Inter + Tajawal (Arabic) |
| **Phase** | ✅ **PHASE 1–9 COMPLETE** — branding · catalog · cart · auth · checkout/payments · admin · tracking/notifications/reviews · hardening/tests/SEO · **production deployment & domain** |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (copy + fill real keys as you enable phases)
cp .env.example .env.local

# 3. Start the local database — embedded PostgreSQL, no sudo/system service
npm run db:start            # runs on 127.0.0.1:5433 (data in ../.ashraf-pgdata)

# 4. Create tables + load the12-product sample catalog
npx prisma migrate deploy   # apply committed migrations
npm run db:seed

# 5. Run the dev server → http://localhost:3000
npm run dev

# 6. Production build
npm run build && npm start

# 7. Lint / type-check
npm run lint

# 8. Tests — unit (Node built-in runner) + E2E regression (server must be up)
npm test
npm run test:e2e
```

No API keys are needed for Phases 1–2 — the catalog runs on local PostgreSQL
(`DATABASE_URL` points at the embedded dev database; see `.env.example`).

---

## What's Included in Phase 1

- ✅ **Full project architecture** — see [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- ✅ **Premium branding** — logo/monogram, Onyx & Gold design tokens, luxury typography
- ✅ **Complete homepage** — announcement bar, sticky header with mega-menu, live search,
  hero slider, trust strip, shop-by-category with **working filters**, best sellers,
  new arrivals, featured collections, winter-sale band with **live countdown & copy code**,
  customer reviews, newsletter (validated), Instagram grid, professional footer
- ✅ **Light & dark themes** — no flash of wrong theme, persisted, system-aware
- ✅ **Full Arabic RTL** — one-tap EN ⇄ AR, direction flips, Arabic typography, localized content
- ✅ **Configurable currency** — SAR / USD / PKR switcher in the footer, all prices reformat live
- ✅ **Functional cart & wishlist** — add/remove/quantity/subtotal, free-shipping progress bar,
  both persisted in `localStorage`, badge counts in the header
- ✅ **Quick View modal** — colour/size selection, quantity, add-to-cart from anywhere
- ✅ **Real content pages** — About, Shipping & Returns, FAQ, Privacy, Terms (bilingual)
- ✅ **SEO foundation** — metadata, Open Graph, Twitter cards, `robots.txt`, `sitemap.xml`,
  Organization structured data, SEO-friendly canonical URLs, image alt text
- ✅ **Error handling** — global error boundary with retry, styled 404, route loading skeletons
- ✅ **12 sample products** with generated photography, ratings, SKUs, stock, variants
- ✅ **Full database schema** — `prisma/schema.prisma` with all 15 tables, relations, enums
- ✅ **Production build passes** · ESLint clean · TypeScript strict

---

## What's Included in Phase 2 (catalog — PostgreSQL live)

- ✅ **Real database** — embedded PostgreSQL (no sudo), Prisma migrations (`init`,
  `colors_sizes_images`), seeded with **12 products, 12 categories, images, colours, brands**
- ✅ **Service layer with fallback** — `src/lib/products.ts` queries Prisma and falls back
  to the typed sample catalog if the DB is unreachable (site never breaks)
- ✅ **`/shop` catalog** — server-rendered grid, URL-driven filters:
  **Price range · Category · Colour · Brand · Availability · On sale · New arrivals**,
  sort (Featured / Popularity / Price ↑↓ / Newest / Top rated), result counts, chips, clear-all
- ✅ **Category landing pages** — `/shop/[slug]` for all 12 categories (SSG + breadcrumbs + JSON-LD)
- ✅ **Product detail** — `/product/[slug]` gallery, localized name/description, colour & size
  options, quantity, stock + SKU, ratings, reviews, related products, **Product/Offer/AggregateRating
  structured data**, per-product canonical meta
- ✅ **Search** — debounced live suggestions (`GET /api/search`) + full results page `/search?q=`
- ✅ **Wishlist drawer from DB** — `/api/products?ids=` batch hydration
- ✅ **Working navigation** — mega-menu, mobile menu, footer & homepage category cards now link
  to real routes (`/shop`, `/shop/[slug]`, `/search`)
- ✅ **SEO** — sitemap includes every product & category URL, canonical tags, Open Graph images
- ✅ **Out-of-stock UX** — `orbit-belt-bag` ships with `stock: 0` to demo the state + Availability filter
- ✅ **Build green** (43 pages) · **ESLint clean**

---

## What's Included in Phase 3 (cart & wishlist — API persistence)

- ✅ **Full `/cart` page** — line editing (quantity stepper, remove, clear), order summary
  (subtotal · shipping · total), free-shipping progress bar, product cross-sell, styled empty state
- ✅ **Full `/wishlist` page** — saved-products grid with live heart toggles & move-to-bag,
  skeletons while loading, styled empty state
- ✅ **Server persistence** — `/api/cart` (GET · POST · PUT · PATCH · DELETE) and
  `/api/wishlist` (GET · POST · DELETE) backed by PostgreSQL; identity is an anonymous
  **`abh-guest` httpOnly cookie** (migrates to the account in Phase 4)
- ✅ **Merge-on-load** — localStorage ⇄ server union merge (qty = max), so carts saved before
  Phase 3 survive the upgrade and nothing local is ever lost; if the API is down the site
  silently stays in local-only mode (same fallback philosophy as the catalog service)
- ✅ **Validation & safety** — Zod schemas on every mutation (`src/lib/validation.ts`),
  stock clamping (99 → current stock), out-of-stock line pruning, `409` for unavailable
  products, both pages `noindex`
- ✅ **Navigation** — "View bag" in the cart drawer, "View wishlist" in the wishlist drawer,
  footer links to `/cart` & `/wishlist`
- ✅ **Build green** (47 pages) · **ESLint clean**

---

## What's Included in Phase 4 (auth & account)

- ✅ **Register / login / logout** — bcrypt (cost 12), credentials APIs with Zod validation,
  session cookie `abh-session` (httpOnly · SameSite=Lax · Secure in production)
- ✅ **Real sessions, not client JWTs** — DB-backed `Session` rows store only the **SHA-256
  of the token** (a DB leak yields nothing usable), 30-day expiry, revocable per device;
  password change / reset signs out every other session
- ✅ **Forgot → reset password** — single-use, 1-hour tokens (hashed at rest).
  *The link travels through the Phase 7 email pipeline: real delivery when
  `EMAIL_API_KEY` + `EMAIL_FROM` are set, honest server-console `[email]` otherwise.*
- ✅ **Account area** `/account` — profile edit (name/phone), order history (live — orders appear
  right after checkout), address book CRUD with default-address handling, change password
- ✅ **Route guard** — `src/proxy.ts` redirects signed-out `/account/*` & `/admin/*` to
  `/auth/login?next=…` (layouts re-verify the session for real)
- ✅ **Guest → account merge** — logging in adopts the browsing cart & wishlist
  (lines merge with stock clamping, wishlist de-duplicated)
- ✅ **Abuse controls** — per-IP + per-account rate limits on auth endpoints,
  Origin checks on all state-changing auth/account requests, timing-safe login
  (dummy bcrypt compare when the email doesn't exist), open-redirect guard on `?next=`
- ✅ **UI** — account icon in the header (gold when signed in) + mobile menu + footer link,
  bilingual forms with inline validation, loading & success states
- ✅ **Build green** (64 pages) · **ESLint clean**

---

## What's Included in Phase 5 (checkout & payments)

- ✅ **Checkout page** `/checkout` — contact, shipping address (saved-address picker for
  signed-in users), payment method, live order summary; Zod-validated client + server
- ✅ **Server-priced orders** — the client sends only product IDs + quantities; totals,
  discounts and availability are re-derived from the database (`quoteOrder` → `createOrder`)
- ✅ **Real stock control** — atomic check-and-decrement inside the order transaction;
  a shortage aborts the whole order (`409 out_of_stock`, never a partial order)
- ✅ **Cash on delivery** — works with **zero keys**: order lands `CONFIRMED`, payment
  `CASH_ON_DELIVERY/PENDING`, paid on delivery
- ✅ **Card payments (Tap & Stripe)** — hosted gateway pages; the gateway session is
  created **before** the order row (no orphan orders). Gateways whose API keys are
  missing render **disabled with a "not configured" note** — a checkout never fakes success
- ✅ **Payment verification** — webhook/return handlers **re-fetch the charge from the
  gateway API** (never trust the payload), match amount + currency, and confirm
  idempotently (`markOrderPaid`). Raw card data never touches our servers — only the
  gateway reference + last4
- ✅ **Order confirmation** `/order-confirmation/[orderNumber]` — one-time access cookie
  or the owning session (anyone else gets a real 404); honest pending / paid / failed states
- ✅ **Order history live** — `/account/orders` now shows real orders with status badges
- ✅ **Shipping rules** — free over SAR 300, flat SAR 15 below (single source: `site.ts`)
- ✅ **Build green** (70 pages) · **ESLint clean**

---

## What's Included in Phase 9 (production & domain)

- ✅ **`DEPLOYMENT.md` — full runbook**: env-var table, managed-PostgreSQL
  setup + backups, bare-metal/VPS guide (systemd + nginx + certbot), Docker
  stack, platform notes (Render/Railway/Fly/Vercel), DNS/webhook cutover,
  post-deploy verification, rollback, monitoring, first-production checklist
- ✅ **Dockerfile** (multi-stage: deps → build → runner, migrations at boot)
  + **docker-compose.yml** (app + PostgreSQL16 + **Caddy auto-HTTPS**) +
  **`Caddyfile`** + `.dockerignore` — `docker compose up --build -d` = live site
- ✅ **`/api/health`** — `{status, db, uptime, latencyMs}`; **503 when the DB is
  down** — ready for uptime monitors
- ✅ **Domain-driven config**: `site.url` now reads `NEXT_PUBLIC_SITE_URL`
  (default `https://ashrafbaghouse.com`) — sitemap, canonicals, JSON-LD and
  email links follow the environment instead of a hardcoded host
- ✅ **Cookie & fingerprint polish**: `abh-guest` cart cookie gained the
  production `Secure` flag (session/order cookies already had it);
  `X-Powered-By` header disabled; **`global-error.tsx`** root-layout boundary
  (self-contained, survives provider failures)
- ✅ **Prisma 7 evaluated & reverted (documented)** — the upgrade still ships
  the vulnerable `effect` transitively while forcing a datasource/adapter
  migration: zero security payoff, real risk → stayed on 6.19.3, rationale in
  DEPLOYMENT.md §10 and the audit note above
- ✅ **Full regression green**: build · lint · unit **14/14** · E2E **61/61**

---

## What's Included in Phase 8 (hardening · performance · tests · SEO)

- ✅ **Security headers on every response** (`next.config.ts headers()`): strict
  CSP (the app has **zero external origins** — fonts self-hosted via `next/font`,
  images local, no analytics), `nosniff`, clickjacking protection,
  `Referrer-Policy`, `Permissions-Policy`, COOP, HSTS. `frame-ancestors` allows
  the Arena preview origin — tighten to `'none'` on the production domain
- ✅ **`/.well-known/security.txt`** — disclosure contact for researchers
- ✅ **All product imagery on `next/image`** (zero raw `<img>` left): automatic
  lazy-loading, sizing and modern formats; hero already `priority` for LCP
- ✅ **Loading states** for `/shop` and `/admin` route groups (premium skeletons)
- ✅ **Structured data**: homepage `WebSite` + `Organization` (with
  SearchAction), product `BreadcrumbList` + real `Review` nodes feeding rich
  results off the live review list
- ✅ **Unit suite** `tests/unit.test.ts` — workflow transitions, bilingual
  labels, every Zod schema (accept + reject), money formatting — Node's
  built-in runner, **no new dependencies**: `npm test` (14 tests)
- ✅ **E2E regression suite** `scripts/e2e.mjs` — smoke, security-header
  assertions, auth, cart, COD checkout, admin RBAC matrix, status transitions,
  the verified-purchase review matrix, the tracking 404 matrix, robots/sitemap:
  `npm run test:e2e` (**61 checks**, `BASE_URL` overridable, rate-limit-aware)
- ✅ **Honest audit note**: `npm audit` reports 4 highs confined to the Prisma
  **CLI's** transitive deps (`deepmerge-ts`, `effect`) — build tooling only,
  never in the `next start` runtime path; the automatic fix forces a breaking
  Prisma 7 upgrade → deferred to Phase 9 rather than `--force`
- ✅ **Build green** · **ESLint clean** · unit **14/14** · E2E **61/61**

---

## What's Included in Phase 7 (tracking · notifications · reviews)

- ✅ **Order tracking** `/account/orders/[orderNumber]` — owner-only (session;
  missing numbers and other people's orders return a **real 404**, pre-checked in
  `proxy.ts` so the status code survives PPR). The page renders the full
  `OrderEvent` timeline; every row in `/account/orders` now links to it, and the
  confirmation page shows the timeline too
- ✅ **Email notifications** — `src/lib/email/*` adapter (Resend-compatible HTTP
  API). With `EMAIL_API_KEY` + `EMAIL_FROM` set it delivers; without them — or on
  provider failure — every message prints to the server console as `[email] …`.
  **Never faked, never silently dropped.** Triggers: new order → admin inbox
  (`NOTIFY_EMAIL`) + customer confirmation (COD at checkout, card at capture),
  admin status changes → customer email, password-reset link
- ✅ **Reviews — verified purchases only** — `POST /api/reviews` requires a
  signed-in buyer of that product (cancelled/refunded orders don't qualify), one
  review per user per product (upsert), rating 1–5 + optional title + body.
  `product.rating` / `reviewCount` recompute on every write (they feed JSON-LD).
  The product page renders the **live list** + an access-aware form (sign-in /
  purchase prompts) — the old sample reviews are gone for good
- ✅ **Build green** · **ESLint clean**

---

## What's Included in Phase 6 (admin dashboard)

- ✅ **RBAC** — `/admin` verified three layers deep: `proxy.ts` checks the session +
  `ADMIN` role **before render** (correct redirect status under PPR), the layout
  re-checks, and every admin API returns `403` for non-admins
- ✅ **Dashboard** `/admin` — revenue (earned statuses), order counts, low-stock
  alerts, recent orders — all live from PostgreSQL
- ✅ **Inventory** `/admin/products` — search · published/draft/low-stock filters ·
  pagination · full bilingual create/edit form (prices in SAR major units → minor
  in the DB, colors, sizes, images, SKU, slug, publish toggle). Delete = unpublish
  (order history keeps its foreign keys); unpublished products404 instantly
- ✅ **Orders** `/admin/orders` — status filters · search · detail with items,
  address, payment (gateway ref + last4) and the full timeline. Status actions are
  **server-enforced transitions** (`PENDING→CONFIRMED→PROCESSING→SHIPPED→DELIVERED`
  + `CANCELLED`/`REFUNDED`), each writing an `OrderEvent`
- ✅ **Cancel restores stock** atomically; refund flips a captured payment to
  `REFUNDED`. No "mark paid" shortcut — money only settles through the gateway
- ✅ **Banners** `/admin/banners` — announcement bar + homepage offer, bilingual
  titles/subtitles, link + image, enable/sort. DB content overrides the i18n
  defaults; the homepage renders the offer server-side
- ✅ **Settings** `/admin/settings` — free-shipping threshold, flat fee, COD toggle
  (SAR inputs). `quoteOrder()` reads them server-side; cart/checkout display via
  `/api/config`. Turning COD off blocks it at the API too (`409 cod_disabled`)
- ✅ **Build green** (81 pages) · **ESLint clean**

---

## Folder Structure (summary)

```
ashraf-bag-house/
├── ARCHITECTURE.md          # Full architecture & data-model document
├── DEPLOYMENT.md            # ✅ PHASE 9  production runbook (VPS/Docker/PaaS)
├── Dockerfile               # ✅ PHASE 9  multi-stage production image
├── docker-compose.yml       # ✅ PHASE 9  app + PostgreSQL16 + Caddy (auto-HTTPS)
├── Caddyfile                # ✅ PHASE 9  domains → reverse proxy (Let's Encrypt)
├── prisma/                  # schema.prisma + seed.ts (12 products, 12 categories)
├── scripts/db-server.mjs    # embedded PostgreSQL launcher (no sudo)
├── scripts/e2e.mjs          # ✅ PHASE 8  black-box E2E regression suite
├── tests/unit.test.ts       # ✅ PHASE 8  workflow/schema/format unit tests
├── public/images/           # Hero, category & product photography
└── src/
    ├── app/
    │   ├── page.tsx         # Homepage (server-rendered, live DB counts)
    │   ├── shop/            # /shop + /shop/[slug] category pages (filters in URL)
    │   ├── product/[slug]/  # Product detail (JSON-LD, metadata)
    │   ├── search/          # Full search results
    │   ├── cart/            # Full shopping bag page (noindex)
    │   ├── admin/           # dashboard · products · orders · banners · settings (RBAC)
    │   ├── checkout/        # Checkout page (noindex)
    │   ├── order-confirmation/[orderNumber]/  # Real payment status
    │   ├── wishlist/        # Full wishlist page (noindex)
    │   ├── auth/            # login · register · forgot · reset (noindex)
    │   ├── account/         # profile · orders (rows link to tracking) · addresses · security
    │   ├── api/             # search, products, cart, wishlist, auth/*, account/*,
    │   │                      # checkout, config, reviews, tap & stripe webhooks, admin/*
    │   └── legal/[slug], robots, sitemap, error, 404, loading states
    ├── proxy.ts             # Route guard: /account & /admin require a session
    ├── components/
    │   ├── layout/          # Header, Footer, mega-menu, search, drawers
    │   ├── home/            # Every homepage section
    │   ├── shop/            # ShopBrowser, ShopFilters, ShopToolbar, SearchResults
    │   ├── product/         # Gallery, ProductInfo, ProductPurchase, Reviews, Related
    │   ├── products/        # ProductCard, QuickViewModal
    │   ├── cart/            # Drawers + CartPageContent + WishlistPageContent
    │   ├── checkout/        # CheckoutPageContent, OrderConfirmation
    │   ├── admin/           # AdminShell, Dashboard, Products, Orders, Banners, Settings
    │   ├── auth/            # Login/Register/Forgot/Reset forms
    │   ├── account/         # AccountShell, Profile, Orders, AddressBook, Password
    │   └── ui/              # Button, Input, Drawer, Modal, Rating, Breadcrumb…
    ├── context/             # Theme, Settings (locale+currency), Cart, UI
    ├── i18n/                # en.ts, ar.ts, legal content (type-locked)
    ├── lib/                 # site config, products service (DB), orders, payments/* adapters,
    │                          # + email/*, notifications, reviews (Phase 7), settings, auth
    │                          # settings + banners, validation, rate-limit, formatting
    └── types/               # Shared TypeScript models
```

Full tree & data flow: **[`ARCHITECTURE.md`](./ARCHITECTURE.md)**

---

## Configuration — where to change things

| What | Where |
|---|---|
| Store name, currency rates, socials, contact | `src/lib/site.ts` |
| Categories & collections | `src/lib/constants.ts` |
| Products (sample catalog → DB seed source) | `src/lib/sample-catalog.ts` + `prisma/seed.ts` |
| Catalog queries (service layer) | `src/lib/products.ts` |
| English UI strings | `src/i18n/en.ts` |
| Arabic UI strings | `src/i18n/ar.ts` |
| Colors / theme tokens | `src/app/globals.css` |
| Legal pages content | `src/i18n/legal.ts` |

---

## Database (live since Phase 2)

```bash
# Start the embedded PostgreSQL (no sudo, data lives OUTSIDE the project
# in ../.ashraf-pgdata so the Next.js file watcher never stalls)
npm run db:start                     # → postgresql://postgres:ashraf_dev_password@127.0.0.1:5433/ashraf

npx prisma migrate deploy            # apply committed migrations
npm run db:seed                      # upsert12 categories + 12 products (idempotent)

# Dev workflow
npx prisma migrate dev --name <name> # create+apply a new migration
npx prisma studio                    # browse the data (optional)
```

Connection string lives in `.env` / `.env.local` / `.env.example` (`DATABASE_URL`).
If PostgreSQL is down, every catalog page still renders — the service layer
(`src/lib/products.ts`) falls back to the typed sample catalog.

---

## Services That Require API Keys (never committed)

| Phase | Service | Variables |
|---|---|---|
| 2 | PostgreSQL | `DATABASE_URL` |
| 4 | Auth secret | `AUTH_SECRET` |
| 5 | Payment gateways (Tap / Stripe) — **COD needs no keys** | `TAP_SECRET_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| 7 | Email notifications (Resend-compatible; honest console fallback without keys) | `EMAIL_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAIL` |
| 8 | Cloud storage (S3 / Cloudinary) | `STORAGE_*` |

All documented in `.env.example`.

> **Audit status**: `npm audit` — 4 high advisories, all in `prisma` CLI's
> transitive dependencies (`deepmerge-ts`, `effect`). They never run in the
> production server (`next start` uses the generated client only). The offered
> fix requires Prisma 7 (breaking) — scheduled for Phase 9 instead of
> `npm audit fix --force`.

---

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Setup · architecture · branding · homepage · themes · RTL · cart foundation | ✅ Done |
| 2 | Catalog pages, categories, search results, filters, product detail (DB live) | ✅ Done |
| 3 | Full cart page & wishlist page + API persistence | ✅ Done |
| 4 | Register / login / forgot password / account area | ✅ Done |
| 5 | Checkout + payment gateway (never stores card data) | ✅ Done |
| 6 | Admin dashboard, inventory, orders, banners, settings | ✅ Done |
| 7 | Order tracking, email notifications, review system | ✅ Done |
| 8 | Security hardening, performance, testing, structured data | ✅ Done |
| 9 | Production deployment & domain | ✅ Done |

**All nine phases complete.** Deployment: follow [`DEPLOYMENT.md`](DEPLOYMENT.md).
