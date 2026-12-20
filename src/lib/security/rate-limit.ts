import { AppError } from "./errors";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const memoryBuckets = new Map<string, RateLimitBucket>();

export function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local"
  );
}

/**
 * Sliding-window rate limiter supporting Upstash Redis REST in distributed production
 * and an automatic in-memory fallback for local development / single-isolate checks.
 */
export async function enforceRateLimit(
  request: Request,
  scope: string,
  options: { limit: number; windowSeconds: number }
): Promise<void> {
  const ip = getClientIp(request);
  const key = `rl:${scope}:${ip}`;
  const redisUrl = process.env.RATE_LIMIT_REDIS_URL;
  const redisToken = process.env.RATE_LIMIT_REDIS_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const pipeline = [
        ["INCR", key],
        ["EXPIRE", key, String(options.windowSeconds), "NX"],
      ];
      const res = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pipeline),
      });
      if (res.ok) {
        const results = (await res.json()) as Array<{ result?: number }>;
        const count = Number(results[0]?.result ?? 0);
        if (count > options.limit) {
          throw new AppError(
            429,
            "RATE_LIMITED",
            "Too many requests. Please wait a moment and try again."
          );
        }
        return;
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
      // Fail open to memory limiter if Redis is temporarily unreachable
    }
  }

  const now = Date.now();
  const windowMs = options.windowSeconds * 1000;
  const existing = memoryBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (existing.count >= options.limit) {
    throw new AppError(
      429,
      "RATE_LIMITED",
      "Too many requests. Please wait a moment and try again."
    );
  }

  existing.count += 1;
}
