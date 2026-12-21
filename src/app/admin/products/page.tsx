import Link from "next/link";
import Image from "next/image";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/config/env";
import { formatINR } from "@/lib/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { DeleteProductButton } from "./delete-product-button";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <EmptyState
        title="Supabase not configured"
        description="Connect Supabase to manage products and inventory."
      />
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: products } = await admin
    .from("products")
    .select(`
      id, name, slug, sku, price_paise, is_active, is_featured, deleted_at,
      category:categories(name),
      images:product_images(url, is_primary),
      variants:product_variants(id, inventory(quantity_on_hand, quantity_reserved))
    `)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Products</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage catalogue items, variants, pricing (INR), and live inventory.
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary">+ New Product</Button>
        </Link>
      </div>

      {!products || products.length === 0 ? (
        <EmptyState
          title="No products in database"
          description="Create your first product or run supabase/seed.sql for sample workspace items."
          actionLabel="Add Product"
          actionHref="/admin/products/new"
        />
      ) : (
        <div className="overflow-x-auto rounded-[2px] border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-canvas font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((p) => {
                const imgs = (p.images as unknown as Array<{ url: string; is_primary: boolean }>) ?? [];
                const thumb = imgs.find((i) => i.is_primary)?.url ?? imgs[0]?.url;
                const vars =
                  (p.variants as unknown as Array<{
                    inventory: { quantity_on_hand: number; quantity_reserved: number } | Array<{ quantity_on_hand: number; quantity_reserved: number }> | null;
                  }>) ?? [];
                const totalStock = vars.reduce((s, v) => {
                  const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
                  return s + (inv ? Math.max(0, inv.quantity_on_hand - inv.quantity_reserved) : 0);
                }, 0);
                const cat = p.category as unknown as { name: string } | null;

                return (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface-subtle">
                          {thumb && (
                            <Image src={thumb} alt={p.name} fill sizes="44px" className="object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{p.name}</p>
                          <p className="font-mono text-[11px] text-ink-muted">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-ink-secondary">{p.sku}</td>
                    <td className="px-5 py-3 text-xs text-ink-secondary">{cat?.name ?? "—"}</td>
                    <td className="px-5 py-3 font-mono text-xs tabular-nums">{formatINR(p.price_paise)}</td>
                    <td className="px-5 py-3">
                      <Badge variant={totalStock === 0 ? "danger" : totalStock <= 5 ? "warning" : "success"}>
                        {totalStock} units
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={p.is_active ? "default" : "outline"}>
                        {p.is_active ? "Active" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-4">
                        <Link
                          href={`/products/${p.slug}`}
                          className="text-xs font-medium text-accent hover:underline"
                        >
                          View
                        </Link>
                        <DeleteProductButton productId={p.id} productName={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
