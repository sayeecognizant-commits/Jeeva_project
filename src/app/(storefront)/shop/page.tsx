import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCategories, getProducts } from "@/services/catalog.service";
import { ProductCard } from "@/components/storefront/product-card";
import { CatalogFilters } from "@/components/storefront/catalog-filters";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";
import { productQuerySchema } from "@/validations/catalog";

export const metadata: Metadata = {
  title: "Collections Catalogue — Luxury Furniture, Lighting & Architectural Products",
  description:
    "Browse COREF's curated architectural products, chandeliers, designer stools & chairs, marble tables, luxury sofas, modular kitchens, and home décor directly imported from China.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const parsed = productQuerySchema.safeParse({
    page: raw.page,
    limit: raw.limit ?? 12,
    category: typeof raw.category === "string" ? raw.category : undefined,
    q: typeof raw.q === "string" ? raw.q : undefined,
    collection: typeof raw.collection === "string" ? raw.collection : undefined,
    minPrice: raw.minPrice,
    maxPrice: raw.maxPrice,
    inStock: raw.inStock,
    sort: raw.sort,
  });

  const q = parsed.success ? parsed.data : { page: 1, limit: 12, sort: "featured" as const };

  const [categoriesRes, productsRes] = await Promise.all([
    getCategories(),
    getProducts({
      page: q.page,
      limit: q.limit,
      category: q.category,
      q: q.q,
      collection: q.collection,
      minPrice: q.minPrice,
      maxPrice: q.maxPrice,
      inStock: q.inStock === "true",
      sort: q.sort,
    }),
  ]);

  const { items: products, meta } = productsRes;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />

      <div className="mt-6 mb-8 max-w-3xl space-y-2.5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
          Direct Import Catalogue
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {q.collection ? `${q.collection} Collection` : "All Collections"}
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary">
          Explore curated architectural products, chandeliers, furniture, modular kitchens, and
          home décor sourced directly from leading manufacturers in China. Request a quotation
          for pricing, finishes, and bulk project quantities.
        </p>
      </div>

      <Suspense fallback={<div className="h-16 border-y border-border" />}>
        <CatalogFilters categories={categoriesRes.items} totalCount={meta.total} />
      </Suspense>

      {products.length > 0 ? (
        <>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3 border-t border-border pt-8">
              {meta.page > 1 && (
                <Link
                  href={`/shop?${new URLSearchParams({
                    ...(q.category ? { category: q.category } : {}),
                    ...(q.sort ? { sort: q.sort } : {}),
                    page: String(meta.page - 1),
                  }).toString()}`}
                >
                  <Button variant="outline" size="sm">
                    Previous
                  </Button>
                </Link>
              )}
              <span className="font-mono text-xs text-ink-secondary">
                Page {meta.page} of {meta.totalPages}
              </span>
              {meta.hasMore && (
                <Link
                  href={`/shop?${new URLSearchParams({
                    ...(q.category ? { category: q.category } : {}),
                    ...(q.sort ? { sort: q.sort } : {}),
                    page: String(meta.page + 1),
                  }).toString()}`}
                >
                  <Button variant="outline" size="sm">
                    Next
                  </Button>
                </Link>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="mt-10">
          <EmptyState
            title="No matching catalogue pieces found"
            description="Try clearing filters or send us your design references for direct factory sourcing from China."
            actionLabel="Request a Quote"
            actionHref="/contact?type=quote"
          />
        </div>
      )}
    </div>
  );
}
