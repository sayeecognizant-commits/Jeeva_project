import { describe, it, expect } from "vitest";
import {
  hmacSha256Hex,
  timingSafeEqualHex,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay/signature";

describe("Razorpay Web Crypto HMAC verification", () => {
  const keySecret = "rzp_test_secret_1234567890";
  const webhookSecret = "whsec_test_9876543210";

  it("verifies a valid payment signature", async () => {
    const orderId = "order_Q123456789";
    const paymentId = "pay_Q987654321";
    const validSig = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);

    expect(
      await verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig,
        keySecret,
      })
    ).toBe(true);
  });

  it("rejects a tampered payment ID or signature", async () => {
    const orderId = "order_Q123456789";
    const paymentId = "pay_Q987654321";
    const validSig = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);

    expect(
      await verifyRazorpayPaymentSignature({
        orderId,
        paymentId: "pay_TAMPERED",
        signature: validSig,
        keySecret,
      })
    ).toBe(false);
  });

  it("verifies a valid webhook payload signature and rejects modified body", async () => {
    const rawBody = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { amount: 249900 } } } });
    const sig = await hmacSha256Hex(webhookSecret, rawBody);

    expect(
      await verifyRazorpayWebhookSignature({ rawBody, signature: sig, webhookSecret })
    ).toBe(true);

    const tamperedBody = rawBody.replace("249900", "100");
    expect(
      await verifyRazorpayWebhookSignature({ rawBody: tamperedBody, signature: sig, webhookSecret })
    ).toBe(false);
  });

  it("compares hex strings in constant time", () => {
    expect(timingSafeEqualHex("abcd", "ABCD")).toBe(true);
    expect(timingSafeEqualHex("abcd", "abce")).toBe(false);
    expect(timingSafeEqualHex("abcd", "abc")).toBe(false);
  });
});
