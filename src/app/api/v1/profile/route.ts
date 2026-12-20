import { createSupabaseClientFromRequest } from "@/lib/supabase/server";
import { requireUser } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { profileUpdateSchema } from "@/validations/auth";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    return apiSuccess(user);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(request);
    const body = profileUpdateSchema.parse(await request.json());

    const supabase = await createSupabaseClientFromRequest(request);
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: body.fullName,
        phone: body.phone === undefined ? undefined : body.phone,
        ...(body.marketingOptIn !== undefined ? { marketing_opt_in: body.marketingOptIn } : {}),
      })
      .eq("id", user.id)
      .select("id, full_name, email, phone, marketing_opt_in")
      .single();

    if (error) {
      throw new AppError(400, "PROFILE_UPDATE_FAILED", "Could not update profile.");
    }
    return apiSuccess(data);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
