import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiError, ApiSuccess, PaginationMeta } from "@/types/api";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function apiSuccess<T>(
  data: T,
  options?: { status?: number; meta?: PaginationMeta; headers?: HeadersInit }
): NextResponse<ApiSuccess<T>> {
  return NextResponse.json(
    {
      ok: true,
      data,
      ...(options?.meta ? { meta: options.meta } : {}),
    },
    { status: options?.status ?? 200, headers: options?.headers }
  );
}

export function apiErrorResponse(error: unknown): NextResponse<ApiError> {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const path = issue.path.join(".") || "_root";
      fieldErrors[path] = [...(fieldErrors[path] ?? []), issue.message];
    }
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the highlighted fields.",
          details: fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  // Never leak stack traces, SQL errors, or secrets to clients.
  console.error("[api] Unhandled error:", error);
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again shortly.",
      },
    },
    { status: 500 }
  );
}
