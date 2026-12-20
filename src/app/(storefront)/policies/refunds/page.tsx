import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
};

export default function RefundsPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Cancellation & Refunds" }]}
      />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink">
        Cancellation &amp; Refund Policy
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 className="text-base font-semibold text-ink">1. Order Cancellations</h2>
          <p className="mt-2">
            Orders may be cancelled prior to dispatch from your account orders page or by emailing{" "}
            {SITE_CONFIG.supportEmail}. Once handed to our courier partner, cancellations are
            processed as returns.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">2. 7-Day Returns</h2>
          <p className="mt-2">
            Unused items in original packaging with all included accessories may be returned
            within 7 days of delivery. Defective or transit-damaged hardware qualifies for an
            immediate replacement at no extra cost.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-ink">3. Refund Processing</h2>
          <p className="mt-2">
            Approved refunds are initiated back to the original payment method through Razorpay
            within 2 business days of inspection. Banks and UPI issuers typically reflect the
            credit within 5–7 business days.
          </p>
        </section>
      </div>
    </article>
  );
}
