import "server-only";
import { isRazorpayConfigured, isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createRazorpayOrder } from "@/lib/razorpay/client";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay/signature";
import { sendEmail } from "@/lib/email/resend";
import { buildOrderConfirmationEmail } from "@/lib/email/templates";
import { extractInclusiveGstPaise } from "@/lib/utils/currency";
import { AppError } from "@/lib/security/errors";
import {
  clearCart,
  getCart,
  loadShippingConfig,
  validateCouponForSubtotal,
} from "./cart.service";
import { calculateCartTotals, type CouponRecord } from "./pricing.service";
import type { AddressSnapshot } from "@/types/domain";
import type { Json } from "@/types/database";

export interface CreateCheckoutInput {
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Omit<AddressSnapshot, "country"> & { country?: "IN" };
  billingSameAsShipping: boolean;
  billingAddress?: Omit<AddressSnapshot, "country"> & { country?: "IN" };
  customerNotes?: string;
  idempotencyKey?: string;
  couponCode?: string;
}

export interface CreateCheckoutResult {
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  currency: "INR";
  razorpayOrderId: string;
  razorpayKeyId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

/**
 * Validates cart & stock, recalculates EVERY price on the server, reserves inventory atomically,
 * creates the PostgreSQL order, and creates the matching Razorpay order.
 */
export async function createCheckoutOrder(
  input: CreateCheckoutInput
): Promise<CreateCheckoutResult> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(503, "DB_NOT_CONFIGURED", "Database service is not configured yet.");
  }
  if (!isRazorpayConfigured()) {
    throw new AppError(
      503,
      "PAYMENT_NOT_CONFIGURED",
      "Payment gateway is not configured yet. Add Razorpay Test Mode keys in .env.local."
    );
  }

  const admin = createSupabaseAdminClient();

  // Prevent duplicate orders if client retries the same checkout request
  if (input.idempotencyKey) {
    const { data: existingOrder } = await admin
      .from("orders")
      .select("id, order_number, total_paise, status")
      .eq("idempotency_key", input.idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      const { data: existingPayment } = await admin
        .from("payments")
        .select("provider_order_id")
        .eq("order_id", existingOrder.id)
        .maybeSingle();

      if (existingPayment) {
        return {
          orderId: existingOrder.id,
          orderNumber: existingOrder.order_number,
          amountPaise: existingOrder.total_paise,
          currency: "INR",
          razorpayOrderId: existingPayment.provider_order_id,
          razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID!,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
        };
      }
    }
  }

  const cart = await getCart(input.userId);
  if (cart.items.length === 0) {
    throw new AppError(400, "EMPTY_CART", "Your cart is empty.");
  }

  // Re-validate coupon strictly on the server
  const rawSubtotal = cart.items.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0);
  const couponToCheck = input.couponCode ?? cart.couponCode;
  let validatedCoupon: CouponRecord | null = null;
  if (couponToCheck) {
    validatedCoupon = await validateCouponForSubtotal(couponToCheck, rawSubtotal, input.userId);
  }

  const shippingConfig = await loadShippingConfig();
  const totals = calculateCartTotals(cart.items, validatedCoupon, shippingConfig);

  // Atomically reserve inventory for every line item; roll back on any failure.
  const reserved: Array<{ variantId: string; quantity: number }> = [];
  try {
    for (const item of cart.items) {
      const { data: ok, error } = await admin.rpc("reserve_inventory", {
        p_variant_id: item.variantId,
        p_quantity: item.quantity,
      });
      if (error || !ok) {
        throw new AppError(
          409,
          "INSUFFICIENT_STOCK",
          `${item.productName} (${item.variantTitle}) does not have enough stock available.`
        );
      }
      reserved.push({ variantId: item.variantId, quantity: item.quantity });
    }

    const { data: orderNumberData } = await admin.rpc("generate_order_number");
    const orderNumber =
      orderNumberData ?? `COREF-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

    const shippingSnapshot: AddressSnapshot = {
      recipientName: input.shippingAddress.recipientName,
      phone: input.shippingAddress.phone,
      line1: input.shippingAddress.line1,
      line2: input.shippingAddress.line2 ?? "",
      landmark: input.shippingAddress.landmark ?? "",
      city: input.shippingAddress.city,
      state: input.shippingAddress.state,
      pincode: input.shippingAddress.pincode,
      country: "IN",
    };

    const billingSnapshot: AddressSnapshot = input.billingSameAsShipping || !input.billingAddress
      ? shippingSnapshot
      : {
          recipientName: input.billingAddress.recipientName,
          phone: input.billingAddress.phone,
          line1: input.billingAddress.line1,
          line2: input.billingAddress.line2 ?? "",
          landmark: input.billingAddress.landmark ?? "",
          city: input.billingAddress.city,
          state: input.billingAddress.state,
          pincode: input.billingAddress.pincode,
          country: "IN",
        };

    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: input.userId,
        customer_name: input.customerName,
        customer_email: input.customerEmail,
        customer_phone: input.customerPhone,
        status: "pending_payment",
        payment_status: "pending",
        currency: "INR",
        subtotal_paise: totals.subtotalPaise,
        discount_paise: totals.discountPaise,
        shipping_paise: totals.shippingPaise,
        tax_paise: totals.taxPaise,
        total_paise: totals.totalPaise,
        coupon_code_snapshot: validatedCoupon?.code ?? null,
        shipping_address_snapshot: shippingSnapshot as unknown as Json,
        billing_address_snapshot: billingSnapshot as unknown as Json,
        customer_notes: input.customerNotes || null,
        idempotency_key: input.idempotencyKey ?? null,
      })
      .select("id, order_number, total_paise")
      .single();

    if (orderError || !order) {
      throw new AppError(500, "ORDER_CREATE_FAILED", "Could not create your order.");
    }

    const orderItemsPayload = cart.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      variant_id: item.variantId,
      product_name_snapshot: item.productName,
      variant_title_snapshot: item.variantTitle,
      sku_snapshot: item.sku,
      image_url_snapshot: item.imageUrl,
      unit_price_paise: item.unitPricePaise,
      quantity: item.quantity,
      tax_rate_bps: item.taxRateBps,
      tax_amount_paise: extractInclusiveGstPaise(item.lineTotalPaise, item.taxRateBps),
      line_total_paise: item.lineTotalPaise,
    }));

    const { error: itemsErr } = await admin.from("order_items").insert(orderItemsPayload);
    if (itemsErr) {
      await admin.from("orders").delete().eq("id", order.id);
      throw new AppError(500, "ORDER_ITEMS_FAILED", "Could not record order items.");
    }

    if (validatedCoupon && totals.discountPaise > 0) {
      await admin.from("coupon_redemptions").insert({
        coupon_id: validatedCoupon.id,
        order_id: order.id,
        user_id: input.userId,
        discount_applied_paise: totals.discountPaise,
      });
    }

    // Create Razorpay order strictly server-side using the server-computed total_paise
    const rzpOrder = await createRazorpayOrder({
      amountPaise: order.total_paise,
      currency: "INR",
      receipt: order.order_number,
      notes: {
        order_id: order.id,
        order_number: order.order_number,
      },
    });

    await admin.from("payments").insert({
      order_id: order.id,
      provider: "razorpay",
      provider_order_id: rzpOrder.id,
      amount_paise: order.total_paise,
      currency: "INR",
      status: "created",
    });

    return {
      orderId: order.id,
      orderNumber: order.order_number,
      amountPaise: order.total_paise,
      currency: "INR",
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID!,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
    };
  } catch (err) {
    // Release any reserved inventory so stock is never leaked on failure
    for (const r of reserved) {
      await admin.rpc("release_inventory", {
        p_variant_id: r.variantId,
        p_quantity: r.quantity,
      });
    }
    throw err;
  }
}

/**
 * Transitions an order + payment to paid/confirmed ONCE (idempotent).
 * Commits reserved inventory, clears user cart, increments coupon usage, and sends email.
 */
async function markOrderPaidIdempotent(params: {
  orderId: string;
  paymentRowId: string;
  razorpayPaymentId: string;
  method?: string | null;
}): Promise<{ orderNumber: string; alreadyPaid: boolean }> {
  const admin = createSupabaseAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select(
      "id, order_number, user_id, customer_name, customer_email, total_paise, payment_status, coupon_code_snapshot"
    )
    .eq("id", params.orderId)
    .single();

  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");

  if (order.payment_status === "paid") {
    return { orderNumber: order.order_number, alreadyPaid: true };
  }

  const nowIso = new Date().toISOString();

  await admin
    .from("payments")
    .update({
      provider_payment_id: params.razorpayPaymentId,
      status: "captured",
      method: params.method ?? null,
      signature_verified: true,
      captured_at: nowIso,
    })
    .eq("id", params.paymentRowId);

  await admin
    .from("orders")
    .update({
      status: "confirmed",
      payment_status: "paid",
      paid_at: nowIso,
    })
    .eq("id", order.id);

  // Commit reserved inventory atomically
  const { data: orderItems } = await admin
    .from("order_items")
    .select("variant_id, product_name_snapshot, variant_title_snapshot, quantity, line_total_paise")
    .eq("order_id", order.id);

  for (const item of orderItems ?? []) {
    if (item.variant_id) {
      await admin.rpc("commit_inventory", {
        p_variant_id: item.variant_id,
        p_quantity: item.quantity,
      });
    }
  }

  // Increment coupon usage count if applied
  if (order.coupon_code_snapshot) {
    const { data: coupon } = await admin
      .from("coupons")
      .select("id, times_used")
      .eq("code", order.coupon_code_snapshot)
      .maybeSingle();
    if (coupon) {
      await admin
        .from("coupons")
        .update({ times_used: coupon.times_used + 1 })
        .eq("id", coupon.id);
    }
  }

  // Clear authenticated user's cart
  if (order.user_id) {
    await clearCart(order.user_id);
  }

  // Send transactional confirmation email via Resend
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const email = buildOrderConfirmationEmail({
    customerName: order.customer_name,
    orderNumber: order.order_number,
    totalPaise: order.total_paise,
    items: (orderItems ?? []).map((i) => ({
      name: i.product_name_snapshot,
      variant: i.variant_title_snapshot,
      quantity: i.quantity,
      lineTotalPaise: i.line_total_paise,
    })),
    trackUrl: `${siteUrl}/track-order?order=${encodeURIComponent(order.order_number)}`,
  });

  await sendEmail({
    to: order.customer_email,
    subject: email.subject,
    html: email.html,
  });

  return { orderNumber: order.order_number, alreadyPaid: false };
}

/**
 * Verifies payment signature returned by Razorpay Checkout modal strictly server-side.
 */
export async function verifyAndConfirmPayment(input: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    throw new AppError(503, "PAYMENT_NOT_CONFIGURED", "Razorpay secret key is not configured.");
  }

  const admin = createSupabaseAdminClient();
  const { data: payment } = await admin
    .from("payments")
    .select("id, order_id, provider_order_id, amount_paise")
    .eq("order_id", input.orderId)
    .eq("provider_order_id", input.razorpayOrderId)
    .maybeSingle();

  if (!payment) {
    throw new AppError(404, "PAYMENT_NOT_FOUND", "Matching payment record not found.");
  }

  const valid = await verifyRazorpayPaymentSignature({
    orderId: input.razorpayOrderId,
    paymentId: input.razorpayPaymentId,
    signature: input.razorpaySignature,
    keySecret,
  });

  if (!valid) {
    await admin
      .from("payments")
      .update({
        status: "failed",
        error_code: "INVALID_SIGNATURE",
        error_description: "Payment signature verification failed.",
      })
      .eq("id", payment.id);
    throw new AppError(400, "INVALID_SIGNATURE", "Payment verification failed.");
  }

  return markOrderPaidIdempotent({
    orderId: payment.order_id,
    paymentRowId: payment.id,
    razorpayPaymentId: input.razorpayPaymentId,
  });
}

/**
 * Handles Razorpay webhooks with HMAC verification + strict event_id idempotency.
 */
export async function processRazorpayWebhook(params: {
  rawBody: string;
  signature: string | null;
  eventIdHeader: string | null;
}) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new AppError(503, "WEBHOOK_NOT_CONFIGURED", "Webhook secret is not configured.");
  }
  if (!params.signature) {
    throw new AppError(400, "MISSING_SIGNATURE", "Missing X-Razorpay-Signature header.");
  }

  const isValid = await verifyRazorpayWebhookSignature({
    rawBody: params.rawBody,
    signature: params.signature,
    webhookSecret,
  });

  if (!isValid) {
    throw new AppError(401, "INVALID_WEBHOOK_SIGNATURE", "Invalid webhook signature.");
  }

  const payload = JSON.parse(params.rawBody) as {
    event: string;
    account_id?: string;
    created_at?: number;
    payload?: {
      payment?: {
        entity?: {
          id: string;
          order_id: string;
          amount: number;
          method?: string;
          status?: string;
          error_code?: string;
          error_description?: string;
        };
      };
    };
  };

  const paymentEntity = payload.payload?.payment?.entity;
  const eventId =
    params.eventIdHeader ??
    `${payload.event}:${paymentEntity?.id ?? "unknown"}:${payload.created_at ?? 0}`;

  const admin = createSupabaseAdminClient();

  // Record event first — UNIQUE constraint on event_id rejects duplicate deliveries idempotently
  const { data: insertedEvent, error: eventInsertError } = await admin
    .from("payment_events")
    .insert({
      event_id: eventId,
      event_type: payload.event,
      signature_valid: true,
      payload: payload as unknown as Json,
      processing_status: "received",
    })
    .select("id")
    .single();

  if (eventInsertError) {
    // PostgreSQL unique_violation (23505) => already received & handled
    if (eventInsertError.code === "23505") {
      return { duplicate: true, eventId };
    }
    throw eventInsertError;
  }

  try {
    if (!paymentEntity?.order_id) {
      await admin
        .from("payment_events")
        .update({ processing_status: "ignored", processed_at: new Date().toISOString() })
        .eq("id", insertedEvent.id);
      return { duplicate: false, ignored: true, eventId };
    }

    const { data: paymentRow } = await admin
      .from("payments")
      .select("id, order_id, amount_paise")
      .eq("provider_order_id", paymentEntity.order_id)
      .maybeSingle();

    if (!paymentRow) {
      await admin
        .from("payment_events")
        .update({
          processing_status: "ignored",
          error_message: "No matching internal payment record",
          processed_at: new Date().toISOString(),
        })
        .eq("id", insertedEvent.id);
      return { duplicate: false, ignored: true, eventId };
    }

    if (payload.event === "payment.captured" || payload.event === "order.paid") {
      // Sanity check paid amount matches server-computed amount
      if (paymentEntity.amount !== paymentRow.amount_paise) {
        await admin
          .from("payment_events")
          .update({
            payment_id: paymentRow.id,
            processing_status: "failed",
            error_message: `Amount mismatch: expected ${paymentRow.amount_paise}, got ${paymentEntity.amount}`,
            processed_at: new Date().toISOString(),
          })
          .eq("id", insertedEvent.id);
        throw new AppError(400, "AMOUNT_MISMATCH", "Captured amount does not match order total.");
      }

      await markOrderPaidIdempotent({
        orderId: paymentRow.order_id,
        paymentRowId: paymentRow.id,
        razorpayPaymentId: paymentEntity.id,
        method: paymentEntity.method,
      });
    } else if (payload.event === "payment.failed") {
      await admin
        .from("payments")
        .update({
          provider_payment_id: paymentEntity.id,
          status: "failed",
          method: paymentEntity.method ?? null,
          error_code: paymentEntity.error_code ?? null,
          error_description: paymentEntity.error_description ?? null,
        })
        .eq("id", paymentRow.id);

      const { data: order } = await admin
        .from("orders")
        .select("id, payment_status")
        .eq("id", paymentRow.order_id)
        .single();

      if (order && order.payment_status !== "paid") {
        await admin
          .from("orders")
          .update({ payment_status: "failed" })
          .eq("id", order.id);
      }
    }

    await admin
      .from("payment_events")
      .update({
        payment_id: paymentRow.id,
        processing_status: "processed",
        processed_at: new Date().toISOString(),
      })
      .eq("id", insertedEvent.id);

    return { duplicate: false, processed: true, eventId };
  } catch (err) {
    await admin
      .from("payment_events")
      .update({
        processing_status: "failed",
        error_message: err instanceof Error ? err.message : "Unknown error",
        processed_at: new Date().toISOString(),
      })
      .eq("id", insertedEvent.id);
    throw err;
  }
}
