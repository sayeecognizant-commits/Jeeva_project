"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { OrderStatus } from "@/types/database";

export function OrderUpdateClient({
  orderId,
  currentStatus,
  currentNotes,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  currentNotes: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = React.useState<OrderStatus>(currentStatus);
  const [adminNotes, setAdminNotes] = React.useState(currentNotes);
  const [carrier, setCarrier] = React.useState("");
  const [trackingNumber, setTrackingNumber] = React.useState("");
  const [trackingUrl, setTrackingUrl] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          adminNotes: adminNotes || null,
          ...(carrier && trackingNumber
            ? {
                shipment: {
                  carrier,
                  trackingNumber,
                  trackingUrl: trackingUrl || null,
                  status: status === "delivered" ? "delivered" : "shipped",
                },
              }
            : {}),
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        toast({ title: "Update failed", description: json.error?.message, variant: "error" });
        return;
      }
      toast({ title: "Order updated & customer notified", variant: "success" });
      router.refresh();
    } catch {
      toast({ title: "Network error", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSave} className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
        Update Fulfilment &amp; Tracking
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Order Status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
          <option value="pending_payment">Pending Payment</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </Select>
        <Input label="Courier Carrier" value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="Bluedart / Delhivery" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Tracking Number" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="AWB123456789" />
        <Input label="Tracking URL (Optional)" type="url" value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} placeholder="https://..." />
      </div>
      <Textarea label="Internal Admin Notes" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
      <Button type="submit" variant="primary" isLoading={saving}>
        Save Order Update
      </Button>
    </form>
  );
}
