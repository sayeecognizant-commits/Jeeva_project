import { getOptionalUser } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { createCheckoutOrder } from "@/services/checkout.service";
import { checkoutSchema } from "@/validations/commerce";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "checkout:create", { limit: 8, windowSeconds: 60 });

    const body = checkoutSchema.parse(await request.json());
    const user = await getOptionalUser(request);

    const result = await createCheckoutOrder({
      userId: user?.id ?? null,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      shippingAddress: body.shippingAddress,
      billingSameAsShipping: body.billingSameAsShipping,
      billingAddress: body.billingAddress,
      customerNotes: body.customerNotes,
      idempotencyKey: body.idempotencyKey,
      couponCode: body.couponCode,
    });

    return apiSuccess(result, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
