import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/config/env";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { forgotPasswordSchema } from "@/validations/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "auth:forgot", { limit: 5, windowSeconds: 60 });

    if (!isSupabaseConfigured()) {
      throw new AppError(503, "AUTH_NOT_CONFIGURED", "Supabase Auth is not configured yet.");
    }

    const body = forgotPasswordSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    // Always return generic success to avoid email enumeration.
    await supabase.auth.resetPasswordForEmail(body.email, {
      redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    });

    return apiSuccess({ sent: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
