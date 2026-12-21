import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/config/env";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { mergeGuestCartIntoUser } from "@/services/cart.service";
import { loginSchema } from "@/validations/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "auth:login", { limit: 10, windowSeconds: 60 });

    if (!isSupabaseConfigured()) {
      throw new AppError(503, "AUTH_NOT_CONFIGURED", "Supabase Auth is not configured yet.");
    }

    const body = loginSchema.parse(await request.json());
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (error || !data.user) {
      const msg = error?.message?.toLowerCase() ?? "";
      if (msg.includes("email not confirmed")) {
        throw new AppError(
          403,
          "EMAIL_NOT_CONFIRMED",
          "This account email is not confirmed yet. Click the verification link in your inbox or activate it in Supabase Auth."
        );
      }
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    // Merge anonymous guest cart into authenticated cart
    await mergeGuestCartIntoUser(data.user.id);

    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);

    const roles = roleRows?.map((r) => r.role) ?? ["customer"];

    return apiSuccess({
      user: {
        id: data.user.id,
        email: data.user.email,
        roles,
      },
      isAdmin: roles.includes("admin"),
    });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
