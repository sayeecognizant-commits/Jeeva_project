import { z } from "zod";
import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAdminAction } from "@/services/audit.service";

const idSchema = z.string().uuid("Invalid product ID.");

function extractStoragePathFromPublicUrl(url: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const path = url.slice(idx + marker.length).split("?")[0];
  return path && path.length > 0 ? path : null;
}

/**
 * Deletes (archives) a product safely by default so historical orders remain intact.
 * Pass `?permanent=true` to hard-delete an unordered product and remove its Storage images.
 */
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const adminUser = await requireAdmin(request);

    const { id: rawId } = await context.params;
    const productId = idSchema.parse(rawId);
    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    const admin = createSupabaseAdminClient();
    const { data: product, error: fetchErr } = await admin
      .from("products")
      .select("id, name, sku, slug")
      .eq("id", productId)
      .maybeSingle();

    if (fetchErr || !product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }

    if (permanent) {
      const { count: orderItemCount } = await admin
        .from("order_items")
        .select("id", { count: "exact", head: true })
        .eq("product_id", productId);

      if ((orderItemCount ?? 0) > 0) {
        throw new AppError(
          409,
          "PRODUCT_HAS_ORDERS",
          "This product is linked to existing orders and cannot be permanently deleted. Archive it instead."
        );
      }

      // Clean up any uploaded images from Supabase Storage best-effort
      const { data: imgs } = await admin
        .from("product_images")
        .select("url, storage_path")
        .eq("product_id", productId);

      const pathsToDelete = (imgs ?? [])
        .map((img) => img.storage_path || extractStoragePathFromPublicUrl(img.url, "products"))
        .filter((p): p is string => Boolean(p));

      if (pathsToDelete.length > 0) {
        await admin.storage.from("products").remove(pathsToDelete).catch(() => {});
      }

      const { error: deleteErr } = await admin.from("products").delete().eq("id", productId);
      if (deleteErr) {
        throw new AppError(500, "PRODUCT_DELETE_FAILED", "Could not delete product.");
      }

      await logAdminAction({
        actorUserId: adminUser.id,
        action: "product.delete",
        entityType: "product",
        entityId: product.id,
        metadata: { name: product.name, sku: product.sku, permanent: true },
        ipAddress: getClientIp(request),
      });

      return apiSuccess({ deleted: true, mode: "permanent", productId: product.id });
    }

    // Soft-archive (default): immediately removes from storefront and admin active list
    const { error: archiveErr } = await admin
      .from("products")
      .update({
        is_active: false,
        deleted_at: new Date().toISOString(),
      })
      .eq("id", productId);

    if (archiveErr) {
      throw new AppError(500, "PRODUCT_ARCHIVE_FAILED", "Could not archive product.");
    }

    await logAdminAction({
      actorUserId: adminUser.id,
      action: "product.archive",
      entityType: "product",
      entityId: product.id,
      metadata: { name: product.name, sku: product.sku, permanent: false },
      ipAddress: getClientIp(request),
    });

    return apiSuccess({ deleted: true, mode: "archived", productId: product.id });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
