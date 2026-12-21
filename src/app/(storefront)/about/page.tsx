import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = {
  title: "About Us — Luxury Furniture & Architectural Importers",
  description:
    "COREF bridges specialist Chinese manufacturers with Indian architects, interior designers, developers, and homeowners seeking global design at direct-import value.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

      <section className="mt-8 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            Our Positioning
          </p>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            Global architectural design, imported with precision.
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            COREF is a dedicated architectural products, luxury furniture, and interior design
            import company serving residential and commercial projects across India. Rather than
            operating as a generic retail furniture shop, we function as your direct sourcing
            bridge to specialist manufacturers in China.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            From statement crystal chandeliers and sculpted marble dining tables to modular
            kitchens, stone wall cladding, and architectural door hardware, we curate enduring
            pieces aligned with international design standards and project timelines.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/china-imports"
              className="inline-flex h-11 items-center gap-2 bg-ink px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent transition-colors"
            >
              Our China Import Model
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact?type=partner"
              className="inline-flex h-11 items-center gap-2 border border-border-strong px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink transition-colors"
            >
              Partner With Us
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-border bg-surface-subtle">
            <Image
              src="/images/showroom/project-villa-living.jpg"
              alt="Contemporary villa interior featuring imported lighting and designer furniture"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mt-20 grid grid-cols-1 gap-8 border-t border-border pt-14 md:grid-cols-3">
        <div className="space-y-2.5">
          <p className="font-mono text-xs text-accent">01 / Direct Factory Access</p>
          <h2 className="font-serif text-2xl font-medium text-ink">Curated Manufacturers</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            We collaborate directly with specialized factories covering lighting, upholstery,
            stonework, cabinetry, and architectural fittings—prioritizing consistency and build
            quality.
          </p>
        </div>
        <div className="space-y-2.5">
          <p className="font-mono text-xs text-accent">02 / End-to-End Sourcing</p>
          <h2 className="font-serif text-2xl font-medium text-ink">Project Coordination</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            From design discovery and material alignment to quality checks, export packing, and
            India freight delivery, every step is managed under a single point of contact.
          </p>
        </div>
        <div className="space-y-2.5">
          <p className="font-mono text-xs text-accent">03 / B2B &amp; Private Clients</p>
          <h2 className="font-serif text-2xl font-medium text-ink">Flexible Scale</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Supporting luxury homeowners, boutique hotels, architects, interior studios, builders,
            and regional distributors with transparent, quotation-based pricing.
          </p>
        </div>
      </section>
    </div>
  );
}
