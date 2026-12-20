"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { CategorySummary } from "@/types/domain";
import { cn } from "@/lib/utils/cn";

export function CatalogFilters({
  categories,
  totalCount,
  hideCategoryFilter = false,
}: {
  categories: CategorySummary[];
  totalCount: number;
  hideCategoryFilter?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") ?? "";
  const currentSort = searchParams.get("sort") ?? "featured";
  const currentMin = searchParams.get("minPrice") ?? "";
  const currentMax = searchParams.get("maxPrice") ?? "";
  const currentInStock = searchParams.get("inStock") === "true";

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("page", "1");
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const hasFilters = Boolean(currentCategory || currentMin || currentMax || currentInStock);

  return (
    <div className="space-y-4 border-y border-border py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
          </span>

          {!hideCategoryFilter && (
            <select
              aria-label="Filter by category"
              value={currentCategory}
              onChange={(e) => updateParams({ category: e.target.value || null })}
              className="h-9 rounded-[2px] border border-border-strong bg-surface px-3 text-xs font-medium text-ink"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Price range"
            value={currentMin || currentMax ? `${currentMin}-${currentMax}` : ""}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) {
                updateParams({ minPrice: null, maxPrice: null });
                return;
              }
              const [min, max] = val.split("-");
              updateParams({ minPrice: min || null, maxPrice: max || null });
            }}
            className="h-9 rounded-[2px] border border-border-strong bg-surface px-3 text-xs font-medium text-ink"
          >
            <option value="">Any Price</option>
            <option value="0-2000">Under ₹2,000</option>
            <option value="2000-4000">₹2,000 – ₹4,000</option>
            <option value="4000-7000">₹4,000 – ₹7,000</option>
            <option value="7000-">Above ₹7,000</option>
          </select>

          <button
            type="button"
            onClick={() => updateParams({ inStock: currentInStock ? null : "true" })}
            className={cn(
              "h-9 rounded-[2px] border px-3 text-xs font-medium transition-colors cursor-pointer",
              currentInStock
                ? "border-ink bg-ink text-ink-inverse"
                : "border-border-strong bg-surface text-ink hover:border-ink"
            )}
          >
            In stock only
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={() =>
                updateParams({
                  category: null,
                  minPrice: null,
                  maxPrice: null,
                  inStock: null,
                })
              }
              className="inline-flex h-9 items-center gap-1 px-2 text-xs text-ink-muted hover:text-danger cursor-pointer"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {totalCount} {totalCount === 1 ? "object" : "objects"}
          </span>
          <select
            aria-label="Sort products"
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-9 rounded-[2px] border border-border-strong bg-surface px-3 text-xs font-medium text-ink"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>
    </div>
  );
}
