import { requireUser } from "@/lib/security/auth-guard";
import { getCustomerOrders } from "@/services/order.service";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const orders = await getCustomerOrders(user.id);
    return apiSuccess(orders);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
