import { automotive, discovery, divisions, organizationalIntelligence, products, projects, services, site, works } from "./content.ts";
import { plain, words } from "./search-words.ts";

/**
 * Finds things on this site. The index is made from the site's own content (lib/content.ts), so whatever is
 * published there can be found, and nothing else. It runs on the server only (app/api/search), which keeps all
 * those words out of what a visitor downloads.
 */
export type Found = {
  href: string;
  title: string;
  /** what it is, in a word */
  kind: "Page" | "Service" | "Product" | "Case study" | "Project" | "Question";
  /** a line about it, or the place where the words were found */
  text: string;
};
export type FoundPage = {
  query: string;
  total: number;
  page: number;
  pages: number;
  size: number;
  /** the first ones fit every word that was typed */
  whole: boolean;
  items: Found[];
};

/** How many results are on a page, and how many can be asked for at most. */
export const PAGE = 8;
export const MOST = 24;

/** Words people use for what we call something else. They help to find a thing, and are never shown. */
const ALSO: Record<string, string> = {
  "visual-branding": "logo rebrand rebranding branding corporate design",
  "web-design-development": "site homepage landing page webpage seo cms redesign relaunch",
  "custom-software": "app apps ios android program platform portal crm erp tool",
  "ai-automation": "chatbot bot gpt llm ml machine learning assistant workflow",
  "data-intelligence": "bi dashboards reports reporting kpi excel spreadsheets warehouse",
  "search-discovery": "seo geo aeo aio llmo aiso vso aso sxo cro sco meo google ranking maps marketing optimization optimisation visibility",
  "automotive-intelligence": "car dealer dealership vehicle showroom",
  "organizational-intelligence": "organisational company operations decisions",
  "sales-buddy": "voice call caller phone telephone agent aria",
};

type Entry = Found & { fields: [weight: number, words: string[]][]; texts: string[] };

/** "automate", "automated" and "automation" are one word here */
const stem = (w: string) => (w.length > 5 ? w.replace(/(ations?|ions?|ings?|ers?|ies|ed|es|e|s|y)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
const SMALL = new Set(words("a an and any are at be can could do does for from have how i in is it me my of on or our the there to us we what where which who will with you your"));

function entry(found: Found, more: string[] = [], also = ""): Entry {
  return { ...found, texts: [found.text, ...more], fields: [[10, words(found.title)], [5, words(`${found.kind} ${also}`)], [3, words(found.text)], [1, words(more.join(" "))]] };
}

let made: Entry[] | undefined;
function index(): Entry[] {
  if (made) return made;
  const page = (href: string, title: string, text: string, also = "") => entry({ href, title, kind: "Page", text }, [], also);
  // what the list of work says about something that has a page of its own
  const listed = (href: string) => projects.filter((p) => p.href === href).flatMap((p) => [p.about, p.line]);
  const parts = (slug: string) => [automotive, organizationalIntelligence].filter((p) => p.slug === slug).flatMap((p) => [...p.problems, ...p.capabilities]).map((c) => `${c.title}: ${c.body}`);
  const asked = new Set<string>();
  made = [
    page("/studio", divisions.studio.name, divisions.studio.line, "design agency brand website"),
    page("/intelligence", divisions.intelligence.name, divisions.intelligence.line, "ai data automation agency"),
    page("/services", "Services", "Everything we do, in six services.", "offer expertise"),
    page("/works", "Work", "Websites, products, showrooms and experiments we have made.", "portfolio projects references clients examples"),
    page("/products", "Products", "Software we design and build ourselves.", "saas platform"),
    page("/about", "About VandLabs", `${site.description} Based in ${site.location}.`, "team company who address office founder"),
    page("/contact", "Contact", "Write to us about what you want to achieve.", "email mail phone call quote offer price cost budget hire start project enquiry inquiry"),
    page("/privacy", "Privacy policy", "What we know about you, why, and for how long.", "data gdpr protection personal"),
    page("/cookies", "Cookies", "Everything this website keeps in your browser, by name, and how to change your mind.", "cookie consent storage tracking settings"),
    page("/terms", "Terms of use", "The rules for using this website, and where to report a weakness of it.", "legal conditions security vulnerability"),
    page("/accessibility", "Accessibility", "What we do so that everyone can use this website, and how to tell us what is hard.", "wcag screen reader keyboard motion blind disability"),
    ...[...services, discovery].flatMap((s) => [
      entry({ href: `/services/${s.slug}`, title: s.title, kind: "Service", text: s.proposition }, [s.intro, s.problem, ...s.problems, ...s.audience, ...s.approach, ...s.deliverables, `We work with ${s.technologies.join(", ")}.`], ALSO[s.slug]),
      ...s.capabilities.map((c) => entry({ href: `/services/${s.slug}#${c.id}`, title: c.title, kind: "Service", text: c.body }, [], s.title)),
    ]),
    ...products.map((p) => entry({ href: `/products/${p.slug}`, title: p.short, kind: "Product", text: p.line }, [p.summary, ...listed(`/products/${p.slug}`), ...parts(p.slug)], `${p.name} ${ALSO[p.slug]}`)),
    ...works.filter((w) => w.published).map((w) => entry({ href: `/works/${w.slug}`, title: w.title, kind: "Case study", text: w.brief?.delivered ?? w.summary }, [...listed(`/works/${w.slug}`), w.summary, ...w.challenge, ...w.solution], `${w.industry} ${w.services.join(" ")}`)),
    // a project with a page of its own is already in the list
    ...projects.filter((p) => !p.href).map((p) => entry({ href: `/works#${p.slug}`, title: p.name, kind: "Project", text: p.line }, [p.about, `${p.state}. Made with ${p.made.join(", ")}.`], p.kind)),
    ...[...services, discovery].flatMap((s) => s.faqs.filter((f) => !asked.has(f.q) && asked.add(f.q)).map((f) => entry({ href: `/services/${s.slug}#questions`, title: f.q, kind: "Question", text: f.a }))),
  ];
  return made;
}

/** At most `most` letters wrong, missing, added or swapped. */
function near(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most) return false;
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    if (Math.min(...row) > most) return false;
    two = one;
    one = row;
  }
  return one[b.length] <= most;
}

/** How well a word that was typed fits one that was written, 0 to 1. */
function fit(typed: string, written: string, loose: boolean) {
  if (typed === written) return 1;
  if (written.startsWith(typed)) return typed.length > 1 ? 0.8 : 0.2;
  if (stem(typed) === stem(written)) return 0.7;
  if (typed.length > 3 && written.includes(typed)) return 0.4;
  // a slip of the finger, also in a word that is still being typed
  if (loose && typed.length > 3 && (near(typed, written, typed.length > 8 ? 2 : 1) || (typed.length > 4 && near(typed, written.slice(0, typed.length), 1)))) return 0.35;
  return 0;
}

/** The sentence in which the words were found, shortened around them. */
function excerpt(e: Entry, typed: string[], loose: boolean) {
  const hits = (t: string) => { const all = words(t); return typed.filter((w) => all.some((x) => fit(w, x, loose))).length; };
  const inTitle = hits(e.title), best = e.texts.reduce((a, t) => (hits(t) > hits(a) ? t : a), e.texts[0]);
  // what the title already says needs no proof
  const text = hits(best) > Math.max(hits(e.text), inTitle) ? best : e.text;
  if (text.length <= 150) return text;
  const from = text.split(/(?<=[.!?])\s+/).reduce((a, t) => (hits(t) > hits(a) ? t : a));
  return from.length <= 150 ? from : `${from.slice(0, 146).replace(/\s+\S*$/, "")} …`;
}

export function search(query: string, page = 1, size = PAGE): FoundPage {
  const all = words(query), told = all.filter((w) => !SMALL.has(w)), typed = [...new Set(told.length ? told : all)].slice(0, 8);
  const run = (loose: boolean) => {
    const found = index().map((e) => {
      let score = 0, met = 0;
      for (const w of typed) {
        const best = Math.max(...e.fields.map(([weight, list]) => weight * list.reduce((m, x) => Math.max(m, fit(w, x, loose)), 0)));
        score += best;
        if (best > 0.35 || (best > 0 && w.length > 1)) met++;
      }
      if (plain(e.title).startsWith(plain(query.trim()))) score += 6;
      return { e, score, met };
    });
    // all words where that is possible, otherwise as many of them as there are; of a long question one may be missing
    const most = Math.max(...found.map((f) => f.met)), enough = Math.max(1, most - (typed.length > 2 ? 1 : 0));
    return found.filter((f) => f.met >= enough).sort((a, b) => b.met - a.met || b.score - a.score);
  };
  let loose = false, found = typed.length ? run(false) : [];
  if (typed.length && (!found.length || found[0].met < typed.length)) {
    const second = run(true);
    if (second.length && second[0].met > (found[0]?.met ?? 0)) { found = second; loose = true; }
  }
  const pages = Math.ceil(found.length / size);
  return {
    query,
    total: found.length,
    page,
    pages,
    size,
    whole: found[0]?.met === typed.length,
    items: found.slice((page - 1) * size, page * size).map(({ e }) => ({ href: e.href, title: e.title, kind: e.kind, text: excerpt(e, typed, loose) })),
  };
}
