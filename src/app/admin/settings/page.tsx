import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured, isRazorpayConfigured, isResendConfigured } from "@/config/env";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  let settings: Array<{ key: string; value: unknown; description: string; is_public: boolean }> = [];
  if (isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createSupabaseAdminClient();
    const { data } = await admin.from("site_settings").select("key, value, description, is_public").order("key");
    settings = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Store Settings</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Non-secret configuration values and integration health status. API secrets are strictly managed via environment variables.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[2px] border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">Supabase</p>
          <Badge variant={isSupabaseConfigured() ? "success" : "warning"} className="mt-2">
            {isSupabaseConfigured() ? "Configured" : "Pending env vars"}
          </Badge>
        </div>
        <div className="rounded-[2px] border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">Razorpay</p>
          <Badge variant={isRazorpayConfigured() ? "success" : "warning"} className="mt-2">
            {isRazorpayConfigured()
              ? process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_")
                ? "Live Mode"
                : "Test Mode"
              : "Pending env vars"}
          </Badge>
        </div>
        <div className="rounded-[2px] border border-border bg-surface p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">Resend Email</p>
          <Badge variant={isResendConfigured() ? "success" : "warning"} className="mt-2">
            {isResendConfigured() ? "Configured" : "Pending env vars"}
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {settings.map((s) => (
          <div key={s.key} className="rounded-[2px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                {s.key}
              </h2>
              <Badge variant="outline">{s.is_public ? "Public" : "Internal"}</Badge>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{s.description}</p>
            <pre className="mt-3 overflow-x-auto rounded-[2px] border border-border bg-canvas p-3 font-mono text-xs text-ink-secondary">
              {JSON.stringify(s.value, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
