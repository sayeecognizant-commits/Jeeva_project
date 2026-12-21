import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SHOWROOM_CATEGORIES } from "@/config/site";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = {
  title: "Collections & Product Categories",
  description:
    "Explore imported chandeliers, designer stools & chairs, marble dining tables, modular sofas, kitchens, architectural finishes, and luxury home décor sourced from China.",
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
      <div className="mt-6 mb-12 max-w-3xl space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
          Complete Showroom Index
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          Collections
        </h1>
        <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
          Seven curated categories of architectural products, luxury furniture, lighting, and
          contemporary interior solutions—sourced directly from leading manufacturers in China.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {SHOWROOM_CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="group flex flex-col overflow-hidden border border-border bg-surface hover:border-border-strong transition-colors"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="font-serif text-2xl font-medium text-ink">{cat.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {cat.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cat.subcategories.slice(0, 4).map((sub) => (
                    <span
                      key={sub}
                      className="border border-border bg-canvas px-2 py-0.5 text-[10px] text-ink-secondary"
                    >
                      {sub}
                    </span>
                  ))}
                  {cat.subcategories.length > 4 && (
                    <span className="px-1.5 py-0.5 text-[10px] text-ink-muted">
                      +{cat.subcategories.length - 4} more
                    </span>
                  )}
                </div>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink group-hover:text-accent">
                Explore Collection <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
