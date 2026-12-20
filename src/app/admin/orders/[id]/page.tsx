import { notFound } from "next/navigation";
import { getAdminOrderById } from "@/services/order.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils/currency";
import { formatIndianDateTime } from "@/lib/utils/slug";
import { OrderUpdateClient } from "./order-update-client";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getAdminOrderById(id);
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Admin", href: "/admin" },
          { label: "Orders", href: "/admin/orders" },
          { label: order.orderNumber },
        ]}
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-mono text-2xl font-semibold text-ink">{order.orderNumber}</h1>
          <p className="mt-1 text-xs text-ink-muted">
            {order.customerName} ({order.customerEmail}) · {formatIndianDateTime(order.placedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
            Payment: {order.paymentStatus}
          </Badge>
          <Badge variant="default">{order.status.replaceAll("_", " ")}</Badge>
        </div>
      </div>

      <OrderUpdateClient
        orderId={order.id}
        currentStatus={order.status}
        currentNotes={order.adminNotes ?? ""}
      />

      <div className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Order Items
        </h2>
        <ul className="divide-y divide-border text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between py-2.5">
              <span>
                {item.productName}{" "}
                <span className="text-xs text-ink-muted">
                  ({item.variantTitle}) × {item.quantity}
                </span>
              </span>
              <span className="font-mono tabular-nums">{formatINR(item.lineTotalPaise)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-border pt-3 text-sm font-semibold">
          <span>Total</span>
          <span className="font-mono tabular-nums">{formatINR(order.totalPaise)}</span>
        </div>
      </div>
    </div>
  );
}
