import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Globe2,
  Layers,
  MessageCircle,
  PackageCheck,
  Ship,
  Sparkles,
  Users,
} from "lucide-react";
import { SHOWROOM_CATEGORIES, buildWhatsAppUrl } from "@/config/site";
import { getProducts } from "@/services/catalog.service";
import { ProductCard } from "@/components/storefront/product-card";
import { EmptyState } from "@/components/ui/states";
import { NewsletterForm } from "@/components/layout/footer";

export const dynamic = "force-dynamic";

const WHY_CHOOSE_US = [
  {
    icon: Ship,
    title: "Direct China Imports",
    description:
      "We source straight from vetted factories across China's premier furniture and lighting hubs, eliminating unnecessary middlemen.",
  },
  {
    icon: Sparkles,
    title: "Premium International Designs",
    description:
      "Curated contemporary and luxury collections shaped by global architectural trends in lighting, seating, marble, and cabinetry.",
  },
  {
    icon: Globe2,
    title: "Competitive Import Pricing",
    description:
      "Direct factory procurement enables compelling value on residential, commercial, and large-volume project orders.",
  },
  {
    icon: Layers,
    title: "Wide Product Selection",
    description:
      "From crystal chandeliers and modular sofas to custom kitchens, architectural stone cladding, and door hardware under one roof.",
  },
  {
    icon: PackageCheck,
    title: "Bulk & Project-Based Orders",
    description:
      "Consolidated container sourcing, finish coordination, and flexible supply tailored to villas, hotels, and multi-unit developments.",
  },
  {
    icon: Users,
    title: "Architect & Designer Support",
    description:
      "Dedicated quotation assistance, finish reference sharing, and custom sizing coordination for studios and builders.",
  },
];

const IMPORT_STEPS = [
  {
    num: "01",
    title: "Discover Products",
    description:
      "Browse our curated architectural, lighting, and furniture categories or share your design references and BOQ.",
  },
  {
    num: "02",
    title: "Select Designs",
    description:
      "Finalize styles, dimensions, finishes, and quantities with our sourcing specialists for your space or project.",
  },
  {
    num: "03",
    title: "Direct Factory Sourcing",
    description:
      "We procure directly from specialist manufacturers in China matching your approved specifications and budget.",
  },
  {
    num: "04",
    title: "Quality Inspection & Shipping",
    description:
      "Goods undergo pre-dispatch inspection, protective export crating, consolidation, and sea or air freight handling.",
  },
  {
    num: "05",
    title: "Delivery in India",
    description:
      "Customs clearance coordination and reliable delivery to your residence, showroom, or project site across India.",
  },
];

const PROJECT_INSPIRATIONS = [
  {
    title: "Boutique Hospitality Lobbies",
    sector: "Hotels & Resorts",
    description: "Monumental chandeliers, fluted stone cladding, and sculptural lounge seating.",
    image: "/images/showroom/project-hotel-lobby.jpg",
    span: "lg:col-span-7",
  },
  {
    title: "Contemporary Private Villas",
    sector: "Luxury Residential",
    description: "Open-plan living suites uniting modular sofas, marble dining, and linear lighting.",
    image: "/images/showroom/project-villa-living.jpg",
    span: "lg:col-span-5",
  },
  {
    title: "Architectural Kitchens & Dining",
    sector: "Custom Interiors",
    description: "Waterfall stone islands, matte cabinetry, and tailored dining environments.",
    image: "/images/showroom/cat-kitchens.jpg",
    span: "lg:col-span-5",
  },
  {
    title: "Signature Dining & Executive Spaces",
    sector: "Commercial & Residential",
    description: "Sculptural Calacatta dining tables paired with refined architectural seating.",
    image: "/images/showroom/cat-tables.jpg",
    span: "lg:col-span-7",
  },
];

const TARGET_PARTNERS = [
  "Architects",
  "Interior Designers",
  "Builders & Developers",
  "Hotels & Resorts",
  "Commercial Spaces",
  "Real Estate Developers",
  "Luxury Homeowners",
  "Dealers & Distributors",
];

export default async function HomePage() {
  const featuredRes = await getProducts({ limit: 8, sort: "featured" });
  const featuredProducts = featuredRes.items;

  return (
    <div>
      {/* 1. Full-Width Luxury Interior Hero Banner */}
      <section className="relative min-h-[78vh] w-full overflow-hidden bg-surface-inverse text-ink-inverse flex items-end">
        <Image
          src="/images/showroom/hero-interior.jpg"
          alt="Luxury contemporary living room with sculptural chandelier, marble coffee table, and curved ivory sectional sofa"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/88 via-ink/45 to-ink/25" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="max-w-3xl space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 border border-accent/60 bg-ink/45 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-inverse/95">
                International Designs · Direct Imports from China to India
              </span>
            </div>

            <h1 className="font-serif text-4xl font-medium leading-[1.06] tracking-[-0.01em] text-ink-inverse sm:text-6xl lg:text-[68px]">
              Redefining Spaces Through Global Design.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-inverse/85 sm:text-lg">
              Discover exceptional architectural products, luxury furniture and contemporary
              interior solutions, directly sourced from leading manufacturers in China and
              brought to India.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex h-12 items-center justify-center gap-2 bg-accent px-7 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:bg-ink-inverse transition-colors"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact?type=quote"
                className="inline-flex h-12 items-center justify-center gap-2 border border-ink-inverse/60 bg-ink/35 px-7 text-xs font-medium uppercase tracking-[0.14em] text-ink-inverse backdrop-blur-sm hover:bg-ink-inverse hover:text-ink transition-colors"
              >
                Request a Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Positioning Ribbon */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-border px-4 text-center sm:grid-cols-4 sm:px-6 lg:px-10">
          {[
            "Direct Factory Sourcing from China",
            "Exclusive Designs for Modern Living",
            "Residential & Commercial Supply",
            "Competitive Import Pricing",
          ].map((item) => (
            <div key={item} className="px-3 py-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-secondary sm:text-[11px]">
                {item}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Featured Product Categories (All 7 Showroom Categories) */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              Collections · 01
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl">
              Curated Product Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:text-accent transition-colors shrink-0"
          >
            View All 7 Categories <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWROOM_CATEGORIES.map((cat, idx) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className={`group relative flex aspect-[3/4] flex-col justify-end overflow-hidden border border-border bg-surface-subtle p-6 ${
                idx === 0 ? "sm:col-span-2 lg:col-span-2 lg:aspect-[16/10]" : "lg:aspect-[3/4]"
              }`}
            >
              <Image
                src={cat.image}
                alt={`${cat.name} — imported luxury interior collection`}
                fill
                sizes={idx === 0 ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 640px) 100vw, 25vw"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/82 via-ink/20 to-transparent" />
              <div className="relative z-10 text-ink-inverse">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                  0{idx + 1}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium tracking-tight">
                  {cat.shortName}
                </h3>
                <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-inverse/85 group-hover:text-accent transition-colors">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending & Featured Products (Enquiry-Driven, Zero Fabricated Prices) */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                Showroom Selection · 02
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl">
                Featured Architectural Pieces
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-secondary">
                All pieces are quoted directly based on dimensions, finishes, and order volume —
                no inflated showroom markups.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:text-accent transition-colors shrink-0"
            >
              Browse Full Catalogue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState
                title="Showroom catalogue is ready to populate"
                description="Add your chandeliers, furniture, kitchens, and architectural products from the Admin Dashboard (or run supabase/migrations/0005_architecture_showroom_seed.sql) to display them dynamically here."
                actionLabel="Open Admin Products"
                actionHref="/admin/products"
              />
            </div>
          )}
        </div>
      </section>

      {/* 4. About Our Business — Direct China-to-India Sourcing */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              Direct Sourcing Model · 03
            </p>
            <h2 className="font-serif text-3xl font-medium leading-[1.12] text-ink sm:text-5xl">
              From Specialist Factories in China to Landmark Spaces in India.
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              COREF operates as a dedicated architectural products and luxury furniture sourcing
              partner—not a conventional retail store. We connect Indian architects, designers,
              developers, hotels, and discerning homeowners directly with leading manufacturers
              across China.
            </p>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Every specification is curated around international design standards, finish
              harmony, project schedules, and import logistics—bringing global trends directly to
              your doorstep in India.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/china-imports"
                className="inline-flex h-11 items-center gap-2 bg-ink px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink-inverse hover:bg-accent transition-colors"
              >
                Explore China Imports
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex h-11 items-center gap-2 border border-border-strong px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink transition-colors"
              >
                About COREF
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-surface p-6">
              <Image
                src="/images/hero-shipping.jpg"
                alt="Direct shipping route from manufacturers in China to India"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="border-y border-border bg-surface-subtle/70">
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              Why Partner With COREF · 04
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl">
              Built for Design Excellence &amp; Commercial Reliability
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border border-border bg-surface p-7 space-y-3"
                >
                  <Icon className="h-5 w-5 text-accent" strokeWidth={1.6} />
                  <h3 className="font-serif text-2xl font-medium text-ink">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Our Import Process */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              How It Works · 05
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl">
              Our Import Process
            </h2>
          </div>
          <Link
            href="/china-imports"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:text-accent shrink-0"
          >
            Detailed Sourcing Guide <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          {IMPORT_STEPS.map((step) => (
            <div
              key={step.num}
              className="flex flex-col border-t-2 border-border-strong pt-5 hover:border-accent transition-colors"
            >
              <span className="font-mono text-xs font-semibold text-accent">{step.num}</span>
              <h3 className="mt-3 font-serif text-xl font-medium text-ink">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Projects & Inspirations */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                Spaces &amp; Applications · 06
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl">
                Projects &amp; Inspirations
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:text-accent shrink-0"
            >
              Explore Inspirations <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {PROJECT_INSPIRATIONS.map((proj) => (
              <Link
                key={proj.title}
                href="/projects"
                className={`group relative flex aspect-[16/10] flex-col justify-end overflow-hidden border border-border bg-surface-subtle p-7 ${proj.span}`}
              >
                <Image
                  src={proj.image}
                  alt={proj.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                <div className="relative z-10 text-ink-inverse max-w-md">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                    {proj.sector}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-medium sm:text-3xl">
                    {proj.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-inverse/80">
                    {proj.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. B2B & Bulk Enquiry Section */}
      <section className="bg-surface-inverse text-ink-inverse">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              <Building2 className="h-4 w-4" />
              Trade, Project &amp; Wholesale Collaboration
            </div>
            <h2 className="font-serif text-3xl font-medium leading-[1.12] sm:text-5xl">
              Transforming Residential &amp; Commercial Spaces Together.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-inverse/80 sm:text-base">
              Share your architectural drawings, BOQ lists, or showroom requirements. We support
              bulk sourcing, custom finishes, factory coordination, and consolidated India
              delivery for studios, developers, hotels, and furniture distributors.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {TARGET_PARTNERS.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 border border-ink-inverse/20 px-3 py-1.5 text-xs text-ink-inverse/85"
                >
                  <CheckCircle2 className="h-3 w-3 text-accent" />
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
            <Link
              href="/contact?type=partner"
              className="inline-flex h-12 w-full sm:w-auto lg:w-64 items-center justify-center gap-2 bg-accent px-7 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:bg-ink-inverse transition-colors"
            >
              Partner With Us
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={buildWhatsAppUrl(
                "Hello COREF, I am reaching out regarding a B2B / project sourcing partnership."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full sm:w-auto lg:w-64 items-center justify-center gap-2 border border-ink-inverse/40 px-7 text-xs font-medium uppercase tracking-[0.14em] text-ink-inverse hover:border-accent hover:text-accent transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* 9. Honest Partner Feedback Note (Zero Fabricated Testimonials) */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-col items-center justify-between gap-6 border border-border bg-surface px-8 py-12 text-center md:flex-row md:text-left">
          <div className="max-w-xl space-y-2">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              <Compass className="h-4 w-4" />
              Client &amp; Studio Reviews
            </p>
            <h2 className="font-serif text-3xl font-medium text-ink">
              Verified project stories published as deliveries complete.
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              We publish only genuine client and architect feedback from completed COREF
              installations. Have you worked with us on a residential or hospitality project?
            </p>
          </div>
          <Link
            href="/contact?type=general"
            className="inline-flex h-11 shrink-0 items-center gap-2 border border-border-strong bg-canvas px-6 text-xs font-medium uppercase tracking-[0.12em] text-ink hover:border-ink transition-colors"
          >
            Share Your Experience
          </Link>
        </div>
      </section>

      {/* Newsletter / Catalogue Dispatches */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            Showroom Dispatches
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Receive new imported collections &amp; lookbooks.
          </h2>
          <p className="mt-3 text-sm text-ink-secondary">
            Seasonal releases across lighting, furniture, modular kitchens, and architectural
            finishes—straight to your studio inbox.
          </p>
          <div className="mt-7">
            <NewsletterForm variant="section" />
          </div>
        </div>
      </section>
    </div>
  );
}
