"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { formatINR, calculateDiscountPercent } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import type { ProductView } from "@/types/domain";

export function ProductCard({ product }: { product: ProductView }) {
  const { addItem, isMutating } = useCart();
  const primaryImage = product.images[0];
  const discountPct = calculateDiscountPercent(
    product.pricePaise,
    product.compareAtPricePaise
  );
  const firstInStockVariant = product.variants.find(
    (v) => v.quantityAvailable > 0 || v.allowBackorder
  );

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] border border-border bg-surface-subtle">
        <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-xs tracking-[0.2em] text-ink-muted">
              COREF
            </div>
          )}
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {!product.inStock && <Badge variant="danger">Sold out</Badge>}
          {product.inStock && discountPct > 0 && (
            <Badge variant="accent">−{discountPct}%</Badge>
          )}
          {product.inStock && product.isNewArrival && discountPct === 0 && (
            <Badge variant="default">New</Badge>
          )}
        </div>

        {/* Quick Add Button (single tap for default available variant) */}
        {product.inStock && firstInStockVariant && (
          <button
            type="button"
            disabled={isMutating}
            onClick={() => void addItem(firstInStockVariant.id, 1)}
            aria-label={`Quick add ${product.name} to cart`}
            className="absolute bottom-2.5 right-2.5 inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-ink/10 bg-surface/95 px-3 text-xs font-medium text-ink shadow-sm backdrop-blur-sm opacity-100 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-150 hover:bg-ink hover:text-ink-inverse cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
        <div>
          {product.categoryName && (
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
              {product.categoryName}
            </p>
          )}
          <h3 className="mt-0.5 text-sm font-medium text-ink leading-snug">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-accent transition-colors"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="font-mono text-sm font-medium tabular-nums text-ink">
            {formatINR(product.pricePaise)}
          </span>
          {product.compareAtPricePaise &&
            product.compareAtPricePaise > product.pricePaise && (
              <span className="font-mono text-xs tabular-nums text-ink-muted line-through">
                {formatINR(product.compareAtPricePaise)}
              </span>
            )}
        </div>
      </div>
    </article>
  );
}
