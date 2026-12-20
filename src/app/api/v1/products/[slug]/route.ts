import { getProductBySlug } from "@/services/catalog.service";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    if (!product) throw new AppError(404, "NOT_FOUND", "Product not found.");
    return apiSuccess(product);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
