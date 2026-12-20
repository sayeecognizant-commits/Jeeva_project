import { assertSameOrigin } from "@/lib/security/csrf";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { verifyAndConfirmPayment } from "@/services/checkout.service";
import { verifyPaymentSchema } from "@/validations/commerce";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "payments:verify", { limit: 15, windowSeconds: 60 });

    const body = verifyPaymentSchema.parse(await request.json());
    const result = await verifyAndConfirmPayment(body);
    return apiSuccess(result);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
