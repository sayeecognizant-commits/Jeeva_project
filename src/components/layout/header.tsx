"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Search,
  User,
  X,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { SITE_CONFIG, SHOWROOM_CATEGORIES, buildWhatsAppUrl } from "@/config/site";
import { CorefLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils/cn";

export function Header({
  userName,
  isAdmin = false,
}: {
  userName?: string | null;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = React.useState(true);
  const [collectionsOpen, setCollectionsOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCollectionsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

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
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Mobile trigger + Logo */}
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
          <Link
            href="/"
            className="text-[13px] font-medium tracking-[0.02em] text-ink-secondary hover:text-ink transition-colors"
          >
            Home
          </Link>
          <Link
            href="/about"
            className="text-[13px] font-medium tracking-[0.02em] text-ink-secondary hover:text-ink transition-colors"
          >
            About Us
          </Link>

          {/* Collections Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setCollectionsOpen(true)}
            onMouseLeave={() => setCollectionsOpen(false)}
          >
            <button
              type="button"
              aria-expanded={collectionsOpen}
              onClick={() => setCollectionsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 py-2 text-[13px] font-medium tracking-[0.02em] text-ink-secondary hover:text-ink transition-colors cursor-pointer"
            >
              Collections
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  collectionsOpen && "rotate-180"
                )}
              />
            </button>

            <div
              className={cn(
                "absolute left-1/2 top-full z-50 w-[340px] -translate-x-1/2 pt-2 transition-all duration-150",
                collectionsOpen
                  ? "opacity-100 pointer-events-auto translate-y-0"
                  : "opacity-0 pointer-events-none -translate-y-1"
              )}
            >
              <div className="border border-border bg-surface p-2 shadow-xl">
                <Link
                  href="/shop"
                  onClick={() => setCollectionsOpen(false)}
                  className="flex items-center justify-between border-b border-border px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:bg-canvas transition-colors"
                >
                  All Collections
                  <ArrowRight className="h-3.5 w-3.5 text-accent" />
                </Link>
                <ul className="py-1">
                  {SHOWROOM_CATEGORIES.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/categories/${cat.slug}`}
                        onClick={() => setCollectionsOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-[13px] text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
                      >
                        <span>{cat.shortName}</span>
                        <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <Link
            href="/projects"
            className="text-[13px] font-medium tracking-[0.02em] text-ink-secondary hover:text-ink transition-colors"
          >
            Projects
          </Link>
          <Link
            href="/china-imports"
            className="text-[13px] font-medium tracking-[0.02em] text-ink-secondary hover:text-ink transition-colors"
          >
            China Imports
          </Link>
          <Link
            href="/contact"
            className="text-[13px] font-medium tracking-[0.02em] text-ink-secondary hover:text-ink transition-colors"
          >
            Contact Us
          </Link>
        </nav>

        {/* Right: Utilities & Prominent Get a Quote CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center border border-accent/40 bg-accent-soft px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink hover:bg-accent hover:text-white transition-colors"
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
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>
          <Link
            href={userName ? "/account/profile" : "/login"}
            aria-label={userName ? "Account" : "Sign in"}
            className="inline-flex h-10 w-10 items-center justify-center text-ink hover:bg-surface-subtle transition-colors"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </Link>
          <Link
            href="/contact?type=quote"
            className="hidden sm:inline-flex h-10 items-center justify-center bg-ink px-5 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent transition-colors whitespace-nowrap"
          >
            Get a Quote
          </Link>
        </div>
      </div>

      {/* Inline Search Bar Overlay */}
      {searchOpen && (
        <div className="border-t border-border bg-surface">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-10"
          >
            <Search className="h-4 w-4 text-ink-muted shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search chandeliers, marble dining tables, modular sofas, kitchens..."
              className="h-10 w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.1em] text-ink hover:text-accent cursor-pointer shrink-0"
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
          className="absolute inset-0 bg-ink/50 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={cn(
            "absolute left-0 top-0 flex h-full w-[85%] max-w-sm flex-col border-r border-border bg-canvas shadow-2xl transition-transform duration-200",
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
          <nav className="flex-1 overflow-y-auto px-5 py-5">
            <ul className="space-y-0.5 text-sm font-medium">
              <li>
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-border/70 py-3.5 text-ink hover:text-accent"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-border/70 py-3.5 text-ink hover:text-accent"
                >
                  About Us
                </Link>
              </li>
              <li className="border-b border-border/70 py-2">
                <button
                  type="button"
                  onClick={() => setMobileCollectionsOpen((p) => !p)}
                  className="flex w-full items-center justify-between py-2 text-ink cursor-pointer"
                >
                  <span>Collections</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      mobileCollectionsOpen && "rotate-180"
                    )}
                  />
                </button>
                {mobileCollectionsOpen && (
                  <ul className="mb-2 space-y-1 pl-3 border-l border-border-strong">
                    <li>
                      <Link
                        href="/shop"
                        onClick={() => setMobileOpen(false)}
                        className="block py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-accent"
                      >
                        View All Collections
                      </Link>
                    </li>
                    {SHOWROOM_CATEGORIES.map((cat) => (
                      <li key={cat.slug}>
                        <Link
                          href={`/categories/${cat.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 text-[13px] font-normal text-ink-secondary hover:text-ink"
                        >
                          {cat.shortName}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              {SITE_CONFIG.navLinks
                .filter((l) => l.href !== "/" && l.href !== "/about")
                .map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block border-b border-border/70 py-3.5 text-ink hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              {isAdmin && (
                <li>
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3.5 text-accent font-semibold"
                  >
                    Admin Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </nav>
          <div className="border-t border-border p-5 space-y-2.5">
            <Link
              href="/contact?type=quote"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 w-full items-center justify-center bg-ink text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse"
            >
              Get a Quote
            </Link>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-full items-center justify-center gap-2 border border-border-strong bg-surface text-xs font-medium text-ink"
            >
              <MessageCircle className="h-4 w-4 text-accent" />
              WhatsApp Enquiry
            </a>
          </div>
        </aside>
      </div>
    </header>
  );
}
