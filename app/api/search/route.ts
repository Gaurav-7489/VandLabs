import { NextResponse, after, type NextRequest } from "next/server";
import { z } from "zod";
import { cached } from "@/lib/cache";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { MOST, PAGE, search } from "@/lib/search";
import { LONGEST, tidy } from "@/lib/search-words";

/** An answer is at most a day old: 12 hours in Redis, then 12 on the CDN, in the second half of which it looks for a newer one. /privacy says so too. */
const HOUR = 3600;
const limit = rateLimit("search", 60, 60_000); // 60 searches a minute for one visitor

const asked = z.object({
  q: z.string().transform(tidy).pipe(z.string().min(2, "Type at least two letters.").max(LONGEST, "That is too long to search for.")),
  page: z.coerce.number().int().min(1).max(500).default(1),
  size: z.coerce.number().int().min(1).max(MOST).default(PAGE),
});

const no = (status: number, error: string, headers?: HeadersInit) => NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store", ...headers } });

/**
 * GET /api/search?q=brand&page=2&size=8
 * One page of results, and how many there are in all. An answer is kept by the CDN, then by Redis and this
 * server's memory, so most searches never get as far as being worked out.
 */
export async function GET(req: NextRequest) {
  const query = asked.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!query.success) return no(400, query.error.issues[0].path[0] === "q" ? (req.nextUrl.searchParams.has("q") ? query.error.issues[0].message : "Say what to search for: ?q=…") : `Not a valid ${String(query.error.issues[0].path[0])}.`);

  // both questions go to Redis in one request
  const { q, page, size } = query.data;
  const [turn, found] = await Promise.all([limit(clientIp(req)), cached(`search:${size}:${page}:${q}`, 12 * HOUR, () => search(q, page, size), after)]);
  if (!turn.allowed) return no(429, "That was a lot of searching. Please wait a moment.", { "Retry-After": String(Math.max(1, Math.ceil((turn.resetAt - Date.now()) / 1000))) });

  return NextResponse.json({ ok: true, ...found }, { headers: { "Cache-Control": `public, max-age=300, s-maxage=${6 * HOUR}, stale-while-revalidate=${6 * HOUR}` } });
}
