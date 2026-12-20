const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer paise into Indian Rupee display string (e.g. 249900 -> "₹2,499").
 */
export function formatINR(paise: number, options?: { showDecimals?: boolean }): string {
  const rupees = paise / 100;
  const needsDecimals = options?.showDecimals ?? paise % 100 !== 0;
  return needsDecimals ? inrDecimalFormatter.format(rupees) : inrFormatter.format(rupees);
}

/**
 * Converts a rupee value (e.g. from admin input "2499.50") to integer paise safely.
 */
export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees < 0) {
    throw new Error("Invalid rupee amount");
  }
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  return Math.round(paise) / 100;
}

/**
 * Computes percentage discount integer (e.g., 17 for 17% off).
 */
export function calculateDiscountPercent(pricePaise: number, compareAtPaise: number | null): number {
  if (!compareAtPaise || compareAtPaise <= pricePaise || compareAtPaise <= 0) return 0;
  return Math.round(((compareAtPaise - pricePaise) / compareAtPaise) * 100);
}

/**
 * Extracts GST included in a tax-inclusive price (integer paise).
 * Formula: tax = price - round(price / (1 + rate_bps / 10000))
 */
export function extractInclusiveGstPaise(pricePaise: number, gstRateBps: number): number {
  if (pricePaise <= 0 || gstRateBps <= 0) return 0;
  const base = Math.round((pricePaise * 10000) / (10000 + gstRateBps));
  return Math.max(0, pricePaise - base);
}
