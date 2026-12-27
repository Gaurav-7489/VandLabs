/** What the search box and the search itself (lib/search.ts, on the server) have in common. */

/** The longest search we answer. */
export const LONGEST = 80;

/** Words to start with, for somebody who does not know yet what there is. Each of them finds something. */
export const TRY = ["A logo", "Online booking", "Mobile apps", "Used cars", "Dashboards", "What it costs"];

/** The same search, however it was typed. */
export const tidy = (query: string) => query.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();

/** A text as its words, without accents, capitals and punctuation. */
export const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/['’]/g, "").toLowerCase();
export const words = (s: string) => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
