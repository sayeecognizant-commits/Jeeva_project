import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCategories, getCategoryBySlug, getProducts } from "@/services/catalog.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CatalogFilters } from "@/components/storefront/catalog-filters";
import { ProductCard } from "@/components/storefront/product-card";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Category" };
  return {
    title: cat.seoTitle || cat.name,
    description: cat.seoDescription || cat.description,
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [categoriesRes, productsRes] = await Promise.all([
    getCategories(),
    getProducts({
      category: slug,
      page: Number(sp.page ?? 1) || 1,
      minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
      maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
      inStock: sp.inStock === "true",
      sort: typeof sp.sort === "string"
        ? (sp.sort as "featured" | "newest" | "price_asc" | "price_desc" | "name_asc")
        : "featured",
    }),
  ]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name },
        ]}
      />
      <div className="mt-5 mb-8 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{category.name}</h1>
        <p className="max-w-2xl text-sm text-ink-secondary">{category.description}</p>
      </div>

      <Suspense fallback={<div className="h-16 border-y border-border" />}>
        <CatalogFilters
          categories={categoriesRes.items}
          totalCount={productsRes.meta.total}
          hideCategoryFilter
        />
      </Suspense>

      {productsRes.items.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {productsRes.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title="No products in this category yet"
            description="Check back soon or browse our full collection."
            actionLabel="View All Products"
            actionHref="/shop"
          />
        </div>
      )}
    </div>
  );
}
