import "server-only";

export interface RazorpayOrderResponse {
  id: string;
  entity: "order";
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  notes?: Record<string, string>;
  created_at: number;
}

export interface RazorpayRefundResponse {
  id: string;
  payment_id: string;
  amount: number;
  currency: string;
  status: string;
}

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
    );
  }
  return { keyId, keySecret };
}

function buildBasicAuthHeader(keyId: string, keySecret: string): string {
  // btoa works natively in both Node 18+ and Cloudflare Workers
  return `Basic ${btoa(`${keyId}:${keySecret}`)}`;
}

/**
 * Creates a Razorpay order server-side via REST API (no Node-only SDK dependency).
 */
export async function createRazorpayOrder(input: {
  amountPaise: number;
  currency?: "INR";
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResponse> {
  const { keyId, keySecret } = getRazorpayCredentials();

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: buildBasicAuthHeader(keyId, keySecret),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: input.currency ?? "INR",
      receipt: input.receipt.slice(0, 40),
      notes: input.notes ?? {},
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order creation failed (${res.status}): ${errText}`);
  }

  return (await res.json()) as RazorpayOrderResponse;
}

/**
 * Issues a full or partial refund for a captured Razorpay payment.
 */
export async function createRazorpayRefund(input: {
  paymentId: string;
  amountPaise?: number;
  notes?: Record<string, string>;
}): Promise<RazorpayRefundResponse> {
  const { keyId, keySecret } = getRazorpayCredentials();

  const res = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(input.paymentId)}/refund`,
    {
      method: "POST",
      headers: {
        Authorization: buildBasicAuthHeader(keyId, keySecret),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...(input.amountPaise ? { amount: input.amountPaise } : {}),
        notes: input.notes ?? {},
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay refund failed (${res.status}): ${errText}`);
  }

  return (await res.json()) as RazorpayRefundResponse;
}
