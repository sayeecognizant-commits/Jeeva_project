import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/config/env";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { mergeGuestCartIntoUser } from "@/services/cart.service";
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

    // Instant customer onboarding (no email verification wait while SMTP/domain is not yet live).
    // Role is strictly assigned as 'customer' by the database trigger — NEVER 'admin'.
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const admin = createSupabaseAdminClient();
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email: body.email,
        password: body.password,
        email_confirm: true,
        user_metadata: {
          full_name: body.fullName,
        },
      });

      if (createError || !created.user) {
        const msg = createError?.message ?? "Could not create account.";
        if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("exists")) {
          throw new AppError(
            409,
            "EMAIL_EXISTS",
            "An account with this email already exists. Please sign in instead."
          );
        }
        throw new AppError(400, "SIGNUP_FAILED", msg);
      }

      // Persist full name & normalized Indian phone on profiles row
      await admin
        .from("profiles")
        .upsert(
          {
            id: created.user.id,
            email: body.email,
            full_name: body.fullName,
            phone: body.phone || null,
          },
          { onConflict: "id" }
        );

      // Sign the new customer in immediately so HTTP-only cookies are set
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });

      if (!signInError) {
        await mergeGuestCartIntoUser(created.user.id);
      }

      return apiSuccess(
        {
          userId: created.user.id,
          role: "customer",
          requiresEmailVerification: Boolean(signInError),
        },
        { status: 201 }
      );
    }

    // Fallback when service role key is unavailable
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
        role: "customer",
        requiresEmailVerification: !data.session,
      },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
