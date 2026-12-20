import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
};

export default function ShippingPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Shipping & Delivery" }]}
      />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink">
        Shipping &amp; Delivery Policy
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 className="text-base font-semibold text-ink">1. Dispatch Time</h2>
          <p className="mt-2">
            Orders confirmed before 2:00 PM IST on business days are dispatched within 24–48
            hours from our Bengaluru warehouse.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">2. Shipping Fees</h2>
          <p className="mt-2">
            Standard shipping across India is complimentary on orders of ₹2,999 or above. Orders
            below ₹2,999 carry a flat ₹99 shipping fee.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">3. Delivery Timelines</h2>
          <p className="mt-2">
            Metro cities typically receive deliveries in 2–4 business days. Non-metro and remote
            PIN codes typically receive deliveries in 4–7 business days. Tracking links are sent
            via email upon dispatch.
          </p>
        </section>
      </div>
    </article>
  );
}
