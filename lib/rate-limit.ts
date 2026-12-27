import { createHash } from "node:crypto";
import { redis } from "./redis.ts";

export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: number };

/** Fixed-window limiter in this server's own memory. */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return function check(key: string, now = Date.now()): RateLimitResult {
    // Opportunistic cleanup to keep memory bounded.
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    }
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      const resetAt = now + windowMs;
      hits.set(key, { count: 1, resetAt });
      return { allowed: true, remaining: limit - 1, resetAt };
    }
    entry.count += 1;
    return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count), resetAt: entry.resetAt };
  };
}

/** Counts one more, starts the window with the first, and says how much of it is left: one step, so no two requests can slip in between. */
const COUNT = `local n = redis.call("INCR", KEYS[1])
if n == 1 then redis.call("PEXPIRE", KEYS[1], ARGV[1]) end
return { n, redis.call("PTTL", KEYS[1]) }`;

/** An address is personal: it is only ever stored as a fingerprint, and that is gone when the window ends. */
const fingerprint = (who: string) => createHash("sha256").update(`${process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ""}|${who}`).digest("base64url").slice(0, 24);

/**
 * The same limiter for all servers together, counted in Redis. While that is not connected, or does not answer,
 * each server counts for itself, which still stops most of what a limit is for.
 */
export function rateLimit(name: string, limit: number, windowMs: number) {
  const own = createRateLimiter(limit, windowMs);
  return async function check(who: string): Promise<RateLimitResult> {
    const now = Date.now();
    const answer = await redis("EVAL", COUNT, 1, `vl:limit:${name}:${fingerprint(who)}`, windowMs);
    if (!Array.isArray(answer)) return own(who, now);
    const [count, left] = answer.map(Number);
    return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt: now + Math.max(0, left) };
  };
}

/** Who is asking, as far as the hosting platform can tell. */
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
