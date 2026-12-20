# Deployment Guide: GitHub → Cloudflare Workers + Supabase

## 1. Supabase Setup (Separate Staging & Production Projects)

1. Create two Supabase projects: `coref-staging` and `coref-production` (choose region **Mumbai `ap-south-1`** for lowest latency in India).
2. Run migrations in order on each project:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_functions_triggers.sql`
   - `supabase/migrations/0003_rls_policies.sql`
   - `supabase/migrations/0004_storage_buckets.sql`
3. Only on `coref-staging` (never blind-run on prod), execute `supabase/seed.sql`.
4. Under **Authentication → URL Configuration**, add:
   - Site URL: `https://<your-domain>`
   - Redirect URL: `https://<your-domain>/auth/callback`
5. Record `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

## 2. Resend Email Setup

1. Add and verify your sending domain (e.g. `coref.in`) via SPF & DKIM DNS records.
2. Create an API key and store as `RESEND_API_KEY`.
3. Set `EMAIL_FROM="COREF <orders@coref.in>"`.

## 3. Cloudflare Workers Setup (OpenNext)

### Option A: Cloudflare Workers Builds (Git Integration Dashboard)
In **Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Build**:
- **Build command:** `npm run cf:build` *(NOT `npm run build`, which skips compiling `.open-next/`)*
- **Deploy command:** `npx wrangler deploy --env=""` *(for top-level `coref-commerce`, or `--env staging` / `--env production`)*
- Add all **Variables & Secrets** (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `CART_COOKIE_SECRET`).

### Option B: GitHub Actions CLI Deploy

1. Install/verify Wrangler authentication (`npx wrangler login`).
2. Add **server-only secrets** to each Worker environment:
   ```bash
   npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY --env production
   npx wrangler secret put RAZORPAY_KEY_ID --env production
   npx wrangler secret put RAZORPAY_KEY_SECRET --env production
   npx wrangler secret put RAZORPAY_WEBHOOK_SECRET --env production
   npx wrangler secret put RESEND_API_KEY --env production
   npx wrangler secret put CART_COOKIE_SECRET --env production
   ```
3. Build & verify locally:
   ```bash
   npm run cf:build
   npm run cf:preview
   ```
4. Configure GitHub repository **Environments** (`staging`, `production`):
   - **Secrets:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
   - **Variables:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
5. Trigger `.github/workflows/deploy-cloudflare.yml` via **Actions → Run workflow** to deploy `staging` or `production`.
