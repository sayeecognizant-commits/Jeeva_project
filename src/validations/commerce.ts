import { z } from "zod";
import { addressSchema, indianPhoneSchema } from "./auth";

export const addCartItemSchema = z.object({
  variantId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(20),
});

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "Enter a valid coupon code.")
    .max(40),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name.").max(100),
  customerEmail: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  customerPhone: indianPhoneSchema,
  shippingAddress: addressSchema.omit({ isDefaultShipping: true, isDefaultBilling: true, label: true }),
  billingSameAsShipping: z.boolean().default(true),
  billingAddress: addressSchema
    .omit({ isDefaultShipping: true, isDefaultBilling: true, label: true })
    .optional(),
  customerNotes: z.string().trim().max(500).optional().default(""),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
  couponCode: z.string().trim().toUpperCase().max(40).optional(),
  paymentMethod: z.enum(["razorpay"]).default("razorpay"),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().uuid(),
  razorpayOrderId: z.string().trim().min(4).max(100),
  razorpayPaymentId: z.string().trim().min(4).max(100),
  razorpaySignature: z.string().trim().min(16).max(256),
});

export const couponInputSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,40}$/, "Use 3–40 uppercase letters, numbers, hyphens, or underscores."),
  description: z.string().trim().max(240).default(""),
  discountType: z.enum(["percentage", "fixed_amount"]),
  discountValue: z.coerce.number().positive(),
  minOrderRupees: z.coerce.number().min(0).default(0),
  maxDiscountRupees: z.coerce.number().positive().nullable().optional(),
  usageLimitTotal: z.coerce.number().int().positive().nullable().optional(),
  usageLimitPerUser: z.coerce.number().int().positive().nullable().optional(),
  startsAt: z.string().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  source: z.string().trim().max(40).default("footer"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  companyName: z.string().trim().max(140).optional().default(""),
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  phone: indianPhoneSchema.optional().or(z.literal("")),
  category: z.string().trim().max(120).optional().default(""),
  quantity: z.string().trim().max(80).optional().default(""),
  projectDetails: z.string().trim().max(600).optional().default(""),
  productName: z.string().trim().max(160).optional().default(""),
  productCode: z.string().trim().max(80).optional().default(""),
  enquiryType: z.enum(["general", "quote", "product", "bulk", "partner"]).optional().default("general"),
  subject: z.string().trim().min(3, "Enter a subject.").max(160).optional(),
  message: z.string().trim().min(10, "Please include at least 10 characters.").max(3000),
});

export const orderTrackingSchema = z.object({
  orderNumber: z.string().trim().toUpperCase().min(5).max(40),
  email: z.string().trim().email("Enter the email used for the order.").toLowerCase(),
});

export const adminOrderUpdateSchema = z.object({
  status: z
    .enum([
      "pending_payment",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "refunded",
    ])
    .optional(),
  adminNotes: z.string().trim().max(2000).nullable().optional(),
  cancellationReason: z.string().trim().max(500).nullable().optional(),
  shipment: z
    .object({
      carrier: z.string().trim().max(80),
      trackingNumber: z.string().trim().max(120),
      trackingUrl: z.string().url().nullable().optional().or(z.literal("")),
      status: z
        .enum([
          "pending",
          "packed",
          "shipped",
          "in_transit",
          "out_for_delivery",
          "delivered",
          "returned",
        ])
        .default("shipped"),
      estimatedDeliveryAt: z.string().nullable().optional(),
      notes: z.string().trim().max(500).nullable().optional(),
    })
    .optional(),
});
