import { getOptionalUser } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { applyCouponToCart, removeCouponFromCart } from "@/services/cart.service";
import { applyCouponSchema } from "@/validations/commerce";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "cart:coupon", { limit: 12, windowSeconds: 60 });

    const body = applyCouponSchema.parse(await request.json());
    const user = await getOptionalUser(request);
    const cart = await applyCouponToCart(user?.id ?? null, body.code);
    return apiSuccess(cart);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await getOptionalUser(request);
    const cart = await removeCouponFromCart(user?.id ?? null);
    return apiSuccess(cart);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
