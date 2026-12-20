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
  title: "Shop All Products",
  description: "Explore the complete COREF catalogue of desk systems, GaN chargers, sleeves, and workspace lighting.",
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
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />

      <div className="mt-5 mb-8 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {q.collection ? `${q.collection} Series` : "All Products"}
        </h1>
        <p className="max-w-2xl text-sm text-ink-secondary">
          Precision-built workspace essentials designed for calm, focused work across India.
          Every price is listed in INR inclusive of GST.
        </p>
      </div>

      <Suspense fallback={<div className="h-16 border-y border-border" />}>
        <CatalogFilters categories={categoriesRes.items} totalCount={meta.total} />
      </Suspense>

      {products.length > 0 ? (
        <>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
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
            title={
              productsRes.configured
                ? "No matching products found"
                : "Connect Supabase to load catalogue"
            }
            description={
              productsRes.configured
                ? "Try clearing your active filters or searching for a different keyword."
                : "Add your Supabase keys in .env.local and run the migrations plus seed.sql to populate products dynamically."
            }
            actionLabel="Reset Filters"
            actionHref="/shop"
          />
        </div>
      )}
    </div>
  );
}
