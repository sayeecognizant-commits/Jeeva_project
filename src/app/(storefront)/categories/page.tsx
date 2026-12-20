import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getCategories } from "@/services/catalog.service";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Product Categories",
  description: "Browse COREF workspace categories — Desk Systems, Power & Charging, Carry & Sleeves, Input & Audio, and Lighting.",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const { items: categories, configured } = await getCategories();

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />
      <div className="mt-5 mb-10 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Categories</h1>
        <p className="max-w-2xl text-sm text-ink-secondary">
          Explore our modular system of workspace objects grouped by function.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col overflow-hidden rounded-[2px] border border-border bg-surface hover:border-border-strong transition-colors"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-subtle">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-xs text-ink-muted">
                    COREF
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="text-lg font-semibold text-ink">{cat.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {cat.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink group-hover:text-accent">
                  Browse Category <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title={configured ? "No categories published" : "Supabase not configured"}
          description="Categories are fetched directly from PostgreSQL. Configure .env.local and run migrations + seed data."
          actionLabel="Back to Shop"
          actionHref="/shop"
        />
      )}
    </div>
  );
}
