import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/config/env";
import { formatINR } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { CreateCouponForm } from "./coupon-form";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <EmptyState title="Supabase not configured" description="Connect Supabase to manage coupons." />;
  }

  const admin = createSupabaseAdminClient();
  const { data: coupons } = await admin
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Discounts &amp; Coupons</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Configure server-validated promotional codes and redemption limits.
        </p>
      </div>
      <CreateCouponForm />
      {coupons && coupons.length > 0 && (
        <div className="overflow-x-auto rounded-[2px] border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Value</th>
                <th className="px-5 py-3">Min Order</th>
                <th className="px-5 py-3">Usage</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs font-semibold text-ink">{c.code}</p>
                    <p className="text-xs text-ink-muted">{c.description}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">
                    {c.discount_type === "percentage"
                      ? `${c.discount_value / 100}%`
                      : formatINR(c.discount_value)}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">{formatINR(c.min_order_paise)}</td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums">
                    {c.times_used} / {c.usage_limit_total ?? "∞"}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={c.is_active ? "success" : "outline"}>
                      {c.is_active ? "Active" : "Paused"}
                    </Badge>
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
