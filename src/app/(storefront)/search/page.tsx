import type { Metadata } from "next";
import { Search as SearchIcon } from "lucide-react";
import { getProducts } from "@/services/catalog.service";
import { ProductCard } from "@/components/storefront/product-card";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Search Results",
};

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();
  const res = query ? await getProducts({ q: query, limit: 24 }) : { items: [], meta: { total: 0 }, configured: true };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <div className="mt-5 mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {query ? `Results for “${query}”` : "Search Catalogue"}
        </h1>
        <form action="/search" method="GET" className="mt-5 flex max-w-lg gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search chandeliers, marble tables, sofas, kitchens, or product code..."
            className="h-11 flex-1 rounded-[2px] border border-border-strong bg-surface px-4 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-ink px-5 text-sm font-medium text-ink-inverse hover:bg-[#2a2926] cursor-pointer"
          >
            <SearchIcon className="h-4 w-4" />
            Search
          </button>
        </form>
      </div>

      {query && res.items.length > 0 ? (
        <>
          <p className="mb-6 font-mono text-xs text-ink-muted">
            {res.meta.total} {res.meta.total === 1 ? "result" : "results"} found
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {res.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={<SearchIcon className="h-5 w-5" />}
          title={query ? "No products matched your search" : "Enter a keyword to search"}
          description={
            query
              ? "Try broader terms like 'chandelier', 'marble table', 'sofa', 'kitchen', or browse all collections."
              : "Search by product name, category, architectural finish, or product code."
          }
          actionLabel="Browse Collections"
          actionHref="/categories"
        />
      )}
    </div>
  );
}
