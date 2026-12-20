import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseClientFromRequest } from "@/lib/supabase/server";
import type { AppRole } from "@/types/database";
import type { AuthenticatedUser } from "@/types/domain";
import { AppError } from "./errors";

/**
 * Fetches the verified user using Supabase Auth `getUser()` (re-validates JWT
 * against Supabase Auth server — never trusts client-mutable `getSession()`).
 */
export async function getOptionalUser(request?: Request): Promise<AuthenticatedUser | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createSupabaseClientFromRequest(request);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const [{ data: profile }, { data: rolesRows }] = await Promise.all([
      supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);

    const roles: AppRole[] =
      rolesRows && rolesRows.length > 0 ? rolesRows.map((r) => r.role) : ["customer"];

    return {
      id: user.id,
      email: user.email ?? "",
      fullName: profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? "",
      phone: profile?.phone ?? null,
      roles,
      isAdmin: roles.includes("admin"),
    };
  } catch {
    return null;
  }
}

export async function requireUser(request?: Request): Promise<AuthenticatedUser> {
  if (!isSupabaseConfigured()) {
    throw new AppError(
      503,
      "AUTH_NOT_CONFIGURED",
      "Authentication service is not configured yet. Add Supabase credentials in .env.local."
    );
  }
  const user = await getOptionalUser(request);
  if (!user) {
    throw new AppError(401, "UNAUTHORIZED", "Please sign in to continue.");
  }
  return user;
}

export async function requireAdmin(request?: Request): Promise<AuthenticatedUser> {
  const user = await requireUser(request);
  if (!user.isAdmin) {
    throw new AppError(403, "FORBIDDEN", "Administrator access is required.");
  }
  return user;
}
