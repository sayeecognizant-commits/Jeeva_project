"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatINR } from "@/lib/utils/currency";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function CartDrawer() {
  const { cart, isDrawerOpen, isMutating, closeDrawer, updateQuantity, removeItem } = useCart();

  React.useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isDrawerOpen, closeDrawer]);

  const progress = Math.min(
    100,
    Math.round(
      (cart.totals.subtotalPaise / Math.max(1, cart.totals.freeShippingThresholdPaise)) * 100
    )
  );

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-200",
        isDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}
      aria-hidden={!isDrawerOpen}
    >
      <div
        className="absolute inset-0 bg-ink/45 backdrop-blur-[1px]"
        onClick={closeDrawer}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-canvas shadow-2xl transition-transform duration-200",
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-ink" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em]">
              Cart ({cart.itemCount})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={closeDrawer}
            className="p-1.5 text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.items.length > 0 && (
          <div className="border-b border-border bg-surface px-5 py-3">
            <p className="text-xs text-ink-secondary">
              {cart.totals.amountToFreeShippingPaise === 0 ? (
                <span className="font-medium text-success">
                  You have unlocked complimentary express shipping across India.
                </span>
              ) : (
                <>
                  Add{" "}
                  <span className="font-mono font-medium text-ink">
                    {formatINR(cart.totals.amountToFreeShippingPaise)}
                  </span>{" "}
                  more for free shipping.
                </>
              )}
            </p>
            <div className="mt-2 h-1 w-full bg-surface-subtle">
              <div
                className={cn(
                  "h-full transition-all duration-300",
                  cart.totals.amountToFreeShippingPaise === 0 ? "bg-success" : "bg-accent"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-border-strong" strokeWidth={1.25} />
              <p className="mt-4 text-sm font-medium text-ink">Your cart is empty</p>
              <p className="mt-1 text-xs text-ink-muted">
                Explore precision workspace essentials built for daily focus.
              </p>
              <Link href="/shop" onClick={closeDrawer} className="mt-6">
                <Button variant="primary" size="sm">
                  Shop All Products
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={closeDrawer}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface-subtle"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-mono text-ink-muted">
                        COREF
                      </div>
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={closeDrawer}
                          className="block truncate text-sm font-medium text-ink hover:text-accent"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-xs text-ink-muted">{item.variantTitle}</p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.productName}`}
                        disabled={isMutating}
                        onClick={() => void removeItem(item.id)}
                        className="p-1 text-ink-muted hover:text-danger cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-border-strong bg-surface">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={isMutating}
                          onClick={() => void updateQuantity(item.id, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-ink hover:bg-surface-subtle cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={isMutating || item.quantity >= item.maxAvailable}
                          onClick={() => void updateQuantity(item.id, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-ink hover:bg-surface-subtle disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-medium tabular-nums text-ink">
                        {formatINR(item.lineTotalPaise)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {cart.items.length > 0 && (
          <div className="border-t border-border bg-surface p-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-ink">
                  {formatINR(cart.totals.subtotalPaise)}
                </span>
              </div>
              {cart.totals.discountPaise > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount ({cart.couponCode})</span>
                  <span className="font-mono tabular-nums">
                    −{formatINR(cart.totals.discountPaise)}
                  </span>
                </div>
              )}
              <p className="text-xs text-ink-muted">
                Prices include GST. Shipping & coupons are calculated on the server at checkout.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/cart" onClick={closeDrawer}>
                <Button variant="outline" className="w-full">
                  View Cart
                </Button>
              </Link>
              <Link href="/checkout" onClick={closeDrawer}>
                <Button variant="primary" className="w-full">
                  Checkout
                </Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
