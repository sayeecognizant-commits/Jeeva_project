import { processRazorpayWebhook } from "@/services/checkout.service";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

/**
 * Razorpay Webhook Endpoint (CSRF-exempt — authenticated via HMAC-SHA256 X-Razorpay-Signature).
 * Handles payment.captured, order.paid, and payment.failed idempotently via payment_events.event_id.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    const eventIdHeader = request.headers.get("x-razorpay-event-id");

    const result = await processRazorpayWebhook({
      rawBody,
      signature,
      eventIdHeader,
    });

    return apiSuccess(result);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
