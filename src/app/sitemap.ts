import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getCategories, getProducts } from "@/services/catalog.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.url;
  const staticPaths = [
    "",
    "/shop",
    "/categories",
    "/about",
    "/contact",
    "/track-order",
    "/policies/privacy",
    "/policies/terms",
    "/policies/shipping",
    "/policies/refunds",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const [{ items: categories }, { items: products }] = await Promise.all([
      getCategories(),
      getProducts({ limit: 48 }),
    ]);

    for (const c of categories) {
      entries.push({
        url: `${base}/categories/${c.slug}`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    for (const p of products) {
      entries.push({
        url: `${base}/products/${p.slug}`,
        lastModified: new Date(p.createdAt),
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
  } catch {
    // Graceful fallback when Supabase isn't connected during initial CI build
  }

  return entries;
}
