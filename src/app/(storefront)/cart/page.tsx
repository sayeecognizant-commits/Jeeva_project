"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, Tag, Trash2, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatINR } from "@/lib/utils/currency";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function CartPage() {
  const { cart, isLoading, isMutating, updateQuantity, removeItem, applyCoupon, removeCoupon } =
    useCart();
  const [couponInput, setCouponInput] = React.useState("");

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyCoupon(couponInput.trim().toUpperCase());
    if (ok) setCouponInput("");
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shopping Cart" }]} />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink">Shopping Cart</h1>

      {isLoading ? (
        <div className="mt-10 h-64 animate-pulse rounded-[2px] bg-surface-subtle" />
      ) : cart.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Your cart is empty"
            description="Browse our curated architectural lighting, furniture, kitchens, and home décor collections."
            actionLabel="Explore Collections"
            actionHref="/categories"
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Items table */}
          <div className="lg:col-span-8">
            <ul className="divide-y divide-border border-y border-border">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-5 py-6">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="relative h-28 w-24 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface-subtle"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-ink-muted">
                        COREF
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="text-base font-medium text-ink hover:text-accent"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {item.variantTitle} · <span className="font-mono">{item.sku}</span>
                        </p>
                        <p className="mt-1 font-mono text-xs text-ink-secondary">
                          {formatINR(item.unitPricePaise)} each
                        </p>
                      </div>
                      <p className="font-mono text-sm font-semibold tabular-nums text-ink">
                        {formatINR(item.lineTotalPaise)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center rounded-[2px] border border-border-strong bg-surface">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={isMutating}
                          onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center hover:bg-surface-subtle cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={isMutating || item.quantity >= item.maxAvailable}
                          onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center hover:bg-surface-subtle disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => void removeItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="rounded-[2px] border border-border bg-surface p-6 space-y-5">
              <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
                Order Summary
              </h2>

              {/* Coupon */}
              <div className="space-y-2 border-b border-border pb-5">
                {cart.couponCode ? (
                  <div className="flex items-center justify-between rounded-[2px] border border-success/30 bg-success-soft px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono font-medium text-success">
                      <Tag className="h-3.5 w-3.5" /> {cart.couponCode}
                    </span>
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => void removeCoupon()}
                      aria-label="Remove coupon"
                      className="text-success hover:text-ink cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. COREF10)"
                      className="h-10 flex-1 rounded-[2px] border border-border-strong bg-canvas px-3 font-mono text-xs uppercase text-ink placeholder:text-ink-muted placeholder:normal-case focus:border-ink focus:outline-none"
                    />
                    <Button type="submit" variant="outline" size="sm" className="h-10" isLoading={isMutating}>
                      Apply
                    </Button>
                  </form>
                )}
              </div>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between text-ink-secondary">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {formatINR(cart.totals.subtotalPaise)}
                  </dd>
                </div>
                {cart.totals.discountPaise > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>Discount</dt>
                    <dd className="font-mono tabular-nums">
                      −{formatINR(cart.totals.discountPaise)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between text-ink-secondary">
                  <dt>Shipping</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {cart.totals.shippingPaise === 0
                      ? "Free"
                      : formatINR(cart.totals.shippingPaise)}
                  </dd>
                </div>
                <div className="flex justify-between text-xs text-ink-muted">
                  <dt>Included GST</dt>
                  <dd className="font-mono tabular-nums">
                    {formatINR(cart.totals.taxPaise)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-ink">
                  <dt>Total</dt>
                  <dd className="font-mono tabular-nums">
                    {formatINR(cart.totals.totalPaise)}
                  </dd>
                </div>
              </dl>

              <Link href="/checkout" className="block">
                <Button variant="primary" size="lg" className="w-full">
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <p className="text-center text-[11px] text-ink-muted">
                All totals are recalculated and verified on the server before payment.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
