import type { Catalogue, Enquiry } from "./types.ts";

const DIVISIONS = { studio: "VandLabs Studio", intelligence: "VandLabs Intelligence" } as const;

/**
 * What a link to /contact says about where the visitor was: ?service=<slug of a service or product>, ?like=<slug of a case
 * study>, ?division=studio|intelligence, ?from=home. Whatever is not in the catalogue is ignored.
 */
export function readContext(q: URLSearchParams, { topics, works }: Catalogue): Partial<Enquiry> {
  const found: Partial<Enquiry> = {};
  const topic = topics.find((t) => t.id === q.get("service")), like = works.find((w) => w.slug === q.get("like")), side = q.get("division");
  if (topic) { found.needs = [topic.id]; found.source = topic.kind === "other" ? "" : `${topic.kind === "product" ? "Product" : "Service"} page, ${topic.title}`; }
  if (like) { found.like = like.slug; found.source = `Case study, ${like.title}`; }
  if (side === "studio" || side === "intelligence") { found.division = side; found.source ||= DIVISIONS[side]; }
  if (q.get("from") === "home") found.source ||= "Home page";
  return found;
}
