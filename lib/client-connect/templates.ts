import type { Enquiry, TemplateId, Topic } from "./types.ts";

/**
 * The family of documents. All are drawn by the same code (image.ts, pdf.ts); a template says how its document is called,
 * in which order it tells things, and which drawing and which kind of heading it has.
 */
export type Template = {
  /** over the title */
  kicker: string;
  /** VL-<code>-XXXXX */
  code: string;
  /** VandLabs-<file>-<reference>.png */
  file: string;
  /** what is left out here goes at the end, in its natural order */
  order: string[];
  /** headings as an editorial page sets them, or numbered as in a specification */
  head: "editorial" | "technical";
  /** the drawing beside the title (motifs.ts) */
  motif: "rings" | "nodes" | "modules" | "planes" | "frame" | "links" | "days" | "columns";
};

export const TEMPLATES: Record<TemplateId, Template> = {
  studio: { kicker: "Studio creative brief", code: "STU", file: "Creative-Brief", head: "editorial", motif: "rings", order: ["message", "outcome", "wants", "topics", "commercial"] },
  website: { kicker: "Website experience brief", code: "WEB", file: "Website-Brief", head: "editorial", motif: "planes", order: ["topics", "message", "outcome", "wants", "commercial"] },
  software: { kicker: "Software development brief", code: "SFT", file: "Software-Brief", head: "technical", motif: "modules", order: ["topics", "commercial", "message", "wants", "outcome"] },
  intelligence: { kicker: "Intelligence solution brief", code: "INT", file: "Project-Brief", head: "technical", motif: "nodes", order: ["topics", "commercial", "message", "flow", "wants", "outcome"] },
  product: { kicker: "Product demo request", code: "PRD", file: "Product-Enquiry", head: "technical", motif: "frame", order: ["topics", "message", "wants", "outcome"] },
  partnership: { kicker: "Partnership brief", code: "PRT", file: "Partnership-Brief", head: "editorial", motif: "links", order: ["message", "partnership", "outcome", "commercial"] },
  consultation: { kicker: "First conversation", code: "CON", file: "Consultation-Request", head: "editorial", motif: "days", order: ["meeting", "message", "outcome", "topics"] },
  general: { kicker: "Project enquiry", code: "GEN", file: "Project-Enquiry", head: "technical", motif: "columns", order: ["topics", "commercial", "message", "outcome", "wants"] },
};

const OF_SERVICE: Record<string, TemplateId> = {
  "visual-branding": "studio",
  "web-design-development": "website",
  "custom-software": "software",
  "ai-automation": "intelligence",
  "data-intelligence": "intelligence",
};

export function chooseTemplate(e: Pick<Enquiry, "needs" | "division">, topics: Topic[]): TemplateId {
  if (e.needs.includes("partnership")) return "partnership";
  const real = topics.filter((t) => e.needs.includes(t.id) && t.kind !== "other");
  if (!real.length) return e.needs.includes("consultation") ? "consultation" : e.division || "general";
  if (real.every((t) => t.kind === "product")) return "product";
  if (real.some((t) => t.kind === "product")) return "general";
  const kinds = new Set(real.map((t) => OF_SERVICE[t.id] ?? "general"));
  if (kinds.size === 1) return [...kinds][0];
  const sides = new Set(real.map((t) => t.division));
  return sides.size === 1 ? [...sides][0]! : "general";
}

/** No 0, O, 1, I or L: a reference is read out on the phone. */
const SIGNS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** The part of a reference that stays the same while a brief is edited. Made here; nothing is registered anywhere. */
export function makeCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  let code = "";
  while (code.length < 5) for (const b of random(8)) if (b < 248 && code.length < 5) code += SIGNS[b % SIGNS.length];
  return code;
}
export const referenceFor = (t: TemplateId, code: string) => `VL-${TEMPLATES[t].code}-${code}`;
export const fileName = (t: TemplateId, reference: string, kind: "png" | "pdf") => `VandLabs-${TEMPLATES[t].file}-${reference}.${kind}`;
