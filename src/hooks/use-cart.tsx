"use client";

import * as React from "react";
import type { CartView } from "@/types/domain";
import { useToast } from "@/components/ui/toast";

interface CartContextValue {
  cart: CartView;
  isLoading: boolean;
  isMutating: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  refreshCart: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  removeItem: (itemId: string) => Promise<boolean>;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => Promise<boolean>;
}

const EMPTY_CART: CartView = {
  id: null,
  items: [],
  itemCount: 0,
  couponCode: null,
  couponDescription: null,
  totals: {
    subtotalPaise: 0,
    discountPaise: 0,
    shippingPaise: 0,
    taxPaise: 0,
    totalPaise: 0,
    freeShippingThresholdPaise: 299900,
    amountToFreeShippingPaise: 299900,
  },
};

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = React.useState<CartView>(EMPTY_CART);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isMutating, setIsMutating] = React.useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const { toast } = useToast();

  const refreshCart = React.useCallback(async () => {
    try {
      const res = await fetch("/api/v1/cart", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { ok: boolean; data?: CartView };
      if (json.ok && json.data) setCart(json.data);
    } catch {
      // Keep current cart state on transient network failure
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    fetch("/api/v1/cart", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok: boolean; data?: CartView } | null) => {
        if (active && json?.ok && json.data) setCart(json.data);
      })
      .catch(() => {
        // Keep current cart state on transient network failure
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const mutate = React.useCallback(
    async (
      url: string,
      options: RequestInit,
      successMsg?: string
    ): Promise<boolean> => {
      setIsMutating(true);
      try {
        const res = await fetch(url, {
          ...options,
          headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
        });
        const json = (await res.json()) as {
          ok: boolean;
          data?: CartView;
          error?: { message?: string };
        };
        if (!res.ok || !json.ok || !json.data) {
          toast({
            title: "Could not update cart",
            description: json.error?.message ?? "Please try again.",
            variant: "error",
          });
          return false;
        }
        setCart(json.data);
        if (successMsg) toast({ title: successMsg, variant: "success" });
        return true;
      } catch {
        toast({
          title: "Connection error",
          description: "Check your internet connection and try again.",
          variant: "error",
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [toast]
  );

  const addItem = React.useCallback(
    async (variantId: string, quantity = 1) => {
      const ok = await mutate(
        "/api/v1/cart/items",
        { method: "POST", body: JSON.stringify({ variantId, quantity }) },
        "Added to cart"
      );
      if (ok) setIsDrawerOpen(true);
      return ok;
    },
    [mutate]
  );

  const updateQuantity = React.useCallback(
    (itemId: string, quantity: number) =>
      mutate(`/api/v1/cart/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      }),
    [mutate]
  );

  const removeItem = React.useCallback(
    (itemId: string) =>
      mutate(`/api/v1/cart/items/${itemId}`, { method: "DELETE" }, "Removed from cart"),
    [mutate]
  );

  const applyCoupon = React.useCallback(
    (code: string) =>
      mutate(
        "/api/v1/cart/coupon",
        { method: "POST", body: JSON.stringify({ code }) },
        "Coupon applied"
      ),
    [mutate]
  );

  const removeCoupon = React.useCallback(
    () => mutate("/api/v1/cart/coupon", { method: "DELETE" }, "Coupon removed"),
    [mutate]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isMutating,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
