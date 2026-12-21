"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { ProductView } from "@/types/domain";

/**
 * Enquiry-first luxury product card.
 * Intentionally omits fabricated prices — directs buyers to View Details or Enquire Now.
 */
export function ProductCard({ product }: { product: ProductView }) {
  const primaryImage = product.images[0];
  const enquiryParams = new URLSearchParams({
    type: "product",
    product: product.name,
    code: product.sku,
    ...(product.categoryName ? { category: product.categoryName } : {}),
  });

  return (
    <article className="group flex h-full flex-col bg-surface border border-border transition-colors duration-200 hover:border-border-strong">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-subtle">
        <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-serif text-lg tracking-[0.2em] text-ink-muted">
              COREF
            </div>
          )}
        </Link>
        {product.sku && (
          <span className="pointer-events-none absolute left-3 top-3 bg-surface/92 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink backdrop-blur-sm border border-border">
            {product.sku}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-1.5">
          {product.categoryName && (
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              {product.categoryName}
            </p>
          )}
          <h3 className="font-serif text-xl font-medium leading-snug text-ink">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-accent transition-colors"
            >
              {product.name}
            </Link>
          </h3>
          {product.shortDescription && (
            <p className="line-clamp-2 pt-1 text-xs leading-relaxed text-ink-secondary">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border pt-4">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex h-9 items-center justify-center border border-border-strong px-2 text-[11px] font-medium uppercase tracking-[0.08em] text-ink hover:border-ink hover:bg-canvas transition-colors"
          >
            View Details
          </Link>
          <Link
            href={`/contact?${enquiryParams.toString()}`}
            className="inline-flex h-9 items-center justify-center gap-1 bg-ink px-2 text-[11px] font-medium uppercase tracking-[0.08em] text-ink-inverse hover:bg-accent transition-colors"
          >
            Enquire Now
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}
