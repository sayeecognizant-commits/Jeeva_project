import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logAdminAction } from "@/services/audit.service";
import { rupeesToPaise } from "@/lib/utils/currency";
import { productInputSchema } from "@/validations/catalog";
import type { Json } from "@/types/database";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const adminUser = await requireAdmin(request);
    const body = productInputSchema.parse(await request.json());

    const admin = createSupabaseAdminClient();
    const { data: product, error } = await admin
      .from("products")
      .insert({
        category_id: body.categoryId ?? null,
        name: body.name,
        slug: body.slug,
        sku: body.sku.toUpperCase(),
        short_description: body.shortDescription,
        description: body.description,
        specs: body.specs as Json,
        price_paise: rupeesToPaise(body.priceRupees),
        compare_at_price_paise:
          body.compareAtPriceRupees != null ? rupeesToPaise(body.compareAtPriceRupees) : null,
        tax_rate_bps: body.taxRateBps,
        is_active: body.isActive,
        is_featured: body.isFeatured,
        is_best_seller: body.isBestSeller,
        is_new_arrival: body.isNewArrival,
        collection_tag: body.collectionTag ?? null,
        seo_title: body.seoTitle ?? null,
        seo_description: body.seoDescription ?? null,
      })
      .select("id, slug")
      .single();

    if (error || !product) {
      if (error?.code === "23505") {
        throw new AppError(
          409,
          "DUPLICATE_PRODUCT",
          "A product with this slug or SKU already exists."
        );
      }
      if (error?.code === "23514") {
        throw new AppError(
          400,
          "INVALID_PRODUCT_PRICING",
          "Original / MRP price must be greater than or equal to the selling price."
        );
      }
      throw new AppError(400, "PRODUCT_CREATE_FAILED", "Could not create product.");
    }

    for (const v of body.variants) {
      const { data: createdVar, error: varErr } = await admin
        .from("product_variants")
        .insert({
          product_id: product.id,
          sku: v.sku.toUpperCase(),
          title: v.title,
          options: v.options as Json,
          price_paise: rupeesToPaise(v.priceRupees),
          compare_at_price_paise:
            v.compareAtPriceRupees != null ? rupeesToPaise(v.compareAtPriceRupees) : null,
          weight_grams: v.weightGrams,
          is_active: v.isActive,
          sort_order: v.sortOrder,
        })
        .select("id")
        .single();

      if (varErr || !createdVar) {
        throw new AppError(400, "VARIANT_CREATE_FAILED", varErr?.message ?? "Could not create variant.");
      }

      await admin.from("inventory").insert({
        variant_id: createdVar.id,
        quantity_on_hand: v.quantityOnHand,
        quantity_reserved: 0,
        low_stock_threshold: v.lowStockThreshold,
      });
    }

    if (body.images.length > 0) {
      await admin.from("product_images").insert(
        body.images.map((img, idx) => ({
          product_id: product.id,
          url: img.url,
          storage_path: img.storagePath ?? null,
          alt_text: img.altText || body.name,
          is_primary: img.isPrimary || idx === 0,
          sort_order: img.sortOrder ?? idx,
        }))
      );
    }

    await logAdminAction({
      actorUserId: adminUser.id,
      action: "product.create",
      entityType: "product",
      entityId: product.id,
      metadata: { sku: body.sku, slug: product.slug },
      ipAddress: getClientIp(request),
    });

    return apiSuccess(product, { status: 201 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
