import Link from "next/link";
import { getOptionalUser } from "@/lib/security/auth-guard";
import { getCustomerOrders } from "@/services/order.service";
import { formatINR } from "@/lib/utils/currency";
import { formatIndianDate } from "@/lib/utils/slug";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  const user = await getOptionalUser();
  if (!user) {
    return (
      <EmptyState
        title="Sign in to view orders"
        description="Your order history and tracking numbers live here."
        actionLabel="Sign in"
        actionHref="/login"
      />
    );
  }

  const orders = await getCustomerOrders(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">My Orders</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Track shipments and review GST-inclusive receipts for past purchases.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="When you place an order with COREF, it will appear here."
          actionLabel="Explore Shop"
          actionHref="/shop"
        />
      ) : (
        <div className="divide-y divide-border rounded-[2px] border border-border bg-surface">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-canvas transition-colors"
            >
              <div>
                <p className="font-mono text-sm font-semibold text-ink">{order.orderNumber}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {formatIndianDate(order.placedAt)} · {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                  {order.paymentStatus}
                </Badge>
                <Badge variant="default">{order.status.replaceAll("_", " ")}</Badge>
                <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                  {formatINR(order.totalPaise)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
