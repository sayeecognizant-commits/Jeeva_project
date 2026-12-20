import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_BUCKETS = new Set(["products", "categories", "branding"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);

    const formData = await request.formData();
    const file = formData.get("file");
    const bucketRaw = String(formData.get("bucket") ?? "products");
    const bucket = ALLOWED_BUCKETS.has(bucketRaw) ? bucketRaw : "products";

    if (!(file instanceof File)) {
      throw new AppError(400, "MISSING_FILE", "Attach an image file.");
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new AppError(400, "INVALID_FILE_TYPE", "Only JPEG, PNG, WebP, or AVIF images are allowed.");
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new AppError(400, "FILE_TOO_LARGE", "Image must be 5 MB or smaller.");
    }

    const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1] ?? "webp";
    const storagePath = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const admin = createSupabaseAdminClient();
    const { error } = await admin.storage.from(bucket).upload(storagePath, bytes, {
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      throw new AppError(500, "UPLOAD_FAILED", error.message);
    }

    const { data: publicData } = admin.storage.from(bucket).getPublicUrl(storagePath);
    return apiSuccess(
      { url: publicData.publicUrl, storagePath, bucket },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
