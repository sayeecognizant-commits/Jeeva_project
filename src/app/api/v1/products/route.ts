import { getProducts } from "@/services/catalog.service";
import { productQuerySchema } from "@/validations/catalog";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = productQuerySchema.parse(Object.fromEntries(searchParams.entries()));
    const result = await getProducts({
      page: parsed.page,
      limit: parsed.limit,
      category: parsed.category,
      q: parsed.q,
      collection: parsed.collection,
      minPrice: parsed.minPrice,
      maxPrice: parsed.maxPrice,
      inStock: parsed.inStock === "true",
      featured: parsed.featured === "true",
      bestSeller: parsed.bestSeller === "true",
      newArrival: parsed.newArrival === "true",
      sort: parsed.sort,
    });
    return apiSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
