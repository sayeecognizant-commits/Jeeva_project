import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { newsletterSchema } from "@/validations/commerce";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "newsletter", { limit: 6, windowSeconds: 60 });

    const body = newsletterSchema.parse(await request.json());

    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new AppError(503, "DB_NOT_CONFIGURED", "Database service is not configured yet.");
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("newsletter_subscribers")
      .upsert(
        { email: body.email, status: "subscribed", source: body.source },
        { onConflict: "email" }
      );

    if (error) throw new AppError(500, "SUBSCRIBE_FAILED", "Could not save subscription.");
    return apiSuccess({ subscribed: true }, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
