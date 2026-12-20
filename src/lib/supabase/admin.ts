import "server-only";
import { createClient } from "@supabase/supabase-js";
import { AppError } from "@/lib/security/errors";
import type { Database } from "@/types/database";

/**
 * Privileged Supabase client using the Service Role key.
 * STRICT RULE: Use ONLY in server-only modules (webhooks, atomic inventory RPCs,
 * audit logs, guest cart operations, or admin backend jobs after explicit requireAdmin()).
 * NEVER import this file into any client component or leak the key to the browser.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new AppError(
      503,
      "DB_NOT_CONFIGURED",
      "Server database key (SUPABASE_SERVICE_ROLE_KEY) is not configured in this environment."
    );
  }

  return createClient<Database>(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
