import { AppError } from "./errors";

/**
 * Verifies same-origin for state-changing cookie-authenticated requests.
 * Requests carrying a mobile `Authorization: Bearer <jwt>` header are exempt
 * from Origin CSRF checks since browsers never attach Bearer tokens automatically.
 */
export function assertSameOrigin(request: Request): void {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  // Mobile / native API Bearer token requests are not vulnerable to cookie CSRF.
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) return;

  const origin = request.headers.get("origin");
  if (!origin) return; // Non-browser clients / same-origin curl without Origin header

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const allowedOrigin = process.env.NEXT_PUBLIC_SITE_URL;

  try {
    const originHost = new URL(origin).host;
    if (host && originHost === host) return;
    if (allowedOrigin && new URL(allowedOrigin).host === originHost) return;
  } catch {
    throw new AppError(403, "CSRF_REJECTED", "Invalid request origin.");
  }

  throw new AppError(403, "CSRF_REJECTED", "Cross-origin request rejected.");
}
