import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Shipping & Import Delivery Policy",
};

export default function ShippingPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Shipping & Delivery" }]}
      />
      <h1 className="mt-6 font-serif text-4xl font-medium tracking-tight text-ink">
        Shipping &amp; Import Delivery Policy
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 className="font-serif text-2xl font-medium text-ink">1. Direct Import Timelines</h2>
          <p className="mt-2">
            Because {SITE_CONFIG.name} sources architectural products, chandeliers, furniture,
            and modular kitchens directly from manufacturers in China, production and transit
            timelines depend on customization, factory schedules, and freight mode (sea FCL/LCL
            or air). Estimated delivery windows are shared transparently in every quotation.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-medium text-ink">2. Export Packing &amp; QC</h2>
          <p className="mt-2">
            Fragile lighting, marble slabs, glass partitions, and cabinetry undergo pre-dispatch
            inspection and protective export crating before leaving China.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-medium text-ink">3. Customs &amp; India Delivery</h2>
          <p className="mt-2">
            We coordinate import clearance and pan-India domestic logistics to your residence,
            showroom, or project site. For urgent schedules or bulk containers, contact{" "}
            {SITE_CONFIG.supportEmail}.
          </p>
        </section>
      </div>
    </article>
  );
}
