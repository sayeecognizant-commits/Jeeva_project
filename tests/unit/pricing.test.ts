import { describe, it, expect } from "vitest";
import {
  calculateDiscountPercent,
  extractInclusiveGstPaise,
  formatINR,
  rupeesToPaise,
} from "@/lib/utils/currency";
import {
  calculateCartTotals,
  computeCouponDiscountPaise,
  type CouponRecord,
} from "@/services/pricing.service";

describe("Currency & GST utilities", () => {
  it("formats paise into Indian Rupee notation", () => {
    expect(formatINR(249900)).toBe("₹2,499");
    expect(formatINR(12500000)).toBe("₹1,25,000");
    expect(formatINR(249950)).toBe("₹2,499.50");
  });

  it("converts rupees to integer paise without floating-point drift", () => {
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(rupeesToPaise(2499)).toBe(249900);
    expect(() => rupeesToPaise(-10)).toThrow();
  });

  it("calculates percentage discount badge values", () => {
    expect(calculateDiscountPercent(249900, 299900)).toBe(17);
    expect(calculateDiscountPercent(299900, 299900)).toBe(0);
    expect(calculateDiscountPercent(299900, null)).toBe(0);
  });

  it("extracts 18% inclusive GST correctly", () => {
    // ₹118 incl 18% GST => base ₹100, GST ₹18
    expect(extractInclusiveGstPaise(11800, 1800)).toBe(1800);
  });
});

describe("Server-side pricing & coupon engine", () => {
  const pctCoupon: CouponRecord = {
    id: "c1",
    code: "COREF10",
    description: "10% off up to ₹750",
    discountType: "percentage",
    discountValue: 1000, // 10%
    minOrderPaise: 199900,
    maxDiscountPaise: 75000,
  };

  const flatCoupon: CouponRecord = {
    id: "c2",
    code: "DESK500",
    description: "₹500 off",
    discountType: "fixed_amount",
    discountValue: 50000,
    minOrderPaise: 499900,
    maxDiscountPaise: null,
  };

  it("caps percentage coupon discount at maxDiscountPaise", () => {
    expect(computeCouponDiscountPaise(1000000, pctCoupon)).toBe(75000);
  });

  it("returns zero discount below minimum order value", () => {
    expect(computeCouponDiscountPaise(150000, pctCoupon)).toBe(0);
    expect(computeCouponDiscountPaise(400000, flatCoupon)).toBe(0);
  });

  it("never discounts more than subtotal", () => {
    const huge: CouponRecord = { ...flatCoupon, minOrderPaise: 0, discountValue: 999900 };
    expect(computeCouponDiscountPaise(200000, huge)).toBe(200000);
  });

  it("computes free shipping above threshold and ₹99 fee below", () => {
    const cheap = calculateCartTotals(
      [{ unitPricePaise: 189900, quantity: 1, taxRateBps: 1800 }],
      null
    );
    expect(cheap.shippingPaise).toBe(9900);
    expect(cheap.totalPaise).toBe(199800);

    const eligible = calculateCartTotals(
      [{ unitPricePaise: 249900, quantity: 2, taxRateBps: 1800 }],
      pctCoupon
    );
    // Subtotal 499800 - 10% (49980) = 449820 (>= 299900 => free shipping)
    expect(eligible.subtotalPaise).toBe(499800);
    expect(eligible.discountPaise).toBe(49980);
    expect(eligible.shippingPaise).toBe(0);
    expect(eligible.totalPaise).toBe(449820);
  });
});
