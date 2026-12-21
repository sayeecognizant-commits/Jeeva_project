import { z } from "zod";
import { requireAdmin } from "@/lib/security/auth-guard";
import { assertSameOrigin } from "@/lib/security/csrf";
import { apiErrorResponse, apiSuccess, AppError } from "@/lib/security/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

const requestSchema = z.object({
  bucket: z.enum(["products", "categories", "branding"]).default("products"),
  fileName: z.string().trim().min(1).max(200),
  contentType: z.string().trim().max(100).default(""),
  sizeBytes: z.number().int().positive().max(MAX_SIZE_BYTES, "Image must be 5 MB or smaller."),
});

function normalizeMimeType(rawType: string, fileName: string): string {
  const lower = rawType.trim().toLowerCase();
  if (lower === "image/jpg" || lower === "image/pjpeg") return "image/jpeg";
  if (lower === "image/x-png") return "image/png";
  if (lower && ALLOWED_TYPES.has(lower)) return lower;

  const ext = fileName.split(".").pop()?.trim().toLowerCase();
  if (ext && EXT_TO_MIME[ext]) return EXT_TO_MIME[ext];
  return lower;
}

/**
 * Generates a short-lived Supabase Storage signed upload URL after verifying admin role.
 * The browser PUTs the binary directly to Supabase Storage, bypassing Cloudflare Worker
 * multipart/form-data buffering limits and Safari/macOS HTTP/3 upload stalls.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdmin(request);

    const body = requestSchema.parse(await request.json());
    const mimeType = normalizeMimeType(body.contentType, body.fileName);

    if (!ALLOWED_TYPES.has(mimeType)) {
      throw new AppError(
        400,
        "INVALID_FILE_TYPE",
        `Unsupported image format (${mimeType || "unknown"}). Use JPEG, PNG, WebP, or AVIF.`
      );
    }

    const ext = mimeType === "image/jpeg" ? "jpg" : mimeType.split("/")[1] ?? "webp";
    const storagePath = `${Date.now()}-${crypto.randomUUID()}.${ext}`;

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.storage
      .from(body.bucket)
      .createSignedUploadUrl(storagePath);

    if (error || !data?.signedUrl) {
      throw new AppError(
        500,
        "SIGNED_URL_FAILED",
        error?.message ?? "Could not prepare image upload URL."
      );
    }

    const { data: publicData } = admin.storage.from(body.bucket).getPublicUrl(storagePath);

    return apiSuccess(
      {
        signedUrl: data.signedUrl,
        token: data.token,
        storagePath,
        contentType: mimeType,
        publicUrl: publicData.publicUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
