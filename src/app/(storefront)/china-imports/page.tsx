import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, ClipboardCheck, Factory, Ship, Truck } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = {
  title: "China Imports — Direct Factory Sourcing to India",
  description:
    "How COREF directly sources luxury furniture, chandeliers, modular kitchens, and architectural products from manufacturers in China and delivers across India.",
};

const STEPS = [
  {
    icon: CheckCircle2,
    step: "01",
    title: "Discover & Requirement Brief",
    text: "Explore COREF categories or share your interior drawings, inspiration images, target budgets, and required delivery window.",
  },
  {
    icon: Factory,
    step: "02",
    title: "Direct Factory Selection",
    text: "We match your design brief with specialist Chinese manufacturers across lighting, furniture, kitchens, stonework, and fittings.",
  },
  {
    icon: ClipboardCheck,
    step: "03",
    title: "Specification & Pre-Dispatch QC",
    text: "Approve dimensions, upholstery, finishes, and hardware samples. Before loading, shipments undergo structured quality and packaging checks.",
  },
  {
    icon: Ship,
    step: "04",
    title: "Consolidation & Export Freight",
    text: "Multi-factory orders are consolidated into protective export crates and shipped via sea (FCL/LCL) or air freight according to schedule.",
  },
  {
    icon: Truck,
    step: "05",
    title: "Customs Clearance & India Delivery",
    text: "End-to-end import coordination and domestic dispatch directly to your residence, showroom, hotel, or project site in India.",
  },
];

export default function ChinaImportsPage() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "China Imports" }]} />

      <section className="mt-8 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            Direct China → India Sourcing
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Global Trends, Delivered to Your Doorstep.
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            Importing directly from China unlocks access to extraordinary contemporary designs,
            superior customization, and direct-factory pricing. COREF removes the friction of
            language barriers, supplier vetting, quality inspection, and international logistics.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/contact?type=bulk"
              className="inline-flex h-12 items-center gap-2 bg-ink px-7 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent transition-colors"
            >
              Start a Sourcing Enquiry <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-12 items-center gap-2 border border-border-strong px-7 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink transition-colors"
            >
              Browse Collections
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-surface p-6">
            <Image
              src="/images/hero-shipping.jpg"
              alt="China to India direct import and shipping logistics diagram"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-6"
            />
          </div>
        </div>
      </section>

      <section className="mt-20 border-t border-border pt-16">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            5-Stage Supply Workflow
          </p>
          <h2 className="font-serif text-3xl font-medium text-ink sm:text-4xl">
            How Direct Importing Works
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.step} className="border border-border bg-surface p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-accent">{s.step}</span>
                  <Icon className="h-4 w-4 text-accent" />
                </div>
                <h3 className="font-serif text-xl font-medium text-ink">{s.title}</h3>
                <p className="text-xs leading-relaxed text-ink-secondary">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="border border-border bg-surface-subtle p-7 space-y-2">
          <h3 className="font-serif text-2xl font-medium text-ink">Single Pieces &amp; Full Homes</h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Homeowners and interior designers can enquire on individual statement chandeliers,
            dining tables, sofas, or coordinated room packages.
          </p>
        </div>
        <div className="border border-border bg-surface-subtle p-7 space-y-2">
          <h3 className="font-serif text-2xl font-medium text-ink">Consolidated Containers</h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Combine lighting, seating, cabinetry, stone cladding, and architectural hardware from
            multiple factories into streamlined container shipments.
          </p>
        </div>
        <div className="border border-border bg-surface-subtle p-7 space-y-2">
          <h3 className="font-serif text-2xl font-medium text-ink">Transparent Quotations</h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Every quote details product specifications, customization options, estimated freight,
            and tentative delivery timelines—no hidden surprises.
          </p>
        </div>
      </section>
    </div>
  );
}
