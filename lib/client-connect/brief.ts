import { channels } from "../channels.ts";
import { COUNTRIES } from "./countries.ts";
import { budgetText } from "./money.ts";
import { QUESTIONS, type Question } from "./questions.ts";
import { chooseTemplate, referenceFor, TEMPLATES } from "./templates.ts";
import type { Block, Brief, Catalogue, Enquiry, Section, TemplateId, Topic } from "./types.ts";
import { clean } from "./validation.ts";

export const DISCLAIMER = "Requirements as provided by the client. Not a quotation, an approved scope, a confirmed project or a contract.";

/** The questions for what was chosen: each once, and only those that make sense with the answers so far. */
export function questionsFor(e: Pick<Enquiry, "needs" | "answers" | "wants">, topics: Topic[]): { topic: Topic; questions: Question[] }[] {
  const asked = new Set<string>();
  return topics.filter((t) => e.needs.includes(t.id)).flatMap((topic) => {
    const questions = (QUESTIONS[topic.kind === "product" ? "product" : topic.id] ?? []).filter((q) => !asked.has(q.id) && (!q.when || q.when(e.answers, e.wants)));
    questions.forEach((q) => asked.add(q.id));
    return questions.length ? [{ topic, questions }] : [];
  });
}

/** "a, b and c"; only commas where a name has an "and" of its own. */
const list = (words: string[]) => (words.length < 2 || words.some((w) => / and /.test(w)) ? words.join(", ") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
const small = (word: string) => word.replace(/^(?!AI|BI)[A-Z]/, (c) => c.toLowerCase());

function titleOf(e: Enquiry, template: TemplateId, chosen: Topic[]): string {
  const real = chosen.filter((t) => t.kind !== "other");
  if (template === "partnership") { const kinds = [e.answers["partner.kind"] ?? []].flat(); return kinds.length && kinds.length < 3 ? list(kinds.map((k, i) => (i ? small(k) : k))) : "Working together"; }
  if (template === "consultation") return "Consultation request";
  if (template === "product") {
    const ask = e.answers["product.ask"], names = list(real.map((t) => t.title));
    return ask === "A demo" ? `${names} demo` : ask === "To use it in our business" ? `${names} for our business` : names;
  }
  if (!real.length) return "Project enquiry";
  if (real.length === 1) return real[0].title;
  return real.length < 4 ? list(real.map((t, i) => (i ? small(t.short) : t.short))) : `One project, ${real.length} services`;
}

/** "Ada Lovelace" is AL, "Prince" is P, and "Henry Ford II" is HF. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter((w, i) => /^[\p{L}\p{N}]/u.test(w) && !(i && /^(I{2,3}|IV|Jr\.?|Sr\.?)$/.test(w)));
  const first = (w?: string) => (w ? Array.from(w)[0].toLocaleUpperCase("en") : "");
  return first(words[0]) + (words.length > 1 ? first(words.at(-1)) : "");
}

/** "2027-02-01" as "1 February 2027". A day, not a moment: no time zone may move it. */
export function dayText(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(+m[1], +m[2] - 1, +m[3])) : "";
}

/**
 * The one document from which the picture, the PDF, the messages and the text on the page are made. It holds nothing but what
 * the client has written or chosen; what was left empty is not mentioned.
 */
export function buildBrief(raw: Enquiry, { topics, works }: Catalogue, code: string, now = new Date()): Brief {
  const e = { ...raw, name: clean(raw.name), company: clean(raw.company), role: clean(raw.role), message: clean(raw.message), outcome: clean(raw.outcome) };
  const chosen = e.needs.flatMap((id) => topics.find((t) => t.id === id) ?? []), real = chosen.filter((t) => t.kind !== "other");
  const template = chooseTemplate(e, topics), say = (id: string) => { const a = e.answers[id]; return Array.isArray(a) ? a.map(clean).filter(Boolean) : a ? clean(a) : ""; };
  const facts = (items: [string, string][]): Block[] => { const given = items.filter(([, v]) => v); return given.length ? [{ is: "facts", items: given }] : []; };
  const sections: Section[] = [], add = (id: string, title: string, blocks: Block[]) => { if (blocks.length) sections.push({ id, title, blocks }); };

  // overview: what it is about, and where that belongs
  const sides = [...new Set(real.flatMap((t) => t.division ?? []))], side = sides.length ? sides : e.division ? [e.division] : [];
  const products = real.filter((t) => t.kind === "product"), services = real.filter((t) => t.kind === "service"), like = works.find((w) => w.slug === e.like);
  add("topics", "Project overview", [
    ...(real.length ? [{ is: "topics" as const, items: real.map(({ id, title }) => ({ id, title })) }] : []),
    ...facts([
      ["Division", side.map((s) => (s === "studio" ? "VandLabs Studio" : "VandLabs Intelligence")).join(" and ")],
      [products.length > 1 ? "Products" : "Product", services.length ? list(products.map((p) => p.title)) : ""],
      ["Project stage", clean(say("stage") as string)],
      ["First step", chosen.some((t) => t.id === "consultation") && template !== "consultation" ? "A consultation" : ""],
      ["Service", !real.length && chosen.some((t) => t.id === "unsure") ? "Not sure yet, open to advice" : ""],
      ["Website today", clean(e.website)],
      ["Inspired by", like ? `${like.title} (VandLabs case study)` : ""],
    ]),
  ]);

  add("message", e.outcome ? "Business challenge" : "In the client’s words", e.message ? [{ is: "text", value: e.message }] : []);

  const wants = real.flatMap((t) => { const items = t.wants.filter((w) => e.wants.includes(`${t.id}/${w}`)); return items.length ? [{ t, items }] : []; });
  add("wants", "Requested capabilities", wants.map(({ t, items }) => ({ is: "tags", items, ...(wants.length > 1 ? { label: t.title } : {}) })));
  add("outcome", "Desired outcome", e.outcome ? [{ is: "text", value: e.outcome }] : []);

  // only the client's own answers, and only when there is a beginning and an end
  const from = [...[say("data.sources")].flat(), say("systems") as string].filter(Boolean).join(", ");
  const middle = wants.filter(({ t }) => t.division === "intelligence").flatMap(({ items }) => items).slice(0, 3).join(", ");
  const views = [say("data.views")].flat().join(", "), join = say("integrations") as string;
  const flow = !!from && !!(views || join) && template === "intelligence";
  if (flow) add("flow", "Requested workflow", [{ is: "flow", steps: [{ label: "Today", value: from }, { label: "Requested", value: middle }, { label: "To be connected", value: join }, { label: "What it should show", value: views }].filter((s) => s.value), note: "Illustrative. Drawn from the client’s answers, not a proposed architecture." }]);

  // the answers topic by topic
  for (const { topic, questions } of questionsFor(e, topics)) {
    const blocks: Block[] = [], short: [string, string][] = [];
    for (const q of questions) {
      const a = say(q.id);
      if (!a.length || (flow && ["systems", "integrations", "data.sources", "data.views"].includes(q.id))) continue; // the workflow has them
      if (Array.isArray(a)) blocks.push({ is: "tags", label: q.name, items: a });
      else if (q.kind === "lines" || a.length > 60) blocks.push({ is: "text", label: q.name, value: a });
      else short.push([q.name, a]);
    }
    add(topic.id, topic.id === "partnership" ? "Collaboration" : topic.kind === "product" ? "The request" : `Details: ${topic.short}`, [...facts(short), ...blocks]);
  }

  const budget = budgetText(e);
  const cards: [string, string][] = ([["Client budget", budget], ["Timeline", e.timeline]] as [string, string][]).filter(([, v]) => v);
  add("commercial", "Commercial preferences", [...(cards.length ? [{ is: "cards" as const, items: cards }] : []), ...facts([["Target launch", dayText(e.launch)], ["Preferred contact", e.reach]])]);
  const time = [e.meetTime, e.meetTime || e.meetDate ? clean(e.meetZone) : ""].filter(Boolean).join(", ");
  add("meeting", "Requested meeting", facts([["Requested date", dayText(e.meetDate)], ["Requested time", time], ["Status", e.meetDate || e.meetTime ? "Requested, not confirmed" : ""]]));

  const { order } = TEMPLATES[template], rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
  const country = COUNTRIES[e.country] ?? "";
  return {
    template,
    title: titleOf(e, template, chosen),
    reference: referenceFor(template, code),
    date: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(now),
    source: e.source ? `${channels.site}, ${e.source}` : channels.site,
    client: {
      name: e.name, initials: initials(e.name), company: e.company, role: e.role, country, countryCode: country ? e.country : "",
      contacts: ([["Email", e.email.trim()], ["Phone or WhatsApp", e.phone.trim()]] as [string, string][]).filter(([, v]) => v),
    },
    sections: sections.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s.id) - rank(b.s.id) || a.i - b.i).map(({ s }) => s),
  };
}
