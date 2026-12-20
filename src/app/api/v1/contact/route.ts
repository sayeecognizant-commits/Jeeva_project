import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { contactSchema } from "@/validations/commerce";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "contact", { limit: 5, windowSeconds: 60 });

    const body = contactSchema.parse(await request.json());
    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new AppError(503, "DB_NOT_CONFIGURED", "Database service is not configured yet.");
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("contact_messages").insert({
      name: body.name,
      email: body.email,
      phone: body.phone || null,
      subject: body.subject,
      message: body.message,
    });

    if (error) throw new AppError(500, "CONTACT_FAILED", "Could not submit message.");
    return apiSuccess({ received: true }, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
