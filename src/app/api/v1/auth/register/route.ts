import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/config/env";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { registerSchema } from "@/validations/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "auth:register", { limit: 6, windowSeconds: 60 });

    if (!isSupabaseConfigured()) {
      throw new AppError(503, "AUTH_NOT_CONFIGURED", "Supabase Auth is not configured yet.");
    }

    const body = registerSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: {
        emailRedirectTo: `${siteUrl}/auth/callback?next=/account/profile`,
        data: {
          full_name: body.fullName,
          phone: body.phone || null,
        },
      },
    });

    if (error) {
      throw new AppError(400, "SIGNUP_FAILED", error.message);
    }

    return apiSuccess(
      {
        userId: data.user?.id ?? null,
        requiresEmailVerification: !data.session,
      },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
