import Link from "next/link";
import { redirect } from "next/navigation";
import { User, Package, LogOut } from "lucide-react";
import { getOptionalUser } from "@/lib/security/auth-guard";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { isSupabaseConfigured } from "@/config/env";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getOptionalUser();
  if (isSupabaseConfigured() && !user) {
    redirect("/login?next=/account/profile");
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header userName={user?.fullName || user?.email || null} isAdmin={user?.isAdmin ?? false} />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <aside className="md:col-span-3 space-y-1">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Account
            </p>
            <Link
              href="/account/profile"
              className="flex items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle transition-colors"
            >
              <User className="h-4 w-4 text-ink-muted" />
              Profile &amp; Addresses
            </Link>
            <Link
              href="/account/orders"
              className="flex items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-sm font-medium text-ink hover:bg-surface-subtle transition-colors"
            >
              <Package className="h-4 w-4 text-ink-muted" />
              My Orders
            </Link>
            <form action="/api/v1/auth/logout" method="POST" className="pt-2">
              <button
                type="submit"
                className="flex w-full items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-danger-soft hover:text-danger transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </form>
          </aside>
          <section className="md:col-span-9">{children}</section>
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
