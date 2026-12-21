"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import type { CategorySummary } from "@/types/domain";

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

  return (
    <div className="border-y border-border py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter
          </span>

          {!hideCategoryFilter && (
            <select
              aria-label="Filter by collection"
              value={currentCategory}
              onChange={(e) => updateParams({ category: e.target.value || null })}
              className="h-10 border border-border-strong bg-surface px-3 text-xs font-medium text-ink"
            >
              <option value="">All Collections</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          {currentCategory && (
            <button
              type="button"
              onClick={() => updateParams({ category: null })}
              className="inline-flex h-9 items-center gap-1 px-2 text-xs text-ink-muted hover:text-danger cursor-pointer"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-ink-muted tabular-nums">
            {totalCount} {totalCount === 1 ? "piece" : "pieces"}
          </span>
          <select
            aria-label="Sort products"
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-10 border border-border-strong bg-surface px-3 text-xs font-medium text-ink"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>
    </div>
  );
}
