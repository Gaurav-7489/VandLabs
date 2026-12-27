export type Said = { slug: string; at: number };
/** A service and the sentences about what goes wrong without it (`problems` in lib/content.ts). */
type Known = { slug: string; problems: string[] };

/** Carries what a visitor marked as familiar to the contact form: /contact?service=custom-software&said=custom-software:0.2,ai-automation:1 */
export function saidLink(services: Known[], marked: Said[]) {
  const found = services.map((s) => ({ slug: s.slug, at: marked.filter((m) => m.slug === s.slug).map((m) => m.at).sort() })).filter((s) => s.at.length);
  if (!found.length) return "/contact";
  const first = found.reduce((a, b) => (b.at.length > a.at.length ? b : a));
  return `/contact?service=${first.slug}&said=${found.map((s) => `${s.slug}:${s.at.join(".")}`).join(",")}`;
}

/** The sentences behind such a link. Anything it does not know is left out. */
export function readSaid(services: Known[], service: string | null, said: string | null) {
  if (!said) return [];
  return said.split(",").flatMap((part) => {
    const [a, b] = part.includes(":") ? part.split(":") : [service ?? "", part];
    const s = services.find((x) => x.slug === a);
    return s ? [...new Set(b.split("."))].flatMap((i) => (/^\d$/.test(i) && s.problems[Number(i)] ? [s.problems[Number(i)]] : [])) : [];
  });
}
