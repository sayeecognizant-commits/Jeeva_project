import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Truck, Cpu, Sparkles, Database } from "lucide-react";
import { getCategories, getProducts } from "@/services/catalog.service";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { NewsletterForm } from "@/components/layout/footer";

export const dynamic = "force-dynamic";

const COLLECTIONS = [
  {
    tag: "Monolith",
    title: "Monolith Series",
    description: "Machined aluminum stands, acoustic wool mats, and weighted docks for permanent desks.",
    image: "/images/mono-felt-desk-mat.jpg",
  },
  {
    tag: "Transit",
    title: "Transit Series",
    description: "BIS-certified GaN power and recycled Cordura sleeves engineered for hybrid workdays.",
    image: "/images/vault-tech-organizer.jpg",
  },
  {
    tag: "Studio",
    title: "Studio Series",
    description: "High-CRI asymmetric lighting and solid American walnut touchpoints for long sessions.",
    image: "/images/luma-monitor-light.jpg",
  },
];

// Clearly labelled sample content for layout preview only.
const SAMPLE_TESTIMONIALS = [
  {
    quote:
      "The aluminum stand feels machined to a fraction of a millimetre. Cleared half my desk clutter on day one.",
    author: "Rohan K.",
    city: "Bengaluru",
    role: "Product Designer",
  },
  {
    quote:
      "Finally a 100W GaN charger with proper Indian pins that doesn't sag out of wall sockets during travel.",
    author: "Ananya M.",
    city: "Mumbai",
    role: "Staff Engineer",
  },
  {
    quote:
      "Quiet acoustics on the felt mat and glare-free light from the monitor bar. Thoughtfully packed and delivered fast.",
    author: "Vikram S.",
    city: "Hyderabad",
    role: "Creative Director",
  },
];

export default async function HomePage() {
  const [categoriesRes, bestSellersRes, newArrivalsRes] = await Promise.all([
    getCategories(),
    getProducts({ bestSeller: true, limit: 4 }),
    getProducts({ newArrival: true, limit: 4 }),
  ]);

  const dbConnected = categoriesRes.configured;
  const categories = categoriesRes.items.slice(0, 6);
  const bestSellers = bestSellersRes.items;
  const newArrivals = newArrivalsRes.items;

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-border bg-canvas">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 border border-border-strong bg-surface px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-secondary">
                Workspace Hardware · Designed in India
              </span>
            </div>
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[56px]">
              Precision objects for focused work.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-ink-secondary">
              Architectural desk systems, BIS-certified GaN charging, and tactile carry
              essentials built from anodized aluminum, Merino wool felt, and recycled Cordura.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/shop">
                <Button variant="primary" size="lg">
                  Explore Collection
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/categories">
                <Button variant="outline" size="lg">
                  Browse Categories
                </Button>
              </Link>
            </div>
            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs">
              <div>
                <dt className="font-mono uppercase tracking-[0.1em] text-ink-muted">Shipping</dt>
                <dd className="mt-1 font-medium text-ink">Free ₹2,999+</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-[0.1em] text-ink-muted">Warranty</dt>
                <dd className="mt-1 font-medium text-ink">12 Months</dd>
              </div>
              <div>
                <dt className="font-mono uppercase tracking-[0.1em] text-ink-muted">Pricing</dt>
                <dd className="mt-1 font-medium text-ink">INR · GST Incl.</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-border bg-surface-subtle lg:aspect-[5/4]">
              <Image
                src="/images/hero-workspace.jpg"
                alt="Minimalist COREF workspace setup with felt desk mat and aluminum hardware"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Setup notice when Supabase credentials are not yet configured */}
      {!dbConnected && (
        <section className="border-b border-border bg-accent-soft/70">
          <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <p className="text-xs leading-relaxed text-ink">
                <strong>Database connection pending:</strong> Catalogue data is never hardcoded.
                Connect your Supabase project in <code className="font-mono">.env.local</code> and
                run the migrations plus <code className="font-mono">supabase/seed.sql</code> to
                populate live categories and products.
              </p>
            </div>
            <Link
              href="/about"
              className="shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-accent underline underline-offset-4"
            >
              View Architecture
            </Link>
          </div>
        </section>
      )}

      {/* 2. Featured Categories */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Index 01
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:text-accent transition-colors shrink-0"
          >
            All Categories <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[2px] border border-border bg-surface-subtle p-5"
              >
                {cat.imageUrl && (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
                <div className="relative z-10 text-ink-inverse">
                  <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                    {cat.name}
                  </h3>
                  <span className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-inverse/80 group-hover:text-ink-inverse">
                    Explore <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No categories loaded yet"
              description="Once Supabase migrations and seed data are applied, your active storefront categories will appear here dynamically."
              actionLabel="Browse Shop"
              actionHref="/shop"
            />
          </div>
        )}
      </section>

      {/* 3. Best-Selling Products */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex items-end justify-between gap-4 border-b border-border pb-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                Index 02
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?sort=featured"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:text-accent transition-colors shrink-0"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {bestSellers.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="Best-selling products load from PostgreSQL"
                description="Mark products as best sellers in the Admin Dashboard (or run supabase/seed.sql) to feature them here."
                actionLabel="Open Admin"
                actionHref="/admin/products"
              />
            </div>
          )}
        </div>
      </section>

      {/* 4. Featured Collections */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="border-b border-border pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Index 03
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Curated Series
          </h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.tag}
              href={`/shop?collection=${encodeURIComponent(col.tag)}`}
              className="group flex flex-col overflow-hidden rounded-[2px] border border-border bg-surface transition-colors hover:border-border-strong"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-subtle">
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="text-lg font-semibold text-ink">{col.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {col.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink group-hover:text-accent">
                  Shop {col.tag} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Promotional Banner */}
      <section className="border-y border-border bg-surface-inverse text-ink-inverse">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8 space-y-3">
            <Badge variant="outline" className="border-ink-inverse/30 text-ink-inverse/90">
              First Order Dispatch
            </Badge>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Save 10% on your first workspace upgrade with code{" "}
              <span className="font-mono text-[#D6B484]">COREF10</span>
            </h2>
            <p className="max-w-xl text-sm text-ink-inverse/75">
              Valid on orders above ₹1,999 (up to ₹750 off). Every price shown is inclusive of
              GST, with complimentary express delivery across India above ₹2,999.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link href="/shop">
              <Button variant="accent" size="lg">
                Shop Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. New Arrivals */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Index 04
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-ink hover:text-accent transition-colors shrink-0"
          >
            See Latest <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {newArrivals.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No new arrivals published yet"
              description="Newly released products marked as New Arrivals in PostgreSQL will display automatically here."
              actionLabel="Browse Catalogue"
              actionHref="/shop"
            />
          </div>
        )}
      </section>

      {/* 7. Brand Pillars */}
      <section className="border-y border-border bg-surface-subtle/60">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2.5">
              <Cpu className="h-5 w-5 text-accent" strokeWidth={1.6} />
              <h3 className="text-sm font-semibold text-ink">Engineered Tolerances</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Bead-blasted aluminum, reinforced polymers, and BIS-certified power electronics.
              </p>
            </div>
            <div className="space-y-2.5">
              <Truck className="h-5 w-5 text-accent" strokeWidth={1.6} />
              <h3 className="text-sm font-semibold text-ink">Pan-India Express</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Dispatched within 24–48 business hours with full tracking to 19,000+ PIN codes.
              </p>
            </div>
            <div className="space-y-2.5">
              <ShieldCheck className="h-5 w-5 text-accent" strokeWidth={1.6} />
              <h3 className="text-sm font-semibold text-ink">Verified Razorpay Checkout</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                UPI, Cards, Netbanking, and Wallets with server-side signature verification.
              </p>
            </div>
            <div className="space-y-2.5">
              <Sparkles className="h-5 w-5 text-accent" strokeWidth={1.6} />
              <h3 className="text-sm font-semibold text-ink">Built to Last</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Replaceable components, plastic-free packaging, and straightforward 1-year warranty.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials (Explicitly labelled sample content) */}
      <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
              Community Notes
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
              In Everyday Studios
            </h2>
          </div>
          <Badge variant="outline">Sample Content — Replace with Verified Reviews</Badge>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <figure
              key={t.author}
              className="flex flex-col justify-between rounded-[2px] border border-border bg-surface p-6"
            >
              <blockquote className="text-sm leading-relaxed text-ink">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4 text-xs">
                <p className="font-semibold text-ink">{t.author}</p>
                <p className="mt-0.5 text-ink-muted">
                  {t.role} · {t.city}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 9. Newsletter Subscription */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            Dispatches
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Quiet updates, only when we ship something worth owning.
          </h2>
          <p className="mt-3 text-sm text-ink-secondary">
            Early access to small-batch finishes, desk setup notes, and hardware restocks.
          </p>
          <div className="mt-7">
            <NewsletterForm variant="section" />
          </div>
        </div>
      </section>
    </div>
  );
}
