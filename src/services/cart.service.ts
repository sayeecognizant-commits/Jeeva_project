import "server-only";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sha256Hex } from "@/lib/razorpay/signature";
import { AppError } from "@/lib/security/errors";
import {
  calculateCartTotals,
  DEFAULT_SHIPPING_CONFIG,
  type CouponRecord,
  type ShippingConfig,
} from "./pricing.service";
import type { CartItemView, CartView } from "@/types/domain";

export const GUEST_CART_COOKIE = "coref_cart_token";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function getCartCookieSecret(): string {
  return process.env.CART_COOKIE_SECRET ?? "coref-dev-insecure-cookie-secret-change-in-prod";
}

export async function hashGuestToken(rawToken: string): Promise<string> {
  return sha256Hex(`${getCartCookieSecret()}:${rawToken}`);
}

export async function getGuestCartTokenFromCookie(): Promise<string | null> {
  const store = await cookies();
  return store.get(GUEST_CART_COOKIE)?.value ?? null;
}

export async function setGuestCartCookie(rawToken: string): Promise<void> {
  const store = await cookies();
  store.set(GUEST_CART_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export function emptyCartView(shippingConfig: ShippingConfig = DEFAULT_SHIPPING_CONFIG): CartView {
  return {
    id: null,
    items: [],
    itemCount: 0,
    couponCode: null,
    couponDescription: null,
    totals: calculateCartTotals([], null, shippingConfig),
  };
}

export async function loadShippingConfig(): Promise<ShippingConfig> {
  if (!isSupabaseConfigured()) return DEFAULT_SHIPPING_CONFIG;
  try {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("site_settings")
      .select("value")
      .eq("key", "shipping")
      .maybeSingle();

    if (data?.value && typeof data.value === "object" && !Array.isArray(data.value)) {
      const val = data.value as Record<string, unknown>;
      return {
        freeShippingThresholdPaise:
          typeof val.freeShippingThresholdPaise === "number"
            ? val.freeShippingThresholdPaise
            : DEFAULT_SHIPPING_CONFIG.freeShippingThresholdPaise,
        standardFeePaise:
          typeof val.standardFeePaise === "number"
            ? val.standardFeePaise
            : DEFAULT_SHIPPING_CONFIG.standardFeePaise,
      };
    }
  } catch {
    // Fallback to defaults if setting lookup fails
  }
  return DEFAULT_SHIPPING_CONFIG;
}

async function resolveCartId(userId: string | null, createIfMissing: boolean): Promise<string | null> {
  const admin = createSupabaseAdminClient();

  if (userId) {
    const { data: existing } = await admin
      .from("carts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (existing) return existing.id;
    if (!createIfMissing) return null;

    const { data: created, error } = await admin
      .from("carts")
      .insert({ user_id: userId })
      .select("id")
      .single();
    if (error || !created) throw new AppError(500, "CART_CREATE_FAILED", "Could not initialize cart.");
    return created.id;
  }

  let rawToken = await getGuestCartTokenFromCookie();
  if (rawToken) {
    const tokenHash = await hashGuestToken(rawToken);
    const { data: existing } = await admin
      .from("carts")
      .select("id")
      .eq("guest_token_hash", tokenHash)
      .maybeSingle();
    if (existing) return existing.id;
  }

  if (!createIfMissing) return null;

  rawToken = `${crypto.randomUUID()}-${crypto.randomUUID()}`;
  const tokenHash = await hashGuestToken(rawToken);
  const { data: created, error } = await admin
    .from("carts")
    .insert({ guest_token_hash: tokenHash })
    .select("id")
    .single();
  if (error || !created) throw new AppError(500, "CART_CREATE_FAILED", "Could not initialize cart.");

  await setGuestCartCookie(rawToken);
  return created.id;
}

export async function validateCouponForSubtotal(
  code: string,
  subtotalPaise: number,
  userId: string | null
): Promise<CouponRecord> {
  const admin = createSupabaseAdminClient();
  const normalized = code.trim().toUpperCase();

  const { data: coupon, error } = await admin
    .from("coupons")
    .select("*")
    .eq("code", normalized)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !coupon) {
    throw new AppError(400, "INVALID_COUPON", "This coupon code is not valid.");
  }

  const now = Date.now();
  if (new Date(coupon.starts_at).getTime() > now) {
    throw new AppError(400, "COUPON_NOT_STARTED", "This coupon is not active yet.");
  }
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
    throw new AppError(400, "COUPON_EXPIRED", "This coupon has expired.");
  }
  if (coupon.usage_limit_total !== null && coupon.times_used >= coupon.usage_limit_total) {
    throw new AppError(400, "COUPON_EXHAUSTED", "This coupon has reached its usage limit.");
  }
  if (subtotalPaise < coupon.min_order_paise) {
    throw new AppError(
      400,
      "COUPON_MIN_NOT_MET",
      `Add ₹${Math.ceil((coupon.min_order_paise - subtotalPaise) / 100).toLocaleString("en-IN")} more to use ${coupon.code}.`
    );
  }

  if (coupon.usage_limit_per_user !== null && userId) {
    const { count } = await admin
      .from("coupon_redemptions")
      .select("id", { count: "exact", head: true })
      .eq("coupon_id", coupon.id)
      .eq("user_id", userId);
    if ((count ?? 0) >= coupon.usage_limit_per_user) {
      throw new AppError(400, "COUPON_USER_LIMIT", "You have already used this coupon.");
    }
  }

  return {
    id: coupon.id,
    code: coupon.code,
    description: coupon.description,
    discountType: coupon.discount_type,
    discountValue: coupon.discount_value,
    minOrderPaise: coupon.min_order_paise,
    maxDiscountPaise: coupon.max_discount_paise,
  };
}

export async function getCart(userId: string | null): Promise<CartView> {
  const shippingConfig = await loadShippingConfig();
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return emptyCartView(shippingConfig);
  }

  const cartId = await resolveCartId(userId, false);
  if (!cartId) return emptyCartView(shippingConfig);

  const admin = createSupabaseAdminClient();
  const { data: cartRow } = await admin
    .from("carts")
    .select("id, coupon_id")
    .eq("id", cartId)
    .maybeSingle();

  if (!cartRow) return emptyCartView(shippingConfig);

  const { data: rawItems } = await admin
    .from("cart_items")
    .select(`
      id, variant_id, quantity,
      variant:product_variants(
        id, sku, title, price_paise, compare_at_price_paise, is_active,
        inventory(quantity_on_hand, quantity_reserved, allow_backorder),
        product:products(
          id, name, slug, tax_rate_bps, is_active, deleted_at,
          images:product_images(url, is_primary, sort_order)
        )
      )
    `)
    .eq("cart_id", cartId)
    .order("created_at", { ascending: true });

  const items: CartItemView[] = [];
  for (const raw of rawItems ?? []) {
    const v = raw.variant as unknown as {
      id: string;
      sku: string;
      title: string;
      price_paise: number;
      compare_at_price_paise: number | null;
      is_active: boolean;
      inventory: { quantity_on_hand: number; quantity_reserved: number; allow_backorder: boolean } | Array<{ quantity_on_hand: number; quantity_reserved: number; allow_backorder: boolean }> | null;
      product: {
        id: string;
        name: string;
        slug: string;
        tax_rate_bps: number;
        is_active: boolean;
        deleted_at: string | null;
        images: Array<{ url: string; is_primary: boolean; sort_order: number }>;
      } | null;
    } | null;

    if (!v || !v.product || !v.is_active || !v.product.is_active || v.product.deleted_at) {
      continue;
    }
    const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
    const available = inv ? Math.max(0, inv.quantity_on_hand - inv.quantity_reserved) : 0;
    const allowBackorder = inv?.allow_backorder ?? false;
    const primaryImg = (v.product.images ?? [])
      .slice()
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)[0];

    items.push({
      id: raw.id,
      variantId: v.id,
      productId: v.product.id,
      productName: v.product.name,
      productSlug: v.product.slug,
      variantTitle: v.title,
      sku: v.sku,
      imageUrl: primaryImg?.url ?? null,
      unitPricePaise: v.price_paise,
      compareAtPricePaise: v.compare_at_price_paise,
      quantity: raw.quantity,
      lineTotalPaise: v.price_paise * raw.quantity,
      maxAvailable: allowBackorder ? 20 : available,
      inStock: available > 0 || allowBackorder,
      taxRateBps: v.product.tax_rate_bps,
    });
  }

  const subtotalPaise = items.reduce((s, i) => s + i.lineTotalPaise, 0);
  let activeCoupon: CouponRecord | null = null;
  if (cartRow.coupon_id && subtotalPaise > 0) {
    const { data: couponRow } = await admin
      .from("coupons")
      .select("*")
      .eq("id", cartRow.coupon_id)
      .eq("is_active", true)
      .maybeSingle();

    if (
      couponRow &&
      subtotalPaise >= couponRow.min_order_paise &&
      (!couponRow.expires_at || new Date(couponRow.expires_at).getTime() > Date.now())
    ) {
      activeCoupon = {
        id: couponRow.id,
        code: couponRow.code,
        description: couponRow.description,
        discountType: couponRow.discount_type,
        discountValue: couponRow.discount_value,
        minOrderPaise: couponRow.min_order_paise,
        maxDiscountPaise: couponRow.max_discount_paise,
      };
    }
  }

  const totals = calculateCartTotals(items, activeCoupon, shippingConfig);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: cartId,
    items,
    itemCount,
    couponCode: activeCoupon?.code ?? null,
    couponDescription: activeCoupon?.description ?? null,
    totals,
  };
}

export async function addItemToCart(
  userId: string | null,
  variantId: string,
  quantity: number
): Promise<CartView> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(503, "DB_NOT_CONFIGURED", "Database is not configured yet.");
  }

  const admin = createSupabaseAdminClient();
  const { data: variant } = await admin
    .from("product_variants")
    .select(`
      id, is_active,
      inventory(quantity_on_hand, quantity_reserved, allow_backorder),
      product:products(is_active, deleted_at)
    `)
    .eq("id", variantId)
    .maybeSingle();

  const prod = variant?.product as unknown as { is_active: boolean; deleted_at: string | null } | null;
  if (!variant || !variant.is_active || !prod || !prod.is_active || prod.deleted_at) {
    throw new AppError(404, "VARIANT_UNAVAILABLE", "This product option is no longer available.");
  }

  const invRaw = variant.inventory as unknown as
    | { quantity_on_hand: number; quantity_reserved: number; allow_backorder: boolean }
    | Array<{ quantity_on_hand: number; quantity_reserved: number; allow_backorder: boolean }>
    | null;
  const inv = Array.isArray(invRaw) ? invRaw[0] : invRaw;
  const available = inv ? Math.max(0, inv.quantity_on_hand - inv.quantity_reserved) : 0;

  const cartId = await resolveCartId(userId, true);
  if (!cartId) throw new AppError(500, "CART_ERROR", "Could not access cart.");

  const { data: existing } = await admin
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cartId)
    .eq("variant_id", variantId)
    .maybeSingle();

  const nextQty = (existing?.quantity ?? 0) + quantity;
  if (!inv?.allow_backorder && nextQty > available) {
    throw new AppError(
      400,
      "INSUFFICIENT_STOCK",
      available === 0
        ? "This item is currently out of stock."
        : `Only ${available} unit${available === 1 ? "" : "s"} available right now.`
    );
  }

  if (existing) {
    await admin.from("cart_items").update({ quantity: nextQty }).eq("id", existing.id);
  } else {
    await admin.from("cart_items").insert({ cart_id: cartId, variant_id: variantId, quantity: nextQty });
  }

  return getCart(userId);
}

export async function updateCartItemQuantity(
  userId: string | null,
  itemId: string,
  quantity: number
): Promise<CartView> {
  const cartId = await resolveCartId(userId, false);
  if (!cartId) throw new AppError(404, "CART_NOT_FOUND", "Cart not found.");

  const admin = createSupabaseAdminClient();
  const { data: item } = await admin
    .from("cart_items")
    .select("id, variant_id")
    .eq("id", itemId)
    .eq("cart_id", cartId)
    .maybeSingle();

  if (!item) throw new AppError(404, "ITEM_NOT_FOUND", "Item not found in cart.");

  if (quantity <= 0) {
    await admin.from("cart_items").delete().eq("id", item.id);
    return getCart(userId);
  }

  const { data: inv } = await admin
    .from("inventory")
    .select("quantity_on_hand, quantity_reserved, allow_backorder")
    .eq("variant_id", item.variant_id)
    .maybeSingle();

  const available = inv ? Math.max(0, inv.quantity_on_hand - inv.quantity_reserved) : 0;
  if (!inv?.allow_backorder && quantity > available) {
    throw new AppError(400, "INSUFFICIENT_STOCK", `Only ${available} available in stock.`);
  }

  await admin.from("cart_items").update({ quantity }).eq("id", item.id);
  return getCart(userId);
}

export async function removeCartItem(userId: string | null, itemId: string): Promise<CartView> {
  const cartId = await resolveCartId(userId, false);
  if (!cartId) return emptyCartView(await loadShippingConfig());

  const admin = createSupabaseAdminClient();
  await admin.from("cart_items").delete().eq("id", itemId).eq("cart_id", cartId);
  return getCart(userId);
}

export async function applyCouponToCart(userId: string | null, code: string): Promise<CartView> {
  const current = await getCart(userId);
  if (!current.id || current.items.length === 0) {
    throw new AppError(400, "EMPTY_CART", "Add items to your cart before applying a coupon.");
  }

  const coupon = await validateCouponForSubtotal(code, current.totals.subtotalPaise, userId);
  const admin = createSupabaseAdminClient();
  await admin.from("carts").update({ coupon_id: coupon.id }).eq("id", current.id);
  return getCart(userId);
}

export async function removeCouponFromCart(userId: string | null): Promise<CartView> {
  const cartId = await resolveCartId(userId, false);
  if (!cartId) return emptyCartView(await loadShippingConfig());

  const admin = createSupabaseAdminClient();
  await admin.from("carts").update({ coupon_id: null }).eq("id", cartId);
  return getCart(userId);
}

export async function clearCart(userId: string | null, cartId?: string | null): Promise<void> {
  const targetId = cartId ?? (await resolveCartId(userId, false));
  if (!targetId) return;
  const admin = createSupabaseAdminClient();
  await admin.from("cart_items").delete().eq("cart_id", targetId);
  await admin.from("carts").update({ coupon_id: null }).eq("id", targetId);
}

/**
 * Merges an anonymous guest cart into the authenticated user's cart after login/register.
 */
export async function mergeGuestCartIntoUser(userId: string): Promise<void> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const rawToken = await getGuestCartTokenFromCookie();
  if (!rawToken) return;

  const admin = createSupabaseAdminClient();
  const tokenHash = await hashGuestToken(rawToken);
  const { data: guestCart } = await admin
    .from("carts")
    .select("id")
    .eq("guest_token_hash", tokenHash)
    .maybeSingle();
  if (!guestCart) return;

  const userCartId = await resolveCartId(userId, true);
  if (!userCartId || userCartId === guestCart.id) return;

  const { data: guestItems } = await admin
    .from("cart_items")
    .select("variant_id, quantity")
    .eq("cart_id", guestCart.id);

  for (const gi of guestItems ?? []) {
    const { data: existing } = await admin
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", userCartId)
      .eq("variant_id", gi.variant_id)
      .maybeSingle();

    if (existing) {
      await admin
        .from("cart_items")
        .update({ quantity: Math.min(20, existing.quantity + gi.quantity) })
        .eq("id", existing.id);
    } else {
      await admin
        .from("cart_items")
        .insert({ cart_id: userCartId, variant_id: gi.variant_id, quantity: gi.quantity });
    }
  }

  await admin.from("carts").delete().eq("id", guestCart.id);
  const store = await cookies();
  store.delete(GUEST_CART_COOKIE);
}
