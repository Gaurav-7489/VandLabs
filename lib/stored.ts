/**
 * Everything this site keeps in a visitor's browser. The question about cookies, its settings and the page /cookies
 * are all written from these two lists: whoever stores something new has to add it here (lib/consent.ts does the storing).
 */
export type Kind = "necessary" | "preferences" | "statistics";
export type Stored = { name: string; kind: Kind; where: string; what: string; long: string };

/** Google Analytics only exists here once its ID is set, and then only for visitors who agree to it. */
export const ANALYTICS = process.env.NEXT_PUBLIC_GA_ID || "";

export const KINDS: { kind: Kind; name: string; body: string }[] = [
  { kind: "necessary", name: "Necessary", body: "Your answer to this question, and where you were on a page." },
  { kind: "preferences", name: "Preferences", body: "Keeps a letter you have begun to write to us, on your device, until you start with a blank sheet." },
  ...(ANALYTICS ? [{ kind: "statistics" as const, name: "Statistics", body: "Counts which pages are read, with Google Analytics. Nothing is used for advertising." }] : []),
];

export const STORED: Stored[] = [
  { name: "vl_choice", kind: "necessary", where: "Cookie", what: "Remembers what you answered about cookies, so that we ask only once.", long: "6 months" },
  { name: "vandlabs-welcome-v1", kind: "necessary", where: "Tab storage", what: "Remembers that the welcome has played, so that it doesn’t start again each time you come back to the home page.", long: "Until the tab is closed" },
  { name: "vl-scroll:…", kind: "necessary", where: "Tab storage", what: "Remembers how far you had read on a page, so that Back takes you there.", long: "Until the tab is closed" },
  { name: "vl-letter", kind: "preferences", where: "Browser storage", what: "Keeps a letter you have begun to write to us. It stays on your device: we only get what you send us yourself.", long: "30 days, or until you start with a blank sheet" },
  ...(ANALYTICS ? [{ name: "_ga, _ga_…", kind: "statistics" as const, where: "Cookies set by Google Analytics", what: "Tell one visit from another, so that we can count which pages are read.", long: "6 months" }] : []),
];
