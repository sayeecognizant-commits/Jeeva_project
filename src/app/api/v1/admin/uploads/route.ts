import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_BUCKETS = new Set(["products", "categories", "branding"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

function normalizeMimeType(rawType: string, fileName?: string): string {
  const lower = rawType.trim().toLowerCase();
  if (lower === "image/jpg" || lower === "image/pjpeg") return "image/jpeg";
  if (lower === "image/x-png") return "image/png";
  if (lower && ALLOWED_TYPES.has(lower)) return lower;

  // Fallback for macOS / Safari uploads where file.type can be empty
  const ext = fileName?.split(".").pop()?.trim().toLowerCase();
  if (ext && EXT_TO_MIME[ext]) return EXT_TO_MIME[ext];
  return lower;
}

function isUploadedFileLike(value: unknown): value is {
  arrayBuffer: () => Promise<ArrayBuffer>;
  size: number;
  type: string;
  name?: string;
} {
  return (
    typeof value === "object" &&
    value !== null &&
    "arrayBuffer" in value &&
    typeof (value as { arrayBuffer?: unknown }).arrayBuffer === "function" &&
    "size" in value &&
    typeof (value as { size?: unknown }).size === "number"
  );
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);

    const formData = await request.formData();
    const file = formData.get("file");
    const bucketRaw = String(formData.get("bucket") ?? "products");
    const bucket = ALLOWED_BUCKETS.has(bucketRaw) ? bucketRaw : "products";

    if (!isUploadedFileLike(file)) {
      throw new AppError(400, "MISSING_FILE", "Attach an image file.");
    }

    const mimeType = normalizeMimeType(file.type ?? "", file.name);
    if (!ALLOWED_TYPES.has(mimeType)) {
      throw new AppError(
        400,
        "INVALID_FILE_TYPE",
        `Unsupported image format (${mimeType || "unknown"}). Use JPEG, PNG, WebP, or AVIF.`
      );
    }
    if (file.size <= 0) {
      throw new AppError(400, "EMPTY_FILE", "The selected file appears to be empty.");
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new AppError(
        400,
        "FILE_TOO_LARGE",
        "Image must be 5 MB or smaller. Try compressing or resizing the image."
      );
    }

    const ext = mimeType === "image/jpeg" ? "jpg" : mimeType.split("/")[1] ?? "webp";
    const storagePath = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const admin = createSupabaseAdminClient();
    const { error } = await admin.storage.from(bucket).upload(storagePath, bytes, {
      contentType: mimeType,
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
