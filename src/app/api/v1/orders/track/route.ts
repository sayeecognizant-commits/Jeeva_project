import { enforceRateLimit } from "@/lib/security/rate-limit";
import { getOrderByNumberAndEmail } from "@/services/order.service";
import { orderTrackingSchema } from "@/validations/commerce";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    await enforceRateLimit(request, "orders:track", { limit: 10, windowSeconds: 60 });
    const { searchParams } = new URL(request.url);
    const parsed = orderTrackingSchema.parse({
      orderNumber: searchParams.get("orderNumber") ?? "",
      email: searchParams.get("email") ?? "",
    });

    const order = await getOrderByNumberAndEmail(parsed.orderNumber, parsed.email);
    if (!order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "No order matches that number and email.");
    }

    return apiSuccess(order);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
