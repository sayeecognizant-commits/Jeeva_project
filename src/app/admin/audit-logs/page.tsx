import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/config/env";
import { formatIndianDateTime } from "@/lib/utils/slug";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return <EmptyState title="Supabase not configured" description="Connect Supabase to inspect audit logs." />;
  }

  const admin = createSupabaseAdminClient();
  const { data: logs } = await admin
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Audit Logs</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Immutable security ledger recording critical administrative actions.
        </p>
      </div>
      {!logs || logs.length === 0 ? (
        <EmptyState title="No audit events yet" description="Admin product, order, coupon, and settings updates will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-[2px] border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <tr>
                <th className="px-5 py-3">Timestamp (IST)</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Entity</th>
                <th className="px-5 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-3 font-mono text-xs text-ink-muted">
                    {formatIndianDateTime(log.created_at)}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs font-medium text-ink">
                    {log.action}
                  </td>
                  <td className="px-5 py-3 text-xs text-ink-secondary">
                    {log.entity_type} {log.entity_id ? `(${log.entity_id.slice(0, 8)}…)` : ""}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-muted">
                    {log.ip_address ?? "—"}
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
