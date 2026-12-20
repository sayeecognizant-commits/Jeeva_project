"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  Settings,
  ArrowLeft,
  ShieldCheck,
  History,
} from "lucide-react";
import { CorefLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils/cn";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Discounts", href: "/admin/coupons", icon: Tag },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: History },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ adminEmail }: { adminEmail: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-border bg-surface-inverse text-ink-inverse lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center justify-between border-b border-ink-inverse/10 px-5">
        <Link href="/admin" className="flex items-center gap-2">
          <CorefLogo inverted showMark={false} />
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B484]">
            Admin
          </span>
        </Link>
        <ShieldCheck className="h-4 w-4 text-[#D6B484]" aria-label="Protected Admin Area" />
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:gap-1 lg:overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 whitespace-nowrap rounded-[2px] px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-ink-inverse/12 text-ink-inverse"
                  : "text-ink-inverse/65 hover:bg-ink-inverse/6 hover:text-ink-inverse"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-ink-inverse/10 p-4 lg:block space-y-3">
        <p className="truncate font-mono text-[11px] text-ink-inverse/50">{adminEmail}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-ink-inverse/75 hover:text-ink-inverse"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> View Storefront
        </Link>
      </div>
    </aside>
  );
}
