"use client";

import * as React from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { INDIAN_STATES, SITE_CONFIG } from "@/config/site";
import { formatINR } from "@/lib/utils/currency";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";

interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, isLoading, refreshCart } = useCart();
  const { toast } = useToast();

  const [customerName, setCustomerName] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [line1, setLine1] = React.useState("");
  const [line2, setLine2] = React.useState("");
  const [landmark, setLandmark] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("Karnataka");
  const [pincode, setPincode] = React.useState("");
  const [billingSame, setBillingSame] = React.useState(true);
  const [billingLine1, setBillingLine1] = React.useState("");
  const [billingCity, setBillingCity] = React.useState("");
  const [billingState, setBillingState] = React.useState("Karnataka");
  const [billingPincode, setBillingPincode] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [rzpReady, setRzpReady] = React.useState(false);
  const idempotencyKeyRef = React.useRef<string>("");

  React.useEffect(() => {
    idempotencyKeyRef.current =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `chk-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: {
            recipientName: customerName,
            phone: customerPhone,
            line1,
            line2,
            landmark,
            city,
            state,
            pincode,
          },
          billingSameAsShipping: billingSame,
          billingAddress: billingSame
            ? undefined
            : {
                recipientName: customerName,
                phone: customerPhone,
                line1: billingLine1,
                line2: "",
                landmark: "",
                city: billingCity,
                state: billingState,
                pincode: billingPincode,
              },
          customerNotes: notes,
          idempotencyKey: idempotencyKeyRef.current,
          couponCode: cart.couponCode ?? undefined,
          paymentMethod: "razorpay",
        }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        data?: {
          orderId: string;
          orderNumber: string;
          amountPaise: number;
          currency: string;
          razorpayOrderId: string;
          razorpayKeyId: string;
          customerName: string;
          customerEmail: string;
          customerPhone: string;
        };
        error?: { message?: string };
      };

      if (!res.ok || !json.ok || !json.data) {
        toast({
          title: "Checkout could not start",
          description: json.error?.message ?? "Please verify your details.",
          variant: "error",
        });
        setSubmitting(false);
        return;
      }

      const orderData = json.data;
      if (!window.Razorpay) {
        toast({
          title: "Payment module still loading",
          description: "Please wait a second and click Pay again.",
          variant: "error",
        });
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.razorpayKeyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: SITE_CONFIG.name,
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: orderData.customerName,
          email: orderData.customerEmail,
          contact: orderData.customerPhone,
        },
        theme: { color: "#141413" },
        handler: async (paymentResp: RazorpaySuccessPayload) => {
          // NEVER trust client success alone — verify HMAC signature server-side.
          const verifyRes = await fetch("/api/v1/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: orderData.orderId,
              razorpayOrderId: paymentResp.razorpay_order_id,
              razorpayPaymentId: paymentResp.razorpay_payment_id,
              razorpaySignature: paymentResp.razorpay_signature,
            }),
          });
          const verifyJson = (await verifyRes.json()) as {
            ok: boolean;
            data?: { orderNumber: string };
            error?: { message?: string };
          };

          if (!verifyRes.ok || !verifyJson.ok) {
            toast({
              title: "Payment verification failed",
              description:
                verifyJson.error?.message ??
                "If money was debited, it will be reconciled automatically via webhook.",
              variant: "error",
            });
            setSubmitting(false);
            return;
          }

          await refreshCart();
          router.push(
            `/order-confirmation/${encodeURIComponent(verifyJson.data?.orderNumber ?? orderData.orderNumber)}`
          );
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            toast({
              title: "Payment cancelled",
              description: "No charge was confirmed. You can retry anytime.",
              variant: "info",
            });
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setSubmitting(false);
        toast({
          title: "Payment failed",
          description: resp.error?.description ?? "Please try another payment method.",
          variant: "error",
        });
      });

      rzp.open();
    } catch {
      setSubmitting(false);
      toast({
        title: "Network error",
        description: "Unable to reach checkout server. Please try again.",
        variant: "error",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-[2px] bg-surface-subtle" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="Your cart is empty"
          description="Add products before proceeding to checkout."
          actionLabel="Explore Shop"
          actionHref="/shop"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRzpReady(true)}
      />

      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink">Checkout</h1>

      <form
        onSubmit={handleCheckout}
        className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        {/* Left: Customer & Address Form */}
        <div className="lg:col-span-7 space-y-8">
          <section className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
              1. Contact Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Arjun Nair"
              />
              <Input
                label="Indian Mobile Number"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9876543210"
                hint="Used for courier delivery updates."
              />
            </div>
            <Input
              label="Email Address"
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="arjun@example.in"
              hint="Order confirmation & GST invoice will be sent here."
            />
          </section>

          <section className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
              2. Shipping Address (India)
            </h2>
            <Input
              label="Address Line 1"
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="Flat / House No., Building, Street"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Area / Locality (Optional)"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                placeholder="Indiranagar 2nd Stage"
              />
              <Input
                label="Landmark (Optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Near Metro Station"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="City"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
              />
              <Select
                label="State"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </Select>
              <Input
                label="PIN Code"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="560038"
              />
            </div>
          </section>

          <section className="rounded-[2px] border border-border bg-surface p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
              3. Billing Address
            </h2>
            <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={billingSame}
                onChange={(e) => setBillingSame(e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Same as shipping address
            </label>
            {!billingSame && (
              <div className="space-y-4 pt-2">
                <Input
                  label="Billing Address Line 1"
                  required
                  value={billingLine1}
                  onChange={(e) => setBillingLine1(e.target.value)}
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="City"
                    required
                    value={billingCity}
                    onChange={(e) => setBillingCity(e.target.value)}
                  />
                  <Select
                    label="State"
                    value={billingState}
                    onChange={(e) => setBillingState(e.target.value)}
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="PIN Code"
                    required
                    maxLength={6}
                    value={billingPincode}
                    onChange={(e) => setBillingPincode(e.target.value.replace(/\D/g, ""))}
                  />
                </div>
              </div>
            )}
            <Textarea
              label="Delivery Notes (Optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gate instructions or preferred delivery window..."
            />
          </section>
        </div>

        {/* Right: Summary & Payment */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2px] border border-border bg-surface p-6 space-y-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-ink">
              Order Summary
            </h2>
            <ul className="divide-y divide-border text-sm max-h-72 overflow-y-auto">
              {cart.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium text-ink">{item.productName}</p>
                    <p className="text-xs text-ink-muted">
                      {item.variantTitle} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-ink shrink-0">
                    {formatINR(item.lineTotalPaise)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums text-ink">
                  {formatINR(cart.totals.subtotalPaise)}
                </dd>
              </div>
              {cart.totals.discountPaise > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Discount ({cart.couponCode})</dt>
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
                <dt>GST Included</dt>
                <dd className="font-mono tabular-nums">
                  {formatINR(cart.totals.taxPaise)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-ink">
                <dt>Amount Payable</dt>
                <dd className="font-mono tabular-nums">
                  {formatINR(cart.totals.totalPaise)}
                </dd>
              </div>
            </dl>

            <div className="rounded-[2px] border border-border bg-canvas p-3.5 text-xs text-ink-secondary flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <span>
                Secured by <strong>Razorpay</strong> (UPI, Cards, Netbanking, Wallets). We never
                store card information. Signature verification happens strictly on our server.
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={submitting}
              disabled={!rzpReady && submitting}
            >
              <Lock className="h-4 w-4" />
              Pay {formatINR(cart.totals.totalPaise)} with Razorpay
            </Button>

            <p className="text-center text-[11px] text-ink-muted">
              By placing this order you agree to our{" "}
              <Link href="/policies/terms" className="underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/policies/refunds" className="underline">
                Refund Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
