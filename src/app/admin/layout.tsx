import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/security/auth-guard";
import { isSupabaseConfigured } from "@/config/env";
import { AdminSidebar } from "@/components/admin/admin-shell";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-canvas p-8 flex items-center justify-center">
        <div className="max-w-lg w-full">
          <EmptyState
            title="Admin authentication requires Supabase"
            description="Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env.local, run the database migrations, and assign the 'admin' role to your user in public.user_roles."
            actionLabel="Return to Storefront"
            actionHref="/"
          />
        </div>
      </div>
    );
  }

  // Hard server-side RBAC enforcement (independent of middleware/frontend links)
  const user = await getOptionalUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (!user.isAdmin) {
    redirect("/?error=admin_required");
  }

  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar adminEmail={user.email} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-6 lg:px-10">
          {children}
        </div>
      </main>
    </div>
  );
}
