import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/config/env";
import { formatIndianDate } from "@/lib/utils/slug";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <EmptyState title="Supabase not configured" description="Connect Supabase to view customer records." />;
  }

  const admin = createSupabaseAdminClient();
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    admin.from("profiles").select("id, full_name, email, phone, created_at").order("created_at", { ascending: false }).limit(100),
    admin.from("orders").select("user_id, total_paise, payment_status"),
  ]);

  const stats = new Map<string, { count: number; spentPaise: number }>();
  for (const o of orders ?? []) {
    if (!o.user_id) continue;
    const prev = stats.get(o.user_id) ?? { count: 0, spentPaise: 0 };
    prev.count += 1;
    if (o.payment_status === "paid") prev.spentPaise += o.total_paise;
    stats.set(o.user_id, prev);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Customers</h1>
        <p className="mt-1 text-sm text-ink-secondary">Registered accounts and lifetime purchase totals.</p>
      </div>
      {!profiles || profiles.length === 0 ? (
        <EmptyState title="No customers yet" description="Registered customer profiles will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-[2px] border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Orders</th>
                <th className="px-5 py-3 text-right">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {profiles.map((p) => {
                const s = stats.get(p.id) ?? { count: 0, spentPaise: 0 };
                return (
                  <tr key={p.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{p.full_name || "—"}</p>
                      <p className="text-xs text-ink-muted">{p.email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-ink-secondary">{p.phone ?? "—"}</td>
                    <td className="px-5 py-3.5 text-xs text-ink-muted">{formatIndianDate(p.created_at)}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums">{s.count}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-medium tabular-nums">
                      ₹{(s.spentPaise / 100).toLocaleString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
