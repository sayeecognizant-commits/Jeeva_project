import { getOptionalUser } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { addItemToCart } from "@/services/cart.service";
import { addCartItemSchema } from "@/validations/commerce";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "cart:add", { limit: 40, windowSeconds: 60 });

    const body = addCartItemSchema.parse(await request.json());
    const user = await getOptionalUser(request);
    const cart = await addItemToCart(user?.id ?? null, body.variantId, body.quantity);
    return apiSuccess(cart, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
