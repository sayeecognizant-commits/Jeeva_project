# COREF — Digital Commerce Platform

A full-stack, mobile-API-ready digital commerce platform for **COREF** (tech accessories & workspace essentials), built for Indian customers (INR ₹, GST-inclusive pricing, Razorpay UPI/Cards/Netbanking/Wallets, Indian mobile & PIN validation).

## Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, `lucide-react`
- **Backend / API:** Next.js Route Handlers (`/api/v1/*`), Zod v4 validation, reusable server-side services (`src/services/*`)
- **Database & Auth:** Supabase PostgreSQL (21 normalized tables + RLS + atomic stock RPCs), Supabase Auth (`@supabase/ssr`), Supabase Storage
- **Payments:** Razorpay REST API + Web Crypto HMAC-SHA256 verification (100% Cloudflare Workers compatible) + idempotent webhook ledger (`payment_events`)
- **Email:** Resend transactional email REST API
- **Hosting:** Cloudflare Workers via `@opennextjs/cloudflare`
- **Testing:** Vitest (unit tests) + Playwright (multi-device E2E smoke tests)

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase, Razorpay (Test Mode), and Resend keys.
   ```bash
   cp .env.example .env.local
   ```
3. **Apply Supabase database migrations:**
   Run the SQL files in order via Supabase SQL Editor (or `supabase db push`):
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_functions_triggers.sql`
   - `supabase/migrations/0003_rls_policies.sql`
   - `supabase/migrations/0004_storage_buckets.sql`
   - *(Dev only)* `supabase/seed.sql`
4. **Promote your first admin user** (no hardcoded/public admin accounts exist):
   Register normally through `/register`, then run in Supabase SQL Editor:
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   SELECT id, 'admin' FROM auth.users WHERE email = 'your-email@domain.com'
   ON CONFLICT (user_id, role) DO NOTHING;
   ```
5. **Run development server:**
   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit tests |
| `npm run build` | Production Next.js build |
| `npm run test:e2e` | Run Playwright E2E suite (Desktop / Tablet / Mobile) |
| `npm run cf:build` | Build OpenNext Cloudflare Workers bundle |
| `npm run cf:deploy` | Deploy to Cloudflare Workers |

## Documentation

- [Cloudflare Workers & Supabase Deployment Guide](docs/deployment-cloudflare.md)
- [Razorpay Test → Live Mode Checklist](docs/razorpay-go-live.md)
- [Mobile API Contract (`/api/v1/*`)](docs/mobile-api.md)

## Security Notes

- **Never commit `.env`, `.env.local`, or secret keys.**
- All prices, discounts, shipping, GST, and payment totals are recalculated strictly on the server.
- An order is **never** marked paid based on client input alone — only after HMAC-SHA256 signature verification or verified Razorpay webhook (`payment_events.event_id` unique ledger prevents duplicate processing).
- `SUPABASE_SERVICE_ROLE_KEY` is isolated to `src/lib/supabase/admin.ts` (`import "server-only"`).
- Protected `/admin` routes enforce role checks in `src/proxy.ts`, `src/app/admin/layout.tsx`, every `/api/v1/admin/*` route, and PostgreSQL RLS.
