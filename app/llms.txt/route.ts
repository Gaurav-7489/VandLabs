import { services, site, works } from "@/lib/content";

/**
 * /llms.txt: a plain-text summary of the site for language models and answer engines
 * (see https://llmstxt.org). Generated from the same content source as the pages, so it
 * cannot drift from what visitors see.
 */
export const dynamic = "force-static";

export function GET() {
  const studio = services.filter((s) => s.division === "studio");
  const intelligence = services.filter((s) => s.division === "intelligence");
  const published = works.filter((w) => w.published);

  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${site.url}${path})${note ? `: ${note}` : ""}`;

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `VandLabs (legal name: ${site.legalName}) runs two divisions. VandLabs Studio builds brand systems, websites and digital platforms. VandLabs Intelligence builds AI engineering, automation and data systems. The company is based in ${site.location}.`,
    "",
    `Contact: ${site.email} · ${site.url}/contact`,
    "",
    "## Studio",
    "",
    ...studio.map((s) => link(s.title, `/services/${s.slug}`, s.short)),
    "",
    "## Intelligence",
    "",
    ...intelligence.map((s) => link(s.title, `/services/${s.slug}`, s.short)),
    "",
    "## Selected work",
    "",
    ...published.map((w) => link(w.title, `/works/${w.slug}`, w.summary.split(". ")[0])),
    "",
    "## Company",
    "",
    link("Home", "/"),
    link("Studio", "/studio", "the Studio division"),
    link("Intelligence", "/intelligence", "the Intelligence division"),
    link("Services", "/services", "all capabilities"),
    link("Work", "/works", "all case studies"),
    link("About", "/about", "how VandLabs approaches business problems"),
    link("Contact", "/contact", "start a project or enquiry"),
    "",
    "## Policies",
    "",
    link("Privacy Policy", "/privacy"),
    link("Terms of Use", "/terms"),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
