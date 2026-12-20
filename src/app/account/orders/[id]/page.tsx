import { notFound } from "next/navigation";
import { getOptionalUser } from "@/lib/security/auth-guard";
import { getCustomerOrderById } from "@/services/order.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils/currency";
import { formatIndianDateTime } from "@/lib/utils/slug";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getOptionalUser();
  if (!user) notFound();
  const { id } = await params;
  const order = await getCustomerOrderById(user.id, id);
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Orders", href: "/account/orders" },
          { label: order.orderNumber },
        ]}
      />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-mono text-2xl font-semibold text-ink">{order.orderNumber}</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Placed {formatIndianDateTime(order.placedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
            Payment: {order.paymentStatus}
          </Badge>
          <Badge variant="default">{order.status.replaceAll("_", " ")}</Badge>
        </div>
      </div>

      <div className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">Items</h2>
        <ul className="divide-y divide-border text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-ink">{item.productName}</p>
                <p className="text-xs text-ink-muted">
                  {item.variantTitle} · SKU {item.sku} × {item.quantity}
                </p>
              </div>
              <span className="font-mono tabular-nums text-ink">
                {formatINR(item.lineTotalPaise)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-border pt-4 text-sm">
          <div className="flex justify-between text-ink-secondary">
            <dt>Subtotal</dt>
            <dd className="font-mono tabular-nums">{formatINR(order.subtotalPaise)}</dd>
          </div>
          {order.discountPaise > 0 && (
            <div className="flex justify-between text-success">
              <dt>Discount ({order.couponCode})</dt>
              <dd className="font-mono tabular-nums">−{formatINR(order.discountPaise)}</dd>
            </div>
          )}
          <div className="flex justify-between text-ink-secondary">
            <dt>Shipping</dt>
            <dd className="font-mono tabular-nums">
              {order.shippingPaise === 0 ? "Free" : formatINR(order.shippingPaise)}
            </dd>
          </div>
          <div className="flex justify-between text-xs text-ink-muted">
            <dt>Included GST</dt>
            <dd className="font-mono tabular-nums">{formatINR(order.taxPaise)}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-3 font-semibold text-ink">
            <dt>Total</dt>
            <dd className="font-mono tabular-nums">{formatINR(order.totalPaise)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-[2px] border border-border bg-surface p-5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Shipping Address
          </h2>
          <p className="mt-2 font-medium text-ink">{order.shippingAddress.recipientName}</p>
          <p className="text-ink-secondary">
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
          </p>
          <p className="text-ink-secondary">
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="mt-1 font-mono text-xs text-ink-muted">{order.shippingAddress.phone}</p>
        </div>

        <div className="rounded-[2px] border border-border bg-surface p-5 text-sm">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Shipment Tracking
          </h2>
          {order.shipments.length === 0 ? (
            <p className="mt-2 text-ink-secondary">Not dispatched yet.</p>
          ) : (
            <div className="mt-2 space-y-2">
              {order.shipments.map((s) => (
                <div key={s.id}>
                  <p className="font-medium text-ink">{s.carrier}</p>
                  <p className="font-mono text-xs text-ink-secondary">{s.trackingNumber}</p>
                  {s.trackingUrl && (
                    <a
                      href={s.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs text-accent underline"
                    >
                      Open carrier tracking
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
