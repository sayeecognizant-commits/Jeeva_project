# COREF Mobile & Web API Reference (`/api/v1/*`)

Every API route returns a consistent JSON envelope:

- Success: `{ "ok": true, "data": ..., "meta": { ... } }`
- Error: `{ "ok": false, "error": { "code": "...", "message": "...", "details": ... } }`

## Authentication for Android & iOS Apps

Future native apps can reuse every `/api/v1/*` route directly by sending:

```http
Authorization: Bearer <supabase-access-token>
```

Web browsers authenticate via HTTP-only Supabase cookies automatically.

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Health & integration status |
| `POST` | `/api/v1/auth/login` | Public | Email/password login + guest cart merge |
| `POST` | `/api/v1/auth/register` | Public | Customer registration |
| `POST` | `/api/v1/auth/logout` | Cookie | Sign out |
| `POST` | `/api/v1/auth/forgot-password` | Public | Password reset request |
| `GET` | `/api/v1/auth/me` | Optional | Current verified user + roles |
| `GET/PATCH` | `/api/v1/profile` | User | Read/update customer profile |
| `GET` | `/api/v1/categories` | Public | Active categories |
| `GET` | `/api/v1/products` | Public | Filter, sort, search, paginate catalogue |
| `GET` | `/api/v1/products/[slug]` | Public | Full product + variants + stock |
| `GET` | `/api/v1/cart` | Optional | Fetch calculated server cart |
| `POST` | `/api/v1/cart/items` | Optional | Add variant quantity (stock-checked) |
| `PATCH/DELETE` | `/api/v1/cart/items/[id]` | Optional | Update/remove cart item |
| `POST/DELETE` | `/api/v1/cart/coupon` | Optional | Apply/remove validated coupon |
| `POST` | `/api/v1/checkout` | Optional | Server-recalculated order + Razorpay order |
| `POST` | `/api/v1/payments/verify` | Public | HMAC-SHA256 payment signature verification |
| `POST` | `/api/v1/webhooks/razorpay` | HMAC | Idempotent Razorpay webhook handler |
| `GET` | `/api/v1/orders` | User | Customer order history |
| `GET` | `/api/v1/orders/track` | Public | Order tracking lookup (`orderNumber` + `email`) |
| `POST` | `/api/v1/newsletter` | Public | Newsletter signup |
| `POST` | `/api/v1/contact` | Public | Contact form submission |
| `GET` | `/api/v1/admin/analytics` | Admin | Dashboard KPIs & 7-day sales |
| `POST` | `/api/v1/admin/products` | Admin | Create product + variants + inventory |
| `POST` | `/api/v1/admin/uploads` | Admin | Validated upload to Supabase Storage |
| `PATCH` | `/api/v1/admin/orders/[id]` | Admin | Update order status/tracking + email |
| `POST` | `/api/v1/admin/coupons` | Admin | Create promotional coupon |
