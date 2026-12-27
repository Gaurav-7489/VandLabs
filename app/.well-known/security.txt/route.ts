import { site } from "@/lib/content";

/** Where to report a weakness of this site (RFC 9116). It has to expire within a year, so it is written anew every day. */
export const dynamic = "force-static";
export const revalidate = 86400;

export function GET() {
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 180);
  expires.setUTCHours(0, 0, 0, 0);
  return new Response(
    [
      `Contact: mailto:${site.email}`,
      `Expires: ${expires.toISOString()}`,
      "Preferred-Languages: en",
      `Canonical: ${site.url}/.well-known/security.txt`,
      `Policy: ${site.url}/terms#security`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
