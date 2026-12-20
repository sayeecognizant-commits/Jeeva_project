import { requireAdmin } from "@/lib/security/auth-guard";
import { getAdminMetrics } from "@/services/admin.service";
import { apiErrorResponse, apiSuccess } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const metrics = await getAdminMetrics();
    return apiSuccess(metrics);
  } catch (err) {
    return apiErrorResponse(err);
  }
}
