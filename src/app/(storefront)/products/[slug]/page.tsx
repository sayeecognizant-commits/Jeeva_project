import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/services/catalog.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";
import { ProductCard } from "@/components/storefront/product-card";
import { SITE_CONFIG } from "@/config/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.shortDescription,
    alternates: {
      canonical: `${SITE_CONFIG.url}/products/${product.slug}`,
    },
    openGraph: {
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.shortDescription,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const relatedRes = await getProducts({
    category: product.categorySlug ?? undefined,
    limit: 5,
  });
  const related = relatedRes.items.filter((p) => p.id !== product.id).slice(0, 4);

  // Clean Product JSON-LD without fabricating unverified price/stock claims
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription || product.description,
    image: product.images.map((i) => i.url),
    brand: { "@type": "Brand", name: SITE_CONFIG.name },
    category: product.categoryName ?? undefined,
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Collections", href: "/categories" },
          ...(product.categoryName && product.categorySlug
            ? [{ label: product.categoryName, href: `/categories/${product.categorySlug}` }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="mt-8">
        <ProductDetailClient product={product} />
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-border pt-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            Curated Pairings
          </p>
          <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-ink">
            Related Pieces
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
