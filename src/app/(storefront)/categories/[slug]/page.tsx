import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SHOWROOM_CATEGORIES } from "@/config/site";
import { getCategoryBySlug, getProducts } from "@/services/catalog.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductCard } from "@/components/storefront/product-card";
import { EmptyState } from "@/components/ui/states";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const staticCat = SHOWROOM_CATEGORIES.find((c) => c.slug === slug);
  if (staticCat) {
    return {
      title: `${staticCat.name} — Imported Luxury Collection`,
      description: staticCat.description,
    };
  }
  const dbCat = await getCategoryBySlug(slug);
  if (!dbCat) return { title: "Collection" };
  return {
    title: dbCat.seoTitle || dbCat.name,
    description: dbCat.seoDescription || dbCat.description,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const staticCat = SHOWROOM_CATEGORIES.find((c) => c.slug === slug);
  const dbCat = await getCategoryBySlug(slug);

  if (!staticCat && !dbCat) notFound();

  const title = staticCat?.name ?? dbCat?.name ?? "Collection";
  const description = staticCat?.description ?? dbCat?.description ?? "";
  const productsRes = dbCat ? await getProducts({ category: slug, limit: 24 }) : { items: [] };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Collections", href: "/categories" },
          { label: title },
        ]}
      />

      <div className="mt-6 flex flex-col justify-between gap-6 border-b border-border pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            Imported Collection
          </p>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">{description}</p>
        </div>
        <Link
          href={`/contact?type=quote&category=${encodeURIComponent(title)}`}
          className="inline-flex h-11 shrink-0 items-center gap-2 bg-ink px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent transition-colors"
        >
          Request Category Quote <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Subcategory chips */}
      {staticCat && (
        <div className="mt-6 flex flex-wrap gap-2">
          {staticCat.subcategories.map((sub) => (
            <Link
              key={sub}
              href={`/contact?type=quote&category=${encodeURIComponent(title)}&product=${encodeURIComponent(sub)}`}
              className="border border-border-strong bg-surface px-3.5 py-1.5 text-xs text-ink-secondary hover:border-ink hover:text-ink transition-colors"
            >
              {sub}
            </Link>
          ))}
        </div>
      )}

      {productsRes.items.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {productsRes.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title={`Enquire directly for ${title}`}
            description="Our live digital catalogue for this category is being curated. Share your design references or requirements and our team will send tailored factory options."
            actionLabel="Request a Quote"
            actionHref={`/contact?type=quote&category=${encodeURIComponent(title)}`}
          />
        </div>
      )}
    </div>
  );
}
