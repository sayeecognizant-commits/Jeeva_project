import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
      />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 font-mono text-xs text-ink-muted">
        Template draft — review with legal counsel prior to production launch.
      </p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 className="text-base font-semibold text-ink">1. General</h2>
          <p className="mt-2">
            These terms govern purchases made on {SITE_CONFIG.name}, operated by{" "}
            {SITE_CONFIG.legalName}. By placing an order, you confirm that you are legally able
            to enter into binding contracts in India.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">2. Pricing & GST</h2>
          <p className="mt-2">
            All prices displayed on the storefront are in Indian Rupees (INR) and inclusive of
            applicable GST. Final order totals, coupons, and shipping fees are recalculated and
            validated on our servers prior to payment creation.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">3. Order Acceptance</h2>
          <p className="mt-2">
            An order is confirmed only after server-side payment verification through Razorpay.
            We reserve the right to cancel and refund orders affected by pricing errors or
            unforeseen stock depletion.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">4. Governing Law</h2>
          <p className="mt-2">
            These terms are governed by the laws of India, subject to the jurisdiction of courts
            in Bengaluru, Karnataka.
          </p>
        </section>
      </div>
    </article>
  );
}
