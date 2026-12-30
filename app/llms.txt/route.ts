import { discovery, divisions, products, services, site, works } from "@/lib/content";

export const dynamic = "force-static";

/** The site in plain words for AI assistants (llmstxt.org), made from the same content as its pages. */
export function GET() {
  const link = (title: string, path: string, text: string) => `- [${title}](${site.url}${path}): ${text}`;
  const all = [...services, discovery];
  const body = [
    `# ${site.name}`,
    `> ${site.description}`,
    `Based in ${site.location}. Contact: ${site.email} or ${site.url}/contact`,
    `## Divisions`,
    [link(divisions.studio.name, "/studio", divisions.studio.line), link(divisions.intelligence.name, "/intelligence", divisions.intelligence.line)].join("\n"),
    `## Services`,
    all.map((s) => link(s.title, `/services/${s.slug}`, s.proposition)).join("\n"),
    `## Products`,
    products.map((p) => link(p.name, `/products/${p.slug}`, p.line)).join("\n"),
    `## Case studies`,
    works.filter((w) => w.published).map((w) => link(w.title, `/works/${w.slug}`, w.summary)).join("\n"),
    `## Common questions`,
    [...new Map(all.flatMap((s) => s.faqs).map((f) => [f.q, f])).values()].map((f) => `### ${f.q}\n${f.a}`).join("\n\n"),
  ].join("\n\n");
  return new Response(`${body}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
