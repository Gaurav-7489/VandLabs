/**
 * Fixed-window in-memory rate limiter.
 *
 * On serverless platforms each instance keeps its own window, so this is a best-effort
 * first line of defence combined with the honeypot and fill-time checks. For strict
 * global limits, back this with a shared store (e.g. Upstash Redis / Vercel KV).
 */
export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: number };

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
