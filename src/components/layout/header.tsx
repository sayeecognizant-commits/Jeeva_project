"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X, ArrowRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CorefLogo } from "@/components/ui/logo";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils/cn";

export function Header({
  userName,
  isAdmin = false,
}: {
  userName?: string | null;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const { cart, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu Trigger + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center text-ink hover:bg-surface-subtle lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" aria-label="COREF Home" className="shrink-0">
            <CorefLogo />
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex lg:items-center lg:gap-7">
          {SITE_CONFIG.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Utilities */}
        <div className="flex items-center gap-1 sm:gap-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center rounded-[2px] border border-accent/30 bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-accent hover:bg-accent hover:text-white transition-colors"
            >
              Admin
            </Link>
          )}
          <button
            type="button"
            aria-label="Search products"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
          <Link
            href={userName ? "/account/profile" : "/login"}
            aria-label={userName ? "Customer account" : "Sign in"}
            className="inline-flex h-10 items-center gap-2 px-2 text-ink hover:bg-surface-subtle transition-colors"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span className="hidden xl:inline text-xs font-medium text-ink-secondary">
              {userName ? userName.split(" ")[0] : "Sign in"}
            </span>
          </Link>
          <button
            type="button"
            aria-label={`Open cart (${cart.itemCount} items)`}
            onClick={openDrawer}
            className="relative inline-flex h-10 items-center gap-1.5 px-2.5 text-ink hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span className="font-mono text-xs font-medium tabular-nums">
              {cart.itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Inline Search Bar Overlay */}
      {searchOpen && (
        <div className="border-t border-border bg-surface">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"
          >
            <Search className="h-4 w-4 text-ink-muted shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search desk mats, GaN chargers, laptop stands..."
              className="h-10 w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:text-accent cursor-pointer shrink-0"
            >
              Search <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Close search"
              onClick={() => setSearchOpen(false)}
              className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-200",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <div
          className="absolute inset-0 bg-ink/45 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={cn(
            "absolute left-0 top-0 flex h-full w-[82%] max-w-xs flex-col border-r border-border bg-canvas shadow-2xl transition-transform duration-200",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-border px-5">
            <CorefLogo />
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-5 py-6">
            <ul className="space-y-1">
              {SITE_CONFIG.navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block border-b border-border/60 py-3.5 text-sm font-medium text-ink hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/categories"
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-border/60 py-3.5 text-sm font-medium text-ink-secondary hover:text-ink"
                >
                  All Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-border/60 py-3.5 text-sm font-medium text-ink-secondary hover:text-ink"
                >
                  Track Order
                </Link>
              </li>
              {isAdmin && (
                <li>
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3.5 text-sm font-semibold text-accent"
                  >
                    Admin Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </nav>
          <div className="border-t border-border p-5">
            <Link
              href={userName ? "/account/profile" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="flex h-11 w-full items-center justify-center rounded-[2px] bg-ink text-sm font-medium text-ink-inverse"
            >
              {userName ? "My Account" : "Sign in / Register"}
            </Link>
          </div>
        </aside>
      </div>
    </header>
  );
}
