# 🚀 Deployment Runbook — Ashraf Bag House

Production deployment guide for Phase 9. Every step is verifiable; nothing
here fakes a green state.

---

## 1. Architecture recap

| Piece | Choice | Production note |
|---|---|---|
| App | Next.js 16 (App Router, PPR) | Node20+ runtime, `next start` |
| Database | PostgreSQL16 + Prisma6 | **Managed DB recommended** (the embedded Postgres is dev-only) |
| Sessions | httpOnly DB-backed cookies (`abh-session`) | `Secure` flag auto-on when `NODE_ENV=production` |
| Payments | COD always · Tap / Stripe optional | Card paths stay disabled until keys exist |
| Email | Resend-compatible adapter + console fallback | Keys optional — `[email]` console delivery is honest, never faked |
| Secrets | `.env` only | Never committed; `.env.example` documents every key |

---

## 2. Environment variables

| Variable | Required | Purpose / example |
|---|---|---|
| `DATABASE_URL` | ✅ | `postgresql://user:pass@host:5432/ashraf?schema=public` |
| `AUTH_SECRET` | ✅ | Long random string (`openssl rand -hex 32`) — session token hashing pepper |
| `NEXT_PUBLIC_SITE_URL` | ✅ prod | Canonical origin, e.g. `https://ashrafbaghouse.com` — drives sitemap, canonicals, JSON-LD, email links |
| `TAP_SECRET_KEY` | card | Tap Payments secret (COD works without it) |
| `STRIPE_SECRET_KEY` | card | Stripe secret (COD works without it) |
| `STRIPE_WEBHOOK_SECRET` | card | Stripe webhook signing secret |
| `EMAIL_API_KEY` | mail | Resend-compatible API key — omit → console `[email]` delivery |
| `EMAIL_FROM` | mail | e.g. `Ashraf Bag House <care@ashrafbaghouse.com>` |
| `NOTIFY_EMAIL` | mail | Admin inbox for new-order notifications (default `care@ashrafbaghouse.com`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | — | Reserved (no analytics shipped) |

---

## 3. Database

**Recommended: managed PostgreSQL** (Neon · Supabase · AWS RDS · Aiven):
create a database, a user with schema rights, and copy the connection string
into `DATABASE_URL`.

Migrations are forward-only and live in `prisma/migrations/`:

```bash
npx prisma migrate deploy      # applies pending migrations, never resets
npx prisma db seed             # optional: sample catalog (12 products)
```

**Backup (cron example — daily):**

```bash
03 * * * pg_dump "$DATABASE_URL" | gzip > /backups/ashraf-$(date +\%F).sql.gz
```

Restore: `gunzip -c backup.sql.gz | psql "$DATABASE_URL"`.

> The embedded Postgres (`npm run db:start`, data in `../.ashraf-pgdata`) is a
> **development convenience only** — do not run production on it.

---

## 4. Build & run (bare metal / VPS)

```bash
npm ci                       # reproducible install from package-lock.json
npx prisma generate          # typed client
npx prisma migrate deploy    # schema = code
npm run build                # production build (DB must be reachable)
npm start                    # serves :3000
```

**systemd unit** (`/etc/systemd/system/ashraf.service`):

```ini
[Unit]
Description=Ashraf Bag House
After=network.target

[Service]
WorkingDirectory=/var/www/ashraf-bag-house
EnvironmentFile=/var/www/ashraf-bag-house/.env
ExecStart=/usr/bin/npm start
Restart=on-failure
User=www-data

[Install]
WantedBy=multi-user.target
```

**nginx reverse proxy:**

```nginx
server {
    server_name ashrafbaghouse.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

HTTPS: `certbot --nginx -d ashrafbaghouse.com` (the app already sends HSTS).

---

## 5. Docker (recommended — single command, auto-HTTPS)

The stack ships three services: **db** (PostgreSQL16, volume `pgdata`),
**app** (multi-stage image, `prisma migrate deploy` at boot, published on
host-only `127.0.0.1:3000`), and **caddy** (public `:80/:443` — automatic
Let's Encrypt certificates for the domains in `Caddyfile`, gzip, reverse
proxy to the app).

```bash
#0. one-time secrets in docker-compose.yml (see §2):
#    POSTGRES_PASSWORD  → openssl rand -hex16   (update DATABASE_URL to match)
#    AUTH_SECRET        → openssl rand -hex32
#    NEXT_PUBLIC_SITE_URL → https://ashrafbaghouse.com
#    domains in Caddyfile → your real domain

docker compose up --build -d     # first build takes a few minutes
docker compose logs -f app       # migrations run, then `npm start`
curl -fsS http://127.0.0.1:3000/api/health     # {"status":"ok",...}
curl -fsS https://ashrafbaghouse.com/api/health # via Caddy + TLS

# empty database → load the sample catalog (12 products, 12 categories):
docker compose exec app npx prisma db seed
```

Caddy fetches certificates on the first request to the domain (DNS must
already point here — §6). Renewals are automatic. Prefer nginx/certbot on
the host instead? Disable the `caddy` service and follow §4, proxying to
`127.0.0.1:3000`.

Notes: the image keeps dev dependencies so the Prisma CLI is available for
migrations — split migrations into a separate job if image size matters.
Backups: `docker compose exec db pg_dump -U ashraf ashraf | gzip` (§3).

---

## 5b. Free hosting (zero-cost paths)

Two viable free stacks — both deploy from the **same GitHub repo** (push the
project first; `.env` is excluded from the zip, so no secrets leak):

**Option A — Render (app) + Neon (DB) — recommended for a real shop**
- Render free web service: custom domain + managed TLS included, sleeps after
  15 min idle (~1 min cold start), 750 free hours/month, 512 MB RAM
  (`NODE_OPTIONS` is pre-set in `render.yaml`). **Do not use Render's free
  Postgres — it expires in 30 days**; use **Neon Free** instead (1 GB, no
  expiry, no credit card). Use Neon's **direct** connection string here
  (Render runs a persistent server, not serverless).
- Deploy: Render **New → Blueprint** → pick the repo (reads `render.yaml`:
  install → generate → migrate → seed-once → build; health `/api/health`).
- Set `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`,
  `NOTIFY_EMAIL` in the dashboard. Seed runs only on an empty catalog
  (guard in `prisma/seed.ts`; `--force` to re-seed).
- Outbound email uses HTTPS (Resend API) — not blocked on free tier.

**Option B — Vercel (app) + Neon (DB) — smoothest, but non-commercial**
- Vercel Hobby is **free for personal/non-commercial use only** (their ToS) —
  a revenue-generating store needs Pro. Fine for demos/portfolio.
- Import repo → build command:
  `npx prisma generate && npx prisma migrate deploy && npx prisma db seed && next build`,
  output = Next.js default. Use Neon's **pooled** (`-pooler`) string for the
  serverless functions. Custom domain + free SSL on Hobby.

**Honest limits of "free"**: cold starts (Render), Vercel's commercial rule,
in-memory rate limits are per-instance, and free tiers suspend on sustained
abuse. When the shop earns money, move to the §4/§5 VPS stack (~$5/mo).

## 6. Domain & DNS

1. A/AAAA record → your server IP (`ashrafbaghouse.com` + `www` CNAME).
2. Set `NEXT_PUBLIC_SITE_URL=https://ashrafbaghouse.com` **before** the build
   (it is baked into sitemap/canonicals/JSON-LD at build time).
3. Terminate TLS (certbot on VPS, or platform-managed cert).
4. Point the payment webhooks at the domain:
   - Tap: `https://ashrafbaghouse.com/api/payments/tap/webhook`
   - Stripe: `https://ashrafbaghouse.com/api/payments/stripe/webhook`
5. Postmark/Resend: verify the sending domain (SPF/DKIM) for
   `care@ashrafbaghouse.com`.

---

## 7. Platform notes

| Platform | Notes |
|---|---|
| VPS (Hetner/DigitalOcean/etc.) | Full guide in §4 — the reference setup |
| Render / Railway / Fly.io | Build `npm ci && npx prisma generate && npm run build`, start `npm start`, attach managed Postgres, set env from §2; health check path `/api/health` |
| Vercel | Works for the app, but use an **external** database and note that long-lived sessions rely on cookies (fine); migrations must run as a release step (`prisma migrate deploy` in the build command) |
| Anywhere behind a proxy | Send `X-Forwarded-Proto` (cookie `Secure` + canonical URLs depend on it) |

---

## 8. Post-deploy verification

```bash
# health (200 ok /503 db down)
curl -fsS https://ashrafbaghouse.com/api/health

# full black-box regression against the live URL
BASE_URL=https://ashrafbaghouse.com npm run test:e2e

# unit suite
npm test
```

Manual spot-checks: home · a product page (JSON-LD validates in Google's
Rich Results test) · robots.txt/sitemap.xml · checkout with COD · admin login
· `/.well-known/security.txt`.

---

## 9. Rollback

1. Deploy the previous build (keep the last known-good `.next` + image tag).
2. Migrations are **forward-only** — to undo a bad migration, ship a new
   migration that reverses it; never `migrate reset` on production.
3. Re-run §8 verification against the rolled-back URL.

---

## 10. Monitoring & ops

- **Health**: `GET /api/health` → `{status:"ok", db:"up", uptime, latencyMs}`;
  returns **503** when the database is unreachable — wire it into your uptime
  monitor (UptimeRobot, Grafana, `curl` cron).
- **Logs**: stdout only (Next + `[email]`/`[auth]`/`[api/*]` prefixes) —
  systemd journal or your platform's log stream. No PII is logged (emails are
  operational, card data never exists server-side).
- **Rate limits**: in-memory per-IP/per-email windows (auth, checkout, admin,
  reviews) — correct for a single instance; move to Redis before horizontal
  scaling.
- **Security headers**: CSP/HSTS/etc. ship from `next.config.ts`; before
  production tighten `frame-ancestors` to `'none'` (it currently allows the
  Arena preview origin).
- **Dependency audit**: `npm audit` — the4 highs are confined to the Prisma
  **CLI's** transitive deps (`deepmerge-ts`, `effect`), never executed by
  `next start`. Prisma 7 was evaluated in Phase 9 and **reverted**: it still
  ships the vulnerable `effect` while requiring a datasource/adapter
  migration — zero security payoff today. Revisit when upstream patches it.

---

## 11. First-production checklist

- [ ] `DATABASE_URL` → managed PostgreSQL, backups scheduled (§3)
- [ ] `AUTH_SECRET` → fresh random value (not the dev one)
- [ ] `NEXT_PUBLIC_SITE_URL` → `https://ashrafbaghouse.com`, set **before** build
- [ ] `.env` never committed; secrets rotated if ever exposed
- [ ] `npx prisma migrate deploy` green on the production DB
- [ ] `/api/health` →200; `BASE_URL=… npm run test:e2e` → **61/61**
- [ ] Webhooks pointed at the domain (§6.4)
- [ ] `EMAIL_*` keys added (or accept console delivery) + `NOTIFY_EMAIL` set
- [ ] `frame-ancestors` tightened to `'none'` for the real domain
- [ ] TLS + HSTS live; `certbot` renewal auto-checked
