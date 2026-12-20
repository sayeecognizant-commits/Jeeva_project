import type { NextRequest } from "next/server";
import { updateSessionAndProtect } from "@/lib/supabase/middleware";

/**
 * Next.js 16 Proxy: refreshes Supabase Auth cookies and guards /account, /checkout, and /admin.
 */
export async function proxy(request: NextRequest) {
  return updateSessionAndProtect(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
