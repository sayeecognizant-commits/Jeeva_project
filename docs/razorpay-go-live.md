# Razorpay Go-Live Checklist (Test → Live Mode)

COREF uses Razorpay's REST API directly with Web Crypto HMAC-SHA256 signature verification (zero Node-only SDK dependency, safe on Cloudflare Workers).

## 1. Local & Staging (Test Mode)

1. Sign in to the Razorpay Dashboard and switch to **Test Mode**.
2. Generate API keys under **Settings → API Keys** (`rzp_test_*`).
3. Create a webhook pointing to `https://<your-staging-domain>/api/v1/webhooks/razorpay` with events:
   - `payment.captured`
   - `order.paid`
   - `payment.failed`
4. Copy the Webhook Secret into `RAZORPAY_WEBHOOK_SECRET`.
5. Set `.env.local` (or Cloudflare Staging secrets):
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...`
   - `RAZORPAY_KEY_ID=rzp_test_...`
   - `RAZORPAY_KEY_SECRET=...`
   - `RAZORPAY_WEBHOOK_SECRET=...`
6. Test these scenarios:
   - Successful payment via UPI/Card test simulator → order moves to `confirmed` / `paid`.
   - Failed payment → order payment status becomes `failed`, inventory stays safe.
   - Re-deliver the same webhook event → returns `{ duplicate: true }` with zero double-processing.
   - Tampered signature on `/api/v1/payments/verify` → rejected with `400 INVALID_SIGNATURE`.

## 2. Production (Live Mode)

1. Complete Razorpay KYC & business activation.
2. Switch Razorpay Dashboard to **Live Mode** and generate `rzp_live_*` keys.
3. Configure production webhook `https://<your-prod-domain>/api/v1/webhooks/razorpay` with a **new, unique** `RAZORPAY_WEBHOOK_SECRET`.
4. Update **Production** environment variables in GitHub Environments / Cloudflare Workers Secrets.
5. Update `site_settings.payment.mode` to `"live"` via Supabase or Admin Settings.
6. Run one real ₹1–₹10 end-to-end smoke order, verify Resend email + database `payments` + `payment_events` records, and refund it from the Razorpay Dashboard.
