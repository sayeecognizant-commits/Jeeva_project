"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PackageCheck, Truck, Clock, Search } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils/currency";
import { formatIndianDate } from "@/lib/utils/slug";
import type { OrderView } from "@/types/domain";

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = React.useState(searchParams.get("order") ?? "");
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [order, setOrder] = React.useState<OrderView | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const qs = new URLSearchParams({
        orderNumber: orderNumber.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
      });
      const res = await fetch(`/api/v1/orders/track?${qs.toString()}`);
      const json = (await res.json()) as {
        ok: boolean;
        data?: OrderView;
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error?.message ?? "No matching order found.");
        return;
      }
      setOrder(json.data);
    } catch {
      setError("Could not look up your order right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Track Order" }]} />
      <div className="mt-6 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Track Your Order</h1>
        <p className="text-sm text-ink-secondary">
          Enter your COREF order number and the email used at checkout to see live fulfilment status.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-8 grid grid-cols-1 gap-4 rounded-[2px] border border-border bg-surface p-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <Input
            label="Order Number"
            required
            placeholder="COREF-2026-001001"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
        </div>
        <div className="sm:col-span-5">
          <Input
            label="Email Address"
            type="email"
            required
            placeholder="you@example.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
            <Search className="h-4 w-4 sm:hidden" />
            Track
          </Button>
        </div>
      </form>

      {error && (
        <div className="mt-6 rounded-[2px] border border-danger/30 bg-danger-soft/60 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 space-y-6 rounded-[2px] border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
            <div>
              <p className="font-mono text-xs text-ink-muted">Order Number</p>
              <h2 className="mt-1 font-mono text-lg font-semibold text-ink">
                {order.orderNumber}
              </h2>
              <p className="mt-1 text-xs text-ink-secondary">
                Placed on {formatIndianDate(order.placedAt)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"}>
                Payment: {order.paymentStatus.replaceAll("_", " ")}
              </Badge>
              <Badge variant="default">
                Status: {order.status.replaceAll("_", " ")}
              </Badge>
            </div>
          </div>

          {order.shipments.length > 0 ? (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink-secondary">
                <Truck className="h-4 w-4 text-accent" /> Shipment Updates
              </h3>
              {order.shipments.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-border bg-canvas p-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-ink">
                      {s.carrier || "Courier"} ·{" "}
                      <span className="font-mono text-xs">{s.trackingNumber}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary capitalize">
                      {s.status.replaceAll("_", " ")}
                    </p>
                  </div>
                  {s.trackingUrl && (
                    <a
                      href={s.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs uppercase tracking-[0.08em] text-accent underline underline-offset-4"
                    >
                      Courier Tracking
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-[2px] border border-border bg-canvas p-4 text-sm text-ink-secondary">
              {order.status === "delivered" ? (
                <PackageCheck className="h-4 w-4 text-success" />
              ) : (
                <Clock className="h-4 w-4 text-accent" />
              )}
              <span>
                Tracking details will appear here as soon as your order is handed to our courier
                partner.
              </span>
            </div>
          )}

          <div className="border-t border-border pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-secondary">
              Items
            </h3>
            <ul className="mt-3 divide-y divide-border text-sm">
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
            <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold">
              <span>Order Total</span>
              <span className="font-mono tabular-nums">{formatINR(order.totalPaise)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-16 text-sm text-ink-muted">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
