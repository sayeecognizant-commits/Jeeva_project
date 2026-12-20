import "server-only";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CategorySummary, ProductImageView, ProductVariantView, ProductView } from "@/types/domain";
import type { PaginationMeta } from "@/types/api";

export interface CatalogQuery {
  page?: number;
  limit?: number;
  category?: string;
  q?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  sort?: "featured" | "newest" | "price_asc" | "price_desc" | "name_asc";
}

export interface ProductListResult {
  items: ProductView[];
  meta: PaginationMeta;
  configured: boolean;
}

interface RawProductRow {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  sku: string;
  short_description: string;
  description: string;
  specs: Record<string, unknown> | null;
  price_paise: number;
  compare_at_price_paise: number | null;
  tax_rate_bps: number;
  is_active: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  collection_tag: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  category?: { id: string; name: string; slug: string } | null;
  images?: Array<{
    id: string;
    url: string;
    alt_text: string;
    sort_order: number;
    is_primary: boolean;
    variant_id: string | null;
  }>;
  variants?: Array<{
    id: string;
    product_id: string;
    sku: string;
    title: string;
    options: Record<string, unknown> | null;
    price_paise: number;
    compare_at_price_paise: number | null;
    weight_grams: number;
    is_active: boolean;
    sort_order: number;
    inventory?: {
      quantity_on_hand: number;
      quantity_reserved: number;
      low_stock_threshold: number;
      allow_backorder: boolean;
    } | Array<{
      quantity_on_hand: number;
      quantity_reserved: number;
      low_stock_threshold: number;
      allow_backorder: boolean;
    }> | null;
  }>;
}

function mapProduct(row: RawProductRow): ProductView {
  const images: ProductImageView[] = (row.images ?? [])
    .slice()
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
    .map((img) => ({
      id: img.id,
      url: img.url,
      altText: img.alt_text || row.name,
      sortOrder: img.sort_order,
      isPrimary: img.is_primary,
      variantId: img.variant_id,
    }));

  const variants: ProductVariantView[] = (row.variants ?? [])
    .filter((v) => v.is_active)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((v) => {
      const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
      const available = inv ? Math.max(0, inv.quantity_on_hand - inv.quantity_reserved) : 0;
      const options: Record<string, string> = {};
      if (v.options && typeof v.options === "object") {
        for (const [k, val] of Object.entries(v.options)) {
          options[k] = String(val);
        }
      }
      return {
        id: v.id,
        productId: v.product_id,
        sku: v.sku,
        title: v.title,
        options,
        pricePaise: v.price_paise,
        compareAtPricePaise: v.compare_at_price_paise,
        weightGrams: v.weight_grams,
        isActive: v.is_active,
        quantityAvailable: available,
        lowStockThreshold: inv?.low_stock_threshold ?? 5,
        allowBackorder: inv?.allow_backorder ?? false,
      };
    });

  const totalStock = variants.reduce((sum, v) => sum + v.quantityAvailable, 0);
  const inStock = variants.some((v) => v.quantityAvailable > 0 || v.allowBackorder);

  const specs: Record<string, string> = {};
  if (row.specs && typeof row.specs === "object") {
    for (const [k, val] of Object.entries(row.specs)) {
      specs[k] = String(val);
    }
  }

  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category?.name ?? null,
    categorySlug: row.category?.slug ?? null,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    shortDescription: row.short_description,
    description: row.description,
    specs,
    pricePaise: row.price_paise,
    compareAtPricePaise: row.compare_at_price_paise,
    taxRateBps: row.tax_rate_bps,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    isBestSeller: row.is_best_seller,
    isNewArrival: row.is_new_arrival,
    collectionTag: row.collection_tag,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    images,
    variants,
    inStock,
    totalStock,
    createdAt: row.created_at,
  };
}

const PRODUCT_SELECT = `
  id, category_id, name, slug, sku, short_description, description, specs,
  price_paise, compare_at_price_paise, tax_rate_bps, is_active, is_featured,
  is_best_seller, is_new_arrival, collection_tag, seo_title, seo_description, created_at,
  category:categories(id, name, slug),
  images:product_images(id, url, alt_text, sort_order, is_primary, variant_id),
  variants:product_variants(
    id, product_id, sku, title, options, price_paise, compare_at_price_paise,
    weight_grams, is_active, sort_order,
    inventory(quantity_on_hand, quantity_reserved, low_stock_threshold, allow_backorder)
  )
`;

export async function getCategories(): Promise<{ items: CategorySummary[]; configured: boolean }> {
  if (!isSupabaseConfigured()) {
    return { items: [], configured: false };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_url, sort_order, is_active, seo_title, seo_description")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) {
    console.error("[catalog] getCategories failed:", error);
    return { items: [], configured: true };
  }

  return {
    configured: true,
    items: data.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageUrl: c.image_url,
      sortOrder: c.sort_order,
      isActive: c.is_active,
      seoTitle: c.seo_title,
      seoDescription: c.seo_description,
    })),
  };
}

export async function getCategoryBySlug(slug: string): Promise<CategorySummary | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_url, sort_order, is_active, seo_title, seo_description")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    imageUrl: data.image_url,
    sortOrder: data.sort_order,
    isActive: data.is_active,
    seoTitle: data.seo_title,
    seoDescription: data.seo_description,
  };
}

export async function getProducts(query: CatalogQuery = {}): Promise<ProductListResult> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(48, Math.max(1, query.limit ?? 12));
  const emptyMeta: PaginationMeta = { page, limit, total: 0, totalPages: 0, hasMore: false };

  if (!isSupabaseConfigured()) {
    return { items: [], meta: emptyMeta, configured: false };
  }

  const supabase = await createSupabaseServerClient();

  let categoryIdFilter: string | undefined;
  if (query.category) {
    const cat = await getCategoryBySlug(query.category);
    if (!cat) {
      return { items: [], meta: emptyMeta, configured: true };
    }
    categoryIdFilter = cat.id;
  }

  let req = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .eq("is_active", true)
    .is("deleted_at", null);

  if (categoryIdFilter) req = req.eq("category_id", categoryIdFilter);
  if (query.collection) req = req.ilike("collection_tag", query.collection);
  if (query.featured) req = req.eq("is_featured", true);
  if (query.bestSeller) req = req.eq("is_best_seller", true);
  if (query.newArrival) req = req.eq("is_new_arrival", true);
  if (typeof query.minPrice === "number") req = req.gte("price_paise", query.minPrice * 100);
  if (typeof query.maxPrice === "number") req = req.lte("price_paise", query.maxPrice * 100);

  if (query.q && query.q.trim().length > 0) {
    const safeTerm = query.q.trim().replace(/[%,()]/g, " ");
    req = req.or(`name.ilike.%${safeTerm}%,short_description.ilike.%${safeTerm}%,sku.ilike.%${safeTerm}%`);
  }

  switch (query.sort) {
    case "price_asc":
      req = req.order("price_paise", { ascending: true });
      break;
    case "price_desc":
      req = req.order("price_paise", { ascending: false });
      break;
    case "newest":
      req = req.order("created_at", { ascending: false });
      break;
    case "name_asc":
      req = req.order("name", { ascending: true });
      break;
    default:
      req = req.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
      break;
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const { data, count, error } = await req.range(from, to);

  if (error || !data) {
    console.error("[catalog] getProducts failed:", error);
    return { items: [], meta: emptyMeta, configured: true };
  }

  let items = (data as unknown as RawProductRow[]).map(mapProduct);
  if (query.inStock) {
    items = items.filter((p) => p.inStock);
  }

  const total = count ?? items.length;
  const totalPages = Math.ceil(total / limit);

  return {
    configured: true,
    items,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
  };
}

export async function getProductBySlug(slug: string): Promise<ProductView | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !data) return null;
  return mapProduct(data as unknown as RawProductRow);
}

export async function getPublicSiteSettings(): Promise<Record<string, Record<string, unknown>>> {
  if (!isSupabaseConfigured()) return {};
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value")
    .eq("is_public", true);

  const map: Record<string, Record<string, unknown>> = {};
  for (const row of data ?? []) {
    if (row.value && typeof row.value === "object" && !Array.isArray(row.value)) {
      map[row.key] = row.value as Record<string, unknown>;
    }
  }
  return map;
}
