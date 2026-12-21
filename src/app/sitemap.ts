import type { MetadataRoute } from "next";
import { SITE_CONFIG, SHOWROOM_CATEGORIES } from "@/config/site";
import { getProducts } from "@/services/catalog.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.url;
  const staticPaths = [
    "",
    "/about",
    "/shop",
    "/categories",
    "/projects",
    "/china-imports",
    "/contact",
    "/policies/privacy",
    "/policies/terms",
    "/policies/shipping",
    "/policies/refunds",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  for (const cat of SHOWROOM_CATEGORIES) {
    entries.push({
      url: `${base}/categories/${cat.slug}`,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  try {
    const { items: products } = await getProducts({ limit: 48 });
    for (const p of products) {
      entries.push({
        url: `${base}/products/${p.slug}`,
        lastModified: new Date(p.createdAt),
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
  } catch {
    // Graceful fallback when Supabase isn't reachable during build
  }

  return entries;
}
