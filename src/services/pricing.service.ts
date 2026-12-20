import { extractInclusiveGstPaise } from "@/lib/utils/currency";
import type { CartItemView, CartTotals } from "@/types/domain";
import type { DiscountType } from "@/types/database";

export interface ShippingConfig {
  freeShippingThresholdPaise: number;
  standardFeePaise: number;
}

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  freeShippingThresholdPaise: 299900, // ₹2,999
  standardFeePaise: 9900, // ₹99
};

export interface CouponRecord {
  id: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number; // bps for percentage, paise for fixed_amount
  minOrderPaise: number;
  maxDiscountPaise: number | null;
}

/**
 * Pure, deterministic server-side pricing engine.
 * Used identically by Cart, Checkout, and Unit Tests — never trusts browser totals.
 */
export function computeCouponDiscountPaise(
  subtotalPaise: number,
  coupon: CouponRecord | null
): number {
  if (!coupon || subtotalPaise <= 0) return 0;
  if (subtotalPaise < coupon.minOrderPaise) return 0;

  let discount = 0;
  if (coupon.discountType === "percentage") {
    discount = Math.round((subtotalPaise * coupon.discountValue) / 10000);
    if (coupon.maxDiscountPaise !== null) {
      discount = Math.min(discount, coupon.maxDiscountPaise);
    }
  } else {
    discount = coupon.discountValue;
  }

  // Never discount more than the subtotal itself.
  return Math.max(0, Math.min(discount, subtotalPaise));
}

export function calculateCartTotals(
  items: Pick<CartItemView, "unitPricePaise" | "quantity" | "taxRateBps">[],
  coupon: CouponRecord | null,
  shippingConfig: ShippingConfig = DEFAULT_SHIPPING_CONFIG
): CartTotals {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0
  );

  const discountPaise = computeCouponDiscountPaise(subtotalPaise, coupon);
  const discountedSubtotal = Math.max(0, subtotalPaise - discountPaise);

  const qualifiesFreeShipping =
    discountedSubtotal >= shippingConfig.freeShippingThresholdPaise || items.length === 0;
  const shippingPaise = qualifiesFreeShipping ? 0 : shippingConfig.standardFeePaise;
  const amountToFreeShippingPaise = Math.max(
    0,
    shippingConfig.freeShippingThresholdPaise - discountedSubtotal
  );

  // Prices are GST-inclusive in India (MRP display standard); compute extracted GST for invoice transparency.
  const discountRatio = subtotalPaise > 0 ? discountedSubtotal / subtotalPaise : 1;
  const taxPaise = items.reduce((sum, item) => {
    const lineAfterDiscount = Math.round(item.unitPricePaise * item.quantity * discountRatio);
    return sum + extractInclusiveGstPaise(lineAfterDiscount, item.taxRateBps);
  }, 0);

  const totalPaise = discountedSubtotal + shippingPaise;

  return {
    subtotalPaise,
    discountPaise,
    shippingPaise,
    taxPaise,
    totalPaise,
    freeShippingThresholdPaise: shippingConfig.freeShippingThresholdPaise,
    amountToFreeShippingPaise,
  };
}
