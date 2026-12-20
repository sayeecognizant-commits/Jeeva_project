import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About COREF",
  description: "Industrial design principles behind COREF workspace essentials.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

      <section className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Our Studio · Bengaluru
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Fewer objects. Better tolerances.
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            COREF started with a simple frustration: most workspace accessories sold in India
            either felt disposable or forced awkward compromises around Indian plug standards,
            humid climates, and daily commuting.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            We design modular desk systems, BIS-certified power hardware, and tactile carry
            goods in small, repeatable batches—favouring CNC-milled aluminum, natural cork,
            Merino-blend wool felt, and recycled Cordura nylon over glossy plastics.
          </p>
          <Link href="/shop" className="inline-block pt-2">
            <Button variant="primary">
              Browse Collection <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-border bg-surface-subtle">
            <Image
              src="/images/tempo-walnut-wrist-rest.jpg"
              alt="COREF minimalist workspace design ethos"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mt-20 grid grid-cols-1 gap-8 border-t border-border pt-14 md:grid-cols-3">
        <div>
          <p className="font-mono text-xs text-accent">01 / Materials</p>
          <h2 className="mt-2 text-base font-semibold text-ink">Honest Surfaces</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Every surface ages gracefully—matte bead-blasted anodizing resists fingerprints,
            and zero-VOC oil protects solid walnut touchpoints.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-accent">02 / Engineering</p>
          <h2 className="mt-2 text-base font-semibold text-ink">Built for India</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Wall chargers are engineered for Type-D/M sockets and voltage fluctuations;
            pricing is transparent INR inclusive of GST.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-accent">03 / Platform</p>
          <h2 className="mt-2 text-base font-semibold text-ink">API-First Commerce</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Backed by PostgreSQL Row Level Security, server-verified Razorpay payments, and a
            versioned API designed to power future Android and iOS apps.
          </p>
        </div>
      </section>
    </div>
  );
}
