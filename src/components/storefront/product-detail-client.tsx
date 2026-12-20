"use client";

import * as React from "react";
import Image from "next/image";
import { Check, Minus, Plus, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { formatINR, calculateDiscountPercent } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils/cn";
import type { ProductView } from "@/types/domain";

export function ProductDetailClient({ product }: { product: ProductView }) {
  const { addItem, isMutating } = useCart();
  const [selectedImageIdx, setSelectedImageIdx] = React.useState(0);
  const [selectedVariantId, setSelectedVariantId] = React.useState<string>(
    () =>
      product.variants.find((v) => v.quantityAvailable > 0 || v.allowBackorder)?.id ??
      product.variants[0]?.id ??
      ""
  );
  const [quantity, setQuantity] = React.useState(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const activePrice = selectedVariant?.pricePaise ?? product.pricePaise;
  const activeCompareAt =
    selectedVariant?.compareAtPricePaise ?? product.compareAtPricePaise;
  const discountPct = calculateDiscountPercent(activePrice, activeCompareAt);

  const available = selectedVariant
    ? selectedVariant.allowBackorder
      ? 20
      : selectedVariant.quantityAvailable
    : 0;
  const inStock = selectedVariant
    ? selectedVariant.quantityAvailable > 0 || selectedVariant.allowBackorder
    : false;
  const isLowStock =
    selectedVariant &&
    inStock &&
    !selectedVariant.allowBackorder &&
    selectedVariant.quantityAvailable <= selectedVariant.lowStockThreshold;

  const activeImage = product.images[selectedImageIdx] ?? product.images[0];

  const handleAdd = async () => {
    if (!selectedVariant || !inStock) return;
    await addItem(selectedVariant.id, quantity);
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Gallery */}
      <div className="lg:col-span-7 space-y-3">
        <div className="relative aspect-[4/4] w-full overflow-hidden rounded-[2px] border border-border bg-surface-subtle">
          {activeImage ? (
            <Image
              src={activeImage.url}
              alt={activeImage.altText}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-sm tracking-[0.2em] text-ink-muted">
              COREF
            </div>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="grid grid-cols-5 gap-2.5">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-[2px] border bg-surface-subtle transition-colors cursor-pointer",
                  idx === selectedImageIdx ? "border-ink" : "border-border hover:border-border-strong"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.altText}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details & Purchase Panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <div className="flex items-center gap-2">
            {product.collectionTag && (
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                {product.collectionTag} Series
              </span>
            )}
            <span className="font-mono text-[11px] text-ink-muted">
              SKU: {selectedVariant?.sku ?? product.sku}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {product.name}
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {product.shortDescription}
          </p>

          <div className="flex flex-wrap items-baseline gap-3 pt-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-ink">
              {formatINR(activePrice)}
            </span>
            {activeCompareAt && activeCompareAt > activePrice && (
              <>
                <span className="font-mono text-base tabular-nums text-ink-muted line-through">
                  {formatINR(activeCompareAt)}
                </span>
                <Badge variant="accent">Save {discountPct}%</Badge>
              </>
            )}
          </div>
          <p className="text-xs text-ink-muted">
            MRP inclusive of {(product.taxRateBps / 100).toFixed(0)}% GST.
          </p>
        </div>

        {/* Variant selector */}
        {product.variants.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.08em] text-ink-secondary">
                Option
              </span>
              <span className="font-medium text-ink">{selectedVariant?.title}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const variantAvailable = variant.quantityAvailable > 0 || variant.allowBackorder;
                const isSelected = variant.id === selectedVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setQuantity(1);
                    }}
                    className={cn(
                      "rounded-[2px] border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                      isSelected
                        ? "border-ink bg-ink text-ink-inverse"
                        : variantAvailable
                          ? "border-border-strong bg-surface text-ink hover:border-ink"
                          : "border-border bg-surface-subtle text-ink-muted line-through"
                    )}
                  >
                    {variant.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock Status */}
        <div className="flex items-center gap-2 text-xs">
          {!inStock ? (
            <Badge variant="danger">Currently out of stock</Badge>
          ) : isLowStock ? (
            <Badge variant="warning">
              Only {selectedVariant.quantityAvailable} left in stock
            </Badge>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-success">
              <Check className="h-3.5 w-3.5" /> In stock — ready to dispatch
            </span>
          )}
        </div>

        {/* Quantity & Add to Cart */}
        <div className="flex items-stretch gap-3">
          <div className="inline-flex items-center rounded-[2px] border border-border-strong bg-surface">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={!inStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-12 w-10 items-center justify-center text-ink hover:bg-surface-subtle disabled:opacity-40 cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-sm tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={!inStock || quantity >= Math.min(20, available)}
              onClick={() => setQuantity((q) => Math.min(20, available, q + 1))}
              className="flex h-12 w-10 items-center justify-center text-ink hover:bg-surface-subtle disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <Button
            variant="primary"
            size="lg"
            className="flex-1"
            disabled={!inStock}
            isLoading={isMutating}
            onClick={() => void handleAdd()}
          >
            {inStock ? `Add to Cart — ${formatINR(activePrice * quantity)}` : "Out of Stock"}
          </Button>
        </div>

        {/* Service assurances */}
        <div className="grid grid-cols-1 gap-3 border-y border-border py-5 text-xs text-ink-secondary sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 shrink-0 text-accent" />
            <span>Free ship ₹2,999+</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
            <span>1-Year Warranty</span>
          </div>
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 shrink-0 text-accent" />
            <span>7-Day Returns</span>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="space-y-2">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Overview
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary whitespace-pre-line">
              {product.description}
            </p>
          </div>
        )}

        {/* Technical Specifications */}
        {Object.keys(product.specs).length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Specifications
            </h2>
            <dl className="divide-y divide-border border-y border-border text-sm">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">{key}</dt>
                  <dd className="text-right font-mono text-xs text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
