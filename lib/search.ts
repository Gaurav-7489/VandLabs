import { automotive, divisions, organizationalIntelligence, products, projects, services, site, works } from "./content.ts";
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
  /** the words that were looked for: the ones that matter, spelled as this site spells them */
  words: string[];
  /** something was spelled differently, or a sentence was brought down to what matters in it */
  reread: boolean;
  items: Found[];
  /** where else to look, five at most: related to what was found, or as close as we get to what was not */
  near: Pick<Found, "href" | "title" | "kind">[];
};

/** How many results are on a page, and how many can be asked for at most. */
export const PAGE = 8;
export const MOST = 24;
/** How many suggestions there are at most. */
export const NEAR = 5;

/** Words people use for what we call something else. They help to find a thing, and are never shown. */
const ALSO: Record<string, string> = {
  "visual-branding": "logo rebrand rebranding branding corporate design",
  "web-design-development": "site homepage landing page webpage seo cms redesign relaunch online booking",
  "custom-software": "app apps ios android program platform portal crm erp tool",
  "ai-automation": "artificial intelligence chatbot bot gpt llm ml machine learning assistant workflow",
  "data-intelligence": "bi dashboards reports reporting kpi excel spreadsheets warehouse",
  "automotive-intelligence": "car dealer dealership vehicle showroom",
  "organizational-intelligence": "organisational company operations decisions",
  "sales-buddy": "voice call caller phone telephone agent aria",
};

type Entry = Found & { fields: [weight: number, words: string[]][]; texts: string[] };

/** "automate", "automated" and "automation" are one word here */
const stem = (w: string) => (w.startsWith("cookie") ? "cookie" : w.length > 5 ? w.replace(/(ations?|ions?|ings?|ers?|ies|ed|es|e|s|y)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
const SMALL = new Set(words(`a an and any are at be can could do does for from have how i in is it me my of on or our the there to us we what where which who will with you your
  about after all also although am as because been before being between both but by did doing each even ever every has having he her here him his if into its just like many may might more most much must no nobody not now off
  only other out over own really same she should so some something somebody someone still such than that their them then these they this those through too under until up very was were when while whose why would yet
  dont cant im ive youre`));
/** Words that say how somebody asks, and not what about. In a sentence they are passed over. */
const TALK = new Set(words(`actually basically concept concepts consider current define definition describe different discuss essay example examples explain explained explanation find found get getting give given go going good
  great help helps idea important improve information keep know large learn let look looking looks lose losing lot made make makes making mean meaning means need needs new nice old one people please possible problem process
  question small start tell theory thing things think topic try trying understand use used useful using various want wants way ways well work working works write writing year years`));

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
    page("/intelligence", divisions.intelligence.name, divisions.intelligence.line, "ai artificial data automation agency"),
    page("/services", "Services", "Everything we do, in five services.", "offer expertise"),
    page("/works", "Work", "Websites, products, showrooms and experiments we have made.", "portfolio projects references clients examples"),
    page("/products", "Products", "Software we design and build ourselves.", "saas platform"),
    page("/about", "About VandLabs", `${site.description} Based in ${site.location}.`, "team company who address office founder"),
    page("/contact", "Contact", "Write to us about what you want to achieve.", "email mail phone call quote offer price cost budget hire start project pricing prices rates budget enquiry inquiry"),
    page("/privacy", "Privacy policy", "What we know about you, why, and for how long.", "data gdpr protection personal"),
    page("/cookies", "Cookies", "Everything this website keeps in your browser, by name, and how to change your mind.", "cookie consent storage tracking settings"),
    page("/terms", "Terms of use", "The rules for using this website, and where to report a weakness of it.", "legal conditions security vulnerability"),
    page("/accessibility", "Accessibility", "What we do so that everyone can use this website, and how to tell us what is hard.", "wcag screen reader keyboard motion blind disability"),
    ...services.flatMap((s) => [
      entry({ href: `/services/${s.slug}`, title: s.title, kind: "Service", text: s.proposition }, [s.intro, s.problem, ...s.problems, ...s.audience, ...s.approach, ...s.deliverables, `We work with ${s.technologies.join(", ")}.`], ALSO[s.slug]),
      ...s.capabilities.map((c) => entry({ href: `/services/${s.slug}#${c.id}`, title: c.title, kind: "Service", text: c.body }, [], s.title)),
    ]),
    ...products.map((p) => entry({ href: `/products/${p.slug}`, title: p.short, kind: "Product", text: p.line }, [p.summary, ...listed(`/products/${p.slug}`), ...parts(p.slug)], `${p.name} ${ALSO[p.slug]}`)),
    ...works.filter((w) => w.published).map((w) => entry({ href: `/works/${w.slug}`, title: w.title, kind: "Case study", text: w.brief?.delivered ?? w.summary }, [...listed(`/works/${w.slug}`), w.summary, ...w.challenge, ...w.solution], `${w.industry} ${w.services.join(" ")}`)),
    // a project with a page of its own is already in the list
    ...projects.filter((p) => !p.href).map((p) => entry({ href: `/works#${p.slug}`, title: p.name, kind: "Project", text: p.line }, [p.about, `${p.state}. Made with ${p.made.join(", ")}.`], p.kind)),
    ...services.flatMap((s) => s.faqs.filter((f) => !asked.has(f.q) && asked.add(f.q)).map((f) => entry({ href: `/services/${s.slug}#questions`, title: f.q, kind: "Question", text: f.a }))),
  ];
  return made;
}

/** How many letters are wrong, missing, added or swapped; `most` + 1 if it is more than that. */
function apart(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    if (Math.min(...row) > most) return most + 1;
    two = one;
    one = row;
  }
  return Math.min(one[b.length], most + 1);
}

/** How a word sounds, roughly: "kontakt" and "contact", "bhumi" and "bhoomi" are the same. */
const sound = (w: string) => w.replace(/ph/g, "f").replace(/ck|[kq]/g, "c").replace(/z/g, "s").replace(/(?!^)[aeiouy]/g, "").replace(/(.)\1+/g, "$1");

/** How well a word that was typed fits one that was written, 0 to 1. */
function fit(typed: string, written: string) {
  if (typed === written) return 1;
  if (written.startsWith(typed)) return typed.length > 1 ? 0.8 : 0.2;
  if (stem(typed) === stem(written)) return 0.7;
  return typed.length > 3 && written.includes(typed) ? 0.4 : 0;
}

/** Every word of the site. The strong ones name a thing; the others only stand in a text about it. */
let spelled: { strong: Set<string>; all: Set<string> } | undefined;
function vocabulary() {
  if (spelled) return spelled;
  const strong = new Set<string>(), all = new Set<string>();
  for (const e of index()) for (const [weight, list] of e.fields) for (const w of list) {
    all.add(w);
    if (weight >= 5 && e.kind !== "Question" && !SMALL.has(w)) strong.add(w);
  }
  return (spelled = { strong, all });
}

type Read = { typed: string; words: string[]; known: boolean; strong: boolean };

/** A word as this site writes it. Only names of things are guessed at from a distance: "paris" is not "parts". */
function read(typed: string): Read {
  const { strong, all } = vocabulary(), has = (set: Set<string>) => { for (const w of set) if (fit(typed, w)) return true; return false; };
  if (has(strong)) return { typed, words: [typed], known: true, strong: true };
  if (has(all)) return { typed, words: [typed], known: true, strong: false };
  const n = typed.length;
  if (n > 3) {
    let best = "", least = 9;
    const sounds = sound(typed);
    const guess = (w: string, most: number) => {
      const same = sounds.length > 1 && sounds === sound(w), d = apart(typed, w, most + (same ? 1 : 0)) - (same ? 0.5 : 0);
      // the first letter is seldom wrong, at most it changed places with the second
      if (d <= most + 0.5 && (sounds[0] === sound(w)[0] || (typed[0] === w[1] && typed[1] === w[0])) && d < least) { least = d; best = w; }
    };
    const slips = n < 8 ? 1 : 2;
    strong.forEach((w) => { if (w.length > 3) guess(w, slips); });
    if (!best && n > 6) all.forEach((w) => { if (w.length > 6) guess(w, 1); });
    // a word that is still being typed
    if (!best && n > 4) for (const w of strong) if (w.length > n && w[0] === typed[0] && apart(typed, w.slice(0, n), 1) <= 1) { best = w; break; }
    if (best) return { typed, words: [best], known: true, strong: strong.has(best) };
    // two words without the space between them
    for (let i = 3; i <= n - 3; i++) if (strong.has(typed.slice(0, i)) && strong.has(typed.slice(i))) return { typed, words: [typed.slice(0, i), typed.slice(i)], known: true, strong: true };
  }
  return { typed, words: [typed], known: false, strong: false };
}

/** The sentence in which the words were found, shortened around them. */
function excerpt(e: Entry, typed: string[]) {
  const hits = (t: string) => { const all = words(t); return typed.filter((w) => all.some((x) => fit(w, x))).length; };
  const inTitle = hits(e.title), best = e.texts.reduce((a, t) => (hits(t) > hits(a) ? t : a), e.texts[0]);
  // what the title already says needs no proof
  const text = hits(best) > Math.max(hits(e.text), inTitle) ? best : e.text;
  if (text.length <= 150) return text;
  const from = text.split(/(?<=[.!?])\s+/).reduce((a, t) => (hits(t) > hits(a) ? t : a));
  return from.length <= 150 ? from : `${from.slice(0, 146).replace(/\s+\S*$/, "")} …`;
}

/** What matters in what was typed. A sentence is brought down to its eight most telling words. */
function understand(query: string) {
  const all = [...new Set(words(query))].slice(0, 80), told = all.filter((w) => !SMALL.has(w)), about = told.filter((w) => !TALK.has(w));
  // "who are you" and "what do you do" have no word in them to look for, and are still good questions
  const plainly = all.length > 1 && !told.length ? [all.includes("who") ? "about" : "services"] : all;
  const reads = (about.length ? about : told.length ? told : plainly).map(read);
  return { reads, long: reads.length > 4 };
}

export function search(query: string, page = 1, size = PAGE): FoundPage {
  const { reads, long } = understand(query), known = reads.filter((r) => r.known), strong = known.filter((r) => r.strong);
  // of a short question we have to know the greater part; a long one only has to touch on something we do
  const ours = known.length > 0 && (known.length === reads.length || (strong.length > 0 && (long || known.length * 2 >= reads.length)));

  const seen = (w: string) => index().filter((e) => e.fields.some(([, list]) => list.some((x) => fit(w, x)))).length;
  /** the rarer a word, the more it says */
  const telling = new Map([...new Set(known.flatMap((r) => r.words))].map((w) => [w, Math.log(1 + index().length / Math.max(1, seen(w)))]));
  const typed = [...telling.keys()].sort((a, b) => (long ? telling.get(b)! - telling.get(a)! : 0)).slice(0, 8);
  const asked = plain(query.trim());

  const ranked = index().map((e) => {
    let score = 0, met = 0;
    for (const w of typed) {
      const best = Math.max(...e.fields.map(([weight, list]) => weight * list.reduce((m, x) => Math.max(m, fit(w, x)), 0)));
      score += best * (long ? telling.get(w)! : 1);
      if (best > 0.35 || (best > 0 && w.length > 1)) met++;
    }
    if (asked && plain(e.title).startsWith(asked)) score += 6;
    return { e, score, met };
  }).filter((f) => f.met);
  if (long) ranked.sort((a, b) => b.score - a.score);
  else ranked.sort((a, b) => b.met - a.met || b.score - a.score);

  // all words where that is possible, otherwise as many of them as there are; of three or more one may be missing
  const top = ranked[0], enough = Math.max(1, (top?.met ?? 0) - (typed.length > 2 ? 1 : 0));
  const found = !ours ? [] : ranked.filter((f) => (long ? f.score >= top.score * 0.4 : f.met >= enough));

  const whole = !!found.length && known.length === reads.length && found[0].met === typed.length;
  const pages = Math.ceil(found.length / size);
  return {
    query,
    total: found.length,
    page,
    pages,
    size,
    whole,
    words: typed,
    reread: found.length > 0 && (long || typed.some((w) => !words(query).includes(w))),
    items: found.slice((page - 1) * size, page * size).map(({ e }) => ({ href: e.href, title: e.title, kind: e.kind, text: excerpt(e, typed) })),
    near: nearby(reads, found.map((f) => f.e), ranked.map((f) => f.e)),
  };
}

/** Pairs of letters two words share, 0 to 1. */
function alike(a: string, b: string) {
  const pairs = (w: string) => new Set(Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2))), x = pairs(a), y = pairs(b);
  return x.size + y.size ? (2 * [...x].filter((p) => y.has(p)).length) / (x.size + y.size) : 0;
}

/** Where else to look. Beside results: what belongs to the best of them. Without any: whatever comes closest, and then the ways in. */
function nearby(reads: Read[], found: Entry[], partly: Entry[]) {
  const all = index().filter((e) => e.kind !== "Question"), home = (e: Entry) => e.href.split("#")[0], ways = ["/services", "/works", "/products", "/about", "/contact"].map((h) => all.find((e) => e.href === h)!);
  let from: Entry[];
  if (found.length) {
    const best = found[0], theirs = new Set(best.fields.slice(0, 2).flatMap(([, list]) => list).filter((w) => !SMALL.has(w)).map(stem));
    const shared = (e: Entry) => (home(e) === home(best) && home(e) !== "/works" ? 3 : 0) + (e.kind === best.kind ? 0.5 : 0) + new Set(e.fields.slice(0, 2).flatMap(([, list]) => list).map(stem).filter((w) => theirs.has(w))).size;
    from = all.map((e) => ({ e, s: shared(e) })).filter((x) => x.s >= 1).sort((a, b) => b.s - a.s).map((x) => x.e);
  } else {
    const close = (e: Entry) => Math.max(0, ...reads.filter((r) => r.typed.length > 3).flatMap((r) => e.fields.slice(0, 2).flatMap(([, list]) => list.filter((w) => w.length > 3).map((w) => alike(r.typed, w)))));
    from = [...partly.filter((e) => e.kind !== "Question").slice(0, 3), ...all.map((e) => ({ e, s: close(e) })).filter((x) => x.s >= 0.45).sort((a, b) => b.s - a.s).map((x) => x.e), ...ways];
  }
  const shown = new Set(found.slice(0, PAGE)), titles = new Set<string>(), near: FoundPage["near"] = [];
  for (const { href, title, kind } of from.filter((e) => !shown.has(e))) {
    if (titles.has(title) || near.length === NEAR) continue;
    titles.add(title);
    near.push({ href, title, kind });
  }
  return near;
}
