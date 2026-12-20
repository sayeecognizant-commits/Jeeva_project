import Link from "next/link";
import { ArrowRight, IndianRupee, Package, ShoppingCart, Users, Clock, AlertTriangle } from "lucide-react";
import { getAdminMetrics } from "@/services/admin.service";
import { formatINR } from "@/lib/utils/currency";
import { formatIndianDate } from "@/lib/utils/slug";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const m = await getAdminMetrics();
  const maxRev = Math.max(1, ...m.salesSeries.map((s) => s.revenuePaise));

  const cards = [
    { label: "Total Sales (Paid)", value: formatINR(m.totalSalesPaise), icon: IndianRupee },
    { label: "Total Orders", value: String(m.totalOrders), icon: ShoppingCart },
    { label: "Customers", value: String(m.totalCustomers), icon: Users },
    { label: "Active Products", value: String(m.totalProducts), icon: Package },
    { label: "Pending Fulfilment", value: String(m.pendingOrders), icon: Clock },
    { label: "Low Stock SKUs", value: String(m.lowStockCount), icon: AlertTriangle },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Operations Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Admin Dashboard
          </h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-[2px] bg-ink px-4 text-xs font-medium uppercase tracking-[0.08em] text-ink-inverse hover:bg-[#2a2926]"
        >
          + Add Product
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-[2px] border border-border bg-surface p-5"
            >
              <div className="flex items-center justify-between text-ink-muted">
                <span className="font-mono text-[11px] uppercase tracking-[0.1em]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-ink">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 7-day sales bar chart (accessible CSS bars, zero heavy bundle) */}
      <div className="rounded-[2px] border border-border bg-surface p-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
          Revenue — Last 7 Days
        </h2>
        <div className="mt-6 grid h-44 grid-cols-7 items-end gap-3">
          {m.salesSeries.map((day) => {
            const pct = Math.max(4, Math.round((day.revenuePaise / maxRev) * 100));
            return (
              <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                  {day.revenuePaise > 0 ? formatINR(day.revenuePaise) : "₹0"}
                </span>
                <div
                  className="w-full max-w-[44px] rounded-t-[2px] bg-ink transition-all"
                  style={{ height: `${pct}%`, opacity: day.revenuePaise > 0 ? 1 : 0.14 }}
                  title={`${day.date}: ${formatINR(day.revenuePaise)} (${day.orders} orders)`}
                />
                <span className="font-mono text-[10px] text-ink-muted">
                  {day.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent orders */}
      <div className="rounded-[2px] border border-border bg-surface">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {m.recentOrders.length === 0 ? (
          <p className="p-6 text-sm text-ink-muted">No orders recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-canvas font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3">Fulfilment</th>
                  <th className="px-6 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {m.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-canvas/60">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold">
                      <Link href={`/admin/orders/${o.id}`} className="hover:text-accent">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5">{o.customerName}</td>
                    <td className="px-6 py-3.5 text-xs text-ink-muted">
                      {formatIndianDate(o.placedAt)}
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant={o.paymentStatus === "paid" ? "success" : "warning"}>
                        {o.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant="default">{o.status.replaceAll("_", " ")}</Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-xs font-medium tabular-nums">
                      {formatINR(o.totalPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
