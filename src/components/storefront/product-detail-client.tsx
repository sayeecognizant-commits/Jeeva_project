"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MessageCircle, Building2, Layers, ShieldCheck } from "lucide-react";
import { buildWhatsAppUrl } from "@/config/site";
import { cn } from "@/lib/utils/cn";
import type { ProductView } from "@/types/domain";

/**
 * Luxury enquiry-driven product detail experience.
 * Displays ONLY verified fields present in PostgreSQL (no invented specs, origins, or materials).
 */
export function ProductDetailClient({ product }: { product: ProductView }) {
  const [selectedImageIdx, setSelectedImageIdx] = React.useState(0);
  const [selectedVariantId, setSelectedVariantId] = React.useState<string>(
    () => product.variants[0]?.id ?? ""
  );

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const activeImage = product.images[selectedImageIdx] ?? product.images[0];
  const displayCode = selectedVariant?.sku || product.sku;

  const enquiryParams = new URLSearchParams({
    type: "product",
    product: product.name,
    code: displayCode,
    ...(product.categoryName ? { category: product.categoryName } : {}),
  });

  const whatsAppMsg = `Hello COREF, I would like to enquire about "${product.name}" (Code: ${displayCode}). Please share pricing, lead time, and customization options.`;

  const hasVerifiedSpecs = Object.keys(product.specs).length > 0;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
      {/* Gallery */}
      <div className="lg:col-span-7 space-y-3">
        <div className="relative aspect-[4/4] w-full overflow-hidden border border-border bg-surface-subtle">
          {activeImage ? (
            <Image
              src={activeImage.url}
              alt={activeImage.altText || product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-serif text-2xl tracking-[0.22em] text-ink-muted">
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
                  "relative aspect-square overflow-hidden border bg-surface-subtle transition-colors cursor-pointer",
                  idx === selectedImageIdx
                    ? "border-ink"
                    : "border-border hover:border-border-strong"
                )}
              >
                <Image
                  src={img.url}
                  alt={img.altText || product.name}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Enquiry & Specification Panel */}
      <div className="lg:col-span-5 space-y-7">
        <div className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-3">
            {product.categoryName && (
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                {product.categoryName}
              </span>
            )}
            {displayCode && (
              <span className="font-mono text-[11px] text-ink-muted">
                Code: {displayCode}
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {product.name}
          </h1>
          {product.shortDescription && (
            <p className="text-sm leading-relaxed text-ink-secondary">
              {product.shortDescription}
            </p>
          )}
          <p className="pt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            Price on request · Direct factory import &amp; project quotes
          </p>
        </div>

        {/* Options / Variants (if supplied in DB) */}
        {product.variants.length > 1 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium uppercase tracking-[0.1em] text-ink-secondary">
                Available Configurations
              </span>
              <span className="font-medium text-ink">{selectedVariant?.title}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={cn(
                      "border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                      isSelected
                        ? "border-ink bg-ink text-ink-inverse"
                        : "border-border-strong bg-surface text-ink hover:border-ink"
                    )}
                  >
                    {variant.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Import & Bulk Enquiry CTAs */}
        <div className="space-y-3">
          <Link
            href={`/contact?${enquiryParams.toString()}`}
            className="inline-flex h-12 w-full items-center justify-center gap-2 bg-ink px-6 text-xs font-medium uppercase tracking-[0.14em] text-ink-inverse hover:bg-accent transition-colors"
          >
            Request Quote / Enquire Now
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={buildWhatsAppUrl(whatsAppMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 border border-border-strong bg-surface px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-accent" />
            Enquire on WhatsApp
          </a>
        </div>

        {/* Service assurances */}
        <div className="grid grid-cols-1 gap-3 border-y border-border py-5 text-xs text-ink-secondary sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-accent" />
            <span>B2B &amp; Retail Supply</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 shrink-0 text-accent" />
            <span>Project Quantities</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
            <span>Pre-Dispatch QC</span>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="space-y-2.5">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              Overview
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary whitespace-pre-line">
              {product.description}
            </p>
          </div>
        )}

        {/* Specifications — ONLY rendered when actually recorded in PostgreSQL */}
        {hasVerifiedSpecs ? (
          <div className="space-y-3 pt-1">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              Specifications &amp; Details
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
        ) : (
          <div className="border border-border bg-surface p-4 text-xs leading-relaxed text-ink-secondary">
            Detailed dimensions, material finishes, customization possibilities, and lead times
            are shared upon quotation request to ensure accuracy for your specific project order.
          </div>
        )}
      </div>
    </div>
  );
}
