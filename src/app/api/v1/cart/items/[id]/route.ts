import { getOptionalUser } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { removeCartItem, updateCartItemQuantity } from "@/services/cart.service";
import { updateCartItemSchema } from "@/validations/commerce";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const { id } = await context.params;
    const body = updateCartItemSchema.parse(await request.json());
    const user = await getOptionalUser(request);
    const cart = await updateCartItemQuantity(user?.id ?? null, id, body.quantity);
    return apiSuccess(cart);
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const { id } = await context.params;
    const user = await getOptionalUser(request);
    const cart = await removeCartItem(user?.id ?? null, id);
    return apiSuccess(cart);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
