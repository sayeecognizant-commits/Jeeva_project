import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE_CONFIG, buildWhatsAppUrl } from "@/config/site";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EnquiryForm } from "@/components/storefront/enquiry-form";

export const metadata: Metadata = {
  title: "Contact Us & Request a Quote",
  description:
    "Request product quotations, bulk import pricing, or B2B partnerships for luxury furniture, chandeliers, kitchens, and architectural products sourced from China to India.",
};

export const dynamic = "force-dynamic";

async function ContactInner({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawType = typeof sp.type === "string" ? sp.type : "quote";
  const defaultType = (
    ["general", "quote", "product", "bulk", "partner"].includes(rawType) ? rawType : "quote"
  ) as "general" | "quote" | "product" | "bulk" | "partner";
  const defaultCategory = typeof sp.category === "string" ? sp.category : "";
  const defaultProduct = typeof sp.product === "string" ? sp.product : "";
  const defaultCode = typeof sp.code === "string" ? sp.code : "";

  const heading =
    defaultType === "partner"
      ? "Partner With Us"
      : defaultType === "product"
        ? "Product Enquiry"
        : defaultType === "bulk"
          ? "Bulk & Project Enquiry"
          : "Request a Quote";

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-7">
          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              Showroom &amp; Project Desk
            </p>
            <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              {heading}
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Connect with our sourcing team for residential pieces, hospitality fit-outs,
              architectural BOQs, modular kitchen consultations, or wholesale container imports
              directly from China to India.
            </p>
          </div>

          <div className="space-y-5 border-t border-border pt-6 text-sm text-ink-secondary">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-accent shrink-0" />
              <div>
                <p className="font-medium text-ink">Enquiries &amp; Quotations</p>
                <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:text-accent">
                  {SITE_CONFIG.supportEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-accent shrink-0" />
              <div>
                <p className="font-medium text-ink">Phone (Mon–Sat, 10 AM – 6:30 PM IST)</p>
                <p className="font-mono text-xs mt-0.5">{SITE_CONFIG.supportPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-accent shrink-0" />
              <div>
                <p className="font-medium text-ink">India Office</p>
                <p>{SITE_CONFIG.location}</p>
              </div>
            </div>
          </div>

          <div className="border border-accent/40 bg-accent-soft p-6 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
              Fastest Response
            </p>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Share reference photos, room dimensions, or BOQ spreadsheets directly on WhatsApp
              for rapid preliminary options.
            </p>
            <a
              href={buildWhatsAppUrl(
                defaultProduct
                  ? `Hello COREF, I want to enquire about ${defaultProduct}${defaultCode ? ` (${defaultCode})` : ""}.`
                  : undefined
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 bg-ink px-5 text-xs font-medium uppercase tracking-[0.1em] text-ink-inverse hover:bg-accent transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Start WhatsApp Chat
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            defaultType={defaultType}
            defaultCategory={defaultCategory}
            defaultProduct={defaultProduct}
            defaultCode={defaultCode}
          />
        </div>
      </div>
    </div>
  );
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1320px] px-4 py-16 text-sm text-ink-muted">Loading enquiry form...</div>}>
      <ContactInner searchParams={searchParams} />
    </Suspense>
  );
}
