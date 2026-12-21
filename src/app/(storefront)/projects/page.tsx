import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = {
  title: "Projects & Inspirations",
  description:
    "Explore architectural interior inspirations across luxury residences, boutique hotels, villas, dining rooms, and commercial spaces furnished with direct imports from China.",
};

const SPACES = [
  {
    sector: "Hotels & Resorts",
    title: "Grand Hospitality Lobbies",
    description:
      "Soaring crystal and champagne-gold chandeliers, honed marble reception desks, fluted travertine columns, and curved lounge seating engineered for lasting guest impressions.",
    image: "/images/showroom/project-hotel-lobby.jpg",
    categories: ["Chandeliers & Lighting", "Sofas", "Architectural Products"],
  },
  {
    sector: "Luxury Residential",
    title: "Open-Plan Private Villas",
    description:
      "Seamless living and dining compositions pairing low-profile modular sectionals, Calacatta dining tables, upholstered chairs, and linear architectural lighting.",
    image: "/images/showroom/project-villa-living.jpg",
    categories: ["Sofas", "Tables", "Chandeliers & Lighting"],
  },
  {
    sector: "Custom Culinary Spaces",
    title: "Contemporary Modular Kitchens",
    description:
      "Architectural waterfall marble islands, handleless charcoal and fluted oak cabinetry, intelligent storage modules, and warm suspended pendant lighting.",
    image: "/images/showroom/cat-kitchens.jpg",
    categories: ["Modular Kitchens", "Chandeliers & Lighting"],
  },
  {
    sector: "Dining & Executive Suites",
    title: "Sculptural Marble Dining Rooms",
    description:
      "Statement stone dining tables complemented by curved boucle chairs and minimalist warm plaster walls for residences, restaurants, and boardrooms.",
    image: "/images/showroom/cat-tables.jpg",
    categories: ["Tables", "Stools & Chairs"],
  },
  {
    sector: "Boutique Lounges & Showrooms",
    title: "Designer Seating Vignettes",
    description:
      "Tactile lounge armchairs, leather and brushed-brass bar stools, and timeless natural stone backdrops curated for hospitality bars and retail galleries.",
    image: "/images/showroom/cat-stools-chairs.jpg",
    categories: ["Stools & Chairs", "Home Décor"],
  },
  {
    sector: "Architectural Interiors",
    title: "Surfaces, Partitions & Hardware",
    description:
      "Fluted travertine wall cladding, smoked glass and champagne-brass room dividers, decorative wall panels, and sculpted solid metal door levers.",
    image: "/images/showroom/cat-architectural.jpg",
    categories: ["Architectural Products"],
  },
];

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />

      <div className="mt-6 max-w-3xl space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
          Spaces &amp; Concept Gallery
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          Projects &amp; Inspirations
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
          Visual references illustrating how imported chandeliers, designer furniture, modular
          kitchens, and architectural finishes come together across residential, hospitality, and
          commercial environments.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
        {SPACES.map((space) => (
          <article
            key={space.title}
            className="flex flex-col overflow-hidden border border-border bg-surface"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-subtle">
              <Image
                src={space.image}
                alt={space.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-7">
              <div className="space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                  {space.sector}
                </p>
                <h2 className="font-serif text-2xl font-medium text-ink sm:text-3xl">
                  {space.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {space.description}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {space.categories.map((cat) => (
                    <span
                      key={cat}
                      className="border border-border bg-canvas px-2.5 py-1 font-mono text-[10px] text-ink-secondary"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/contact?type=quote&category=${encodeURIComponent(space.categories[0] ?? "")}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em] text-ink hover:text-accent"
                >
                  Enquire for Project <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-16 border border-border bg-surface-inverse p-10 text-center text-ink-inverse sm:p-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
          Planning a Villa, Hotel, or Office?
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">
          Share your drawings or BOQ for tailored sourcing options.
        </h2>
        <Link
          href="/contact?type=partner"
          className="mt-7 inline-flex h-12 items-center gap-2 bg-accent px-8 text-xs font-medium uppercase tracking-[0.14em] text-ink hover:bg-ink-inverse transition-colors"
        >
          Partner With Us <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
