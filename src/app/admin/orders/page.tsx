import Link from "next/link";
import { listAdminOrders } from "@/services/order.service";
import { formatINR } from "@/lib/utils/currency";
import { formatIndianDate } from "@/lib/utils/slug";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const orders = await listAdminOrders({ status: sp.status, q: sp.q });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Orders</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Review payments, update fulfilment status, and attach courier tracking.
          </p>
        </div>
        <form className="flex flex-wrap gap-2" method="GET">
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Order #, name, or email"
            className="h-10 rounded-[2px] border border-border-strong bg-surface px-3 text-xs text-ink"
          />
          <select
            name="status"
            defaultValue={sp.status ?? "all"}
            className="h-10 rounded-[2px] border border-border-strong bg-surface px-3 text-xs text-ink"
          >
            <option value="all">All statuses</option>
            <option value="pending_payment">Pending Payment</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
          <button
            type="submit"
            className="h-10 rounded-[2px] bg-ink px-4 text-xs font-medium text-ink-inverse cursor-pointer"
          >
            Filter
          </button>
        </form>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="Orders placed via checkout will appear here automatically."
        />
      ) : (
        <div className="overflow-x-auto rounded-[2px] border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-canvas/60">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                    <Link href={`/admin/orders/${order.id}`} className="text-ink hover:text-accent">
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-ink">{order.customerName}</p>
                    <p className="text-xs text-ink-muted">{order.customerEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-muted">
                    {formatIndianDate(order.placedAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                      {order.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="default">{order.status.replaceAll("_", " ")}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums">
                    {formatINR(order.totalPaise)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
