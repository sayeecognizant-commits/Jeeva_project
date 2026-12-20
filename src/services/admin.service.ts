import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { AdminDashboardMetrics } from "@/types/domain";

export async function getAdminMetrics(): Promise<AdminDashboardMetrics> {
  const empty: AdminDashboardMetrics = {
    totalSalesPaise: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    pendingOrders: 0,
    lowStockCount: 0,
    recentOrders: [],
    salesSeries: [],
  };

  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return empty;
  }

  const admin = createSupabaseAdminClient();
  const [
    { data: paidOrders },
    { count: totalOrders },
    { count: totalCustomers },
    { count: totalProducts },
    { count: pendingOrders },
    { data: recentOrders },
    { data: inventoryRows },
  ] = await Promise.all([
    admin
      .from("orders")
      .select("total_paise, placed_at")
      .eq("payment_status", "paid"),
    admin.from("orders").select("id", { count: "exact", head: true }),
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin.from("products").select("id", { count: "exact", head: true }).is("deleted_at", null),
    admin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending_payment", "confirmed", "processing"]),
    admin
      .from("orders")
      .select("id, order_number, customer_name, status, payment_status, total_paise, placed_at")
      .order("placed_at", { ascending: false })
      .limit(8),
    admin
      .from("inventory")
      .select("quantity_on_hand, quantity_reserved, low_stock_threshold"),
  ]);

  const totalSalesPaise = (paidOrders ?? []).reduce((s, o) => s + o.total_paise, 0);
  const lowStockCount = (inventoryRows ?? []).filter(
    (inv) => Math.max(0, inv.quantity_on_hand - inv.quantity_reserved) <= inv.low_stock_threshold
  ).length;

  // Group last 7 days of paid revenue
  const byDay = new Map<string, { revenuePaise: number; orders: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, { revenuePaise: 0, orders: 0 });
  }
  for (const row of paidOrders ?? []) {
    const key = row.placed_at.slice(0, 10);
    const existing = byDay.get(key);
    if (existing) {
      existing.revenuePaise += row.total_paise;
      existing.orders += 1;
    }
  }

  return {
    totalSalesPaise,
    totalOrders: totalOrders ?? 0,
    totalCustomers: totalCustomers ?? 0,
    totalProducts: totalProducts ?? 0,
    pendingOrders: pendingOrders ?? 0,
    lowStockCount,
    recentOrders: (recentOrders ?? []).map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      customerName: o.customer_name,
      status: o.status,
      paymentStatus: o.payment_status,
      totalPaise: o.total_paise,
      placedAt: o.placed_at,
    })),
    salesSeries: Array.from(byDay.entries()).map(([date, vals]) => ({
      date,
      ...vals,
    })),
  };
}
