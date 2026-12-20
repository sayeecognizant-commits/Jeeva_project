"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function CreateCouponForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [code, setCode] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [discountType, setDiscountType] = React.useState<"percentage" | "fixed_amount">("percentage");
  const [discountValue, setDiscountValue] = React.useState("10");
  const [minOrderRupees, setMinOrderRupees] = React.useState("1999");
  const [maxDiscountRupees, setMaxDiscountRupees] = React.useState("750");
  const [saving, setSaving] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          description,
          discountType,
          discountValue: Number(discountValue),
          minOrderRupees: Number(minOrderRupees || 0),
          maxDiscountRupees: maxDiscountRupees ? Number(maxDiscountRupees) : null,
          isActive: true,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        toast({ title: "Could not create coupon", description: json.error?.message, variant: "error" });
        return;
      }
      setCode("");
      setDescription("");
      toast({ title: "Coupon created", variant: "success" });
      router.refresh();
    } catch {
      toast({ title: "Network error", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
        Create New Coupon
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input label="Code" required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="WELCOME15" />
        <Select label="Discount Type" value={discountType} onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed_amount")}>
          <option value="percentage">Percentage (%)</option>
          <option value="fixed_amount">Fixed Amount (₹)</option>
        </Select>
        <Input
          label={discountType === "percentage" ? "Percentage (e.g. 10)" : "Amount (₹)"}
          type="number"
          required
          min="1"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Launch offer" />
        <Input label="Min Order (₹)" type="number" min="0" value={minOrderRupees} onChange={(e) => setMinOrderRupees(e.target.value)} />
        <Input label="Max Discount Cap (₹, Optional)" type="number" min="0" value={maxDiscountRupees} onChange={(e) => setMaxDiscountRupees(e.target.value)} />
      </div>
      <Button type="submit" variant="primary" isLoading={saving}>
        Create Coupon
      </Button>
    </form>
  );
}
