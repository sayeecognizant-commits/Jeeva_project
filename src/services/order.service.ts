import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AddressSnapshot, OrderView } from "@/types/domain";

interface RawOrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: OrderView["status"];
  payment_status: OrderView["paymentStatus"];
  subtotal_paise: number;
  discount_paise: number;
  shipping_paise: number;
  tax_paise: number;
  total_paise: number;
  coupon_code_snapshot: string | null;
  shipping_address_snapshot: AddressSnapshot;
  billing_address_snapshot: AddressSnapshot;
  customer_notes: string | null;
  admin_notes: string | null;
  placed_at: string;
  paid_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  items?: Array<{
    id: string;
    product_id: string | null;
    variant_id: string | null;
    product_name_snapshot: string;
    variant_title_snapshot: string;
    sku_snapshot: string;
    image_url_snapshot: string | null;
    unit_price_paise: number;
    quantity: number;
    tax_rate_bps: number;
    tax_amount_paise: number;
    line_total_paise: number;
  }>;
  shipments?: Array<{
    id: string;
    carrier: string;
    tracking_number: string;
    tracking_url: string | null;
    status: OrderView["shipments"][number]["status"];
    notes: string | null;
    shipped_at: string | null;
    estimated_delivery_at: string | null;
    delivered_at: string | null;
  }>;
}

const ORDER_SELECT = `
  id, order_number, user_id, customer_name, customer_email, customer_phone,
  status, payment_status, subtotal_paise, discount_paise, shipping_paise,
  tax_paise, total_paise, coupon_code_snapshot, shipping_address_snapshot,
  billing_address_snapshot, customer_notes, admin_notes, placed_at, paid_at,
  cancelled_at, cancellation_reason,
  items:order_items(
    id, product_id, variant_id, product_name_snapshot, variant_title_snapshot,
    sku_snapshot, image_url_snapshot, unit_price_paise, quantity,
    tax_rate_bps, tax_amount_paise, line_total_paise
  ),
  shipments(
    id, carrier, tracking_number, tracking_url, status, notes,
    shipped_at, estimated_delivery_at, delivered_at
  )
`;

function mapOrder(row: RawOrderRow): OrderView {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    status: row.status,
    paymentStatus: row.payment_status,
    subtotalPaise: row.subtotal_paise,
    discountPaise: row.discount_paise,
    shippingPaise: row.shipping_paise,
    taxPaise: row.tax_paise,
    totalPaise: row.total_paise,
    couponCode: row.coupon_code_snapshot,
    shippingAddress: row.shipping_address_snapshot,
    billingAddress: row.billing_address_snapshot,
    customerNotes: row.customer_notes,
    adminNotes: row.admin_notes,
    placedAt: row.placed_at,
    paidAt: row.paid_at,
    cancelledAt: row.cancelled_at,
    cancellationReason: row.cancellation_reason,
    items: (row.items ?? []).map((i) => ({
      id: i.id,
      productId: i.product_id,
      variantId: i.variant_id,
      productName: i.product_name_snapshot,
      variantTitle: i.variant_title_snapshot,
      sku: i.sku_snapshot,
      imageUrl: i.image_url_snapshot,
      unitPricePaise: i.unit_price_paise,
      quantity: i.quantity,
      taxRateBps: i.tax_rate_bps,
      taxAmountPaise: i.tax_amount_paise,
      lineTotalPaise: i.line_total_paise,
    })),
    shipments: (row.shipments ?? []).map((s) => ({
      id: s.id,
      carrier: s.carrier,
      trackingNumber: s.tracking_number,
      trackingUrl: s.tracking_url,
      status: s.status,
      notes: s.notes,
      shippedAt: s.shipped_at,
      estimatedDeliveryAt: s.estimated_delivery_at,
      deliveredAt: s.delivered_at,
    })),
  };
}

export async function getCustomerOrders(userId: string): Promise<OrderView[]> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("orders")
    .select(ORDER_SELECT)
    .eq("user_id", userId)
    .order("placed_at", { ascending: false });

  return ((data ?? []) as unknown as RawOrderRow[]).map(mapOrder);
}

export async function getCustomerOrderById(userId: string, orderId: string): Promise<OrderView | null> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("orders")
    .select(ORDER_SELECT)
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  return data ? mapOrder(data as unknown as RawOrderRow) : null;
}

export async function getOrderByNumberAndEmail(
  orderNumber: string,
  email: string
): Promise<OrderView | null> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("orders")
    .select(ORDER_SELECT)
    .eq("order_number", orderNumber.trim().toUpperCase())
    .ilike("customer_email", email.trim().toLowerCase())
    .maybeSingle();

  return data ? mapOrder(data as unknown as RawOrderRow) : null;
}

export async function getAdminOrderById(orderId: string): Promise<OrderView | null> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("orders")
    .select(ORDER_SELECT)
    .eq("id", orderId)
    .maybeSingle();

  return data ? mapOrder(data as unknown as RawOrderRow) : null;
}

export async function listAdminOrders(params?: {
  status?: string;
  q?: string;
  limit?: number;
}): Promise<OrderView[]> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const admin = createSupabaseAdminClient();
  let req = admin
    .from("orders")
    .select(ORDER_SELECT)
    .order("placed_at", { ascending: false })
    .limit(params?.limit ?? 50);

  if (params?.status && params.status !== "all") {
    req = req.eq("status", params.status as OrderView["status"]);
  }
  if (params?.q && params.q.trim()) {
    const safe = params.q.trim().replace(/[%,()]/g, " ");
    req = req.or(`order_number.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_email.ilike.%${safe}%`);
  }

  const { data } = await req;
  return ((data ?? []) as unknown as RawOrderRow[]).map(mapOrder);
}
