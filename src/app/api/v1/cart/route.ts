import { getOptionalUser } from "@/lib/security/auth-guard";
import { getCart } from "@/services/cart.service";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    const user = await getOptionalUser(request);
    const cart = await getCart(user?.id ?? null);
    return apiSuccess(cart);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
