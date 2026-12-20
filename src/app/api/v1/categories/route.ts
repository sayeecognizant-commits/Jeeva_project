import { getCategories } from "@/services/catalog.service";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function GET() {
  try {
    const result = await getCategories();
    return apiSuccess(result.items);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
