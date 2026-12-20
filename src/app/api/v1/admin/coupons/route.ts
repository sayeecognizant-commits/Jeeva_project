import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAdminAction } from "@/services/audit.service";
import { rupeesToPaise } from "@/lib/utils/currency";
import { couponInputSchema } from "@/validations/commerce";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const adminUser = await requireAdmin(request);
    const body = couponInputSchema.parse(await request.json());

    // Store percentage in basis points (10% -> 1000) and fixed_amount in paise (₹500 -> 50000)
    const discountValueStored =
      body.discountType === "percentage"
        ? Math.round(body.discountValue * 100)
        : rupeesToPaise(body.discountValue);

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("coupons")
      .insert({
        code: body.code,
        description: body.description,
        discount_type: body.discountType,
        discount_value: discountValueStored,
        min_order_paise: rupeesToPaise(body.minOrderRupees),
        max_discount_paise:
          body.maxDiscountRupees != null ? rupeesToPaise(body.maxDiscountRupees) : null,
        usage_limit_total: body.usageLimitTotal ?? null,
        usage_limit_per_user: body.usageLimitPerUser ?? null,
        starts_at: body.startsAt ?? new Date().toISOString(),
        expires_at: body.expiresAt ?? null,
        is_active: body.isActive,
      })
      .select("id, code")
      .single();

    if (error || !data) {
      throw new AppError(400, "COUPON_CREATE_FAILED", error?.message ?? "Could not create coupon.");
    }

    await logAdminAction({
      actorUserId: adminUser.id,
      action: "coupon.create",
      entityType: "coupon",
      entityId: data.id,
      metadata: { code: data.code },
      ipAddress: getClientIp(request),
    });

    return apiSuccess(data, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
