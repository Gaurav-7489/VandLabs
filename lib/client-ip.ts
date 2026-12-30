/**
 * Resolve the caller's IP for rate limiting.
 *
 * Each proxy in front of the app appends the address it received the request from to
 * X-Forwarded-For. Entries on the left are whatever the client sent and can be forged, so
 * the right-most entry (the one added by our edge) is the only one that can be trusted.
 * Using the left-most entry, as before, let any client rotate its IP per request and
 * bypass the rate limit entirely.
 */
export function clientIp(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((h) => h.trim()).filter(Boolean);
    const trusted = hops[hops.length - 1];
    if (trusted) return trusted;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
