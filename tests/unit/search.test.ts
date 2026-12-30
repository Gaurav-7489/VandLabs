import { test } from "node:test";
import assert from "node:assert/strict";
import { MOST, search } from "../../lib/search.ts";
import { TRY, tidy } from "../../lib/search-words.ts";

const first = (q: string) => search(q).items[0]?.href;
const every = (q: string) => search(q, 1, 500).items;

test("the words people use lead to what we call it", () => {
  const wanted: Record<string, string> = {
    logo: "/services/visual-branding",
    websites: "/services/web-design-development",
    "mobile app": "/services/custom-software#mobile-apps",
    chatbot: "/services/ai-automation",
    excel: "/services/data-intelligence",
    geo: "/services/search-discovery#questions",
    llmo: "/services/search-discovery",
    "google ranking": "/services/search-discovery",
    simplyes: "/works/simplyes",
    visa: "/works/simplyes",
    dealership: "/products/automotive-intelligence",
    "how much does it cost": "/contact",
    newark: "/about",
    résumé: "/works#skillbridge",
  };
  for (const [q, href] of Object.entries(wanted)) assert.equal(first(q), href, q);
  assert.equal(first("RESUME"), first("résumé"));
});

test("a slip of the finger still finds it, and nonsense finds nothing", () => {
  assert.equal(first("brand identiy"), "/services/visual-branding");
  assert.equal(first("automtion"), "/services/ai-automation");
  assert.deepEqual([search("brand").whole, search("brand identiy").whole, search("brand xyzzy").whole], [true, true, false]);
  assert.deepEqual([search("xyzzy qwrtp").total, search("").total, search("?!").total], [0, 0, 0]);
});

test("pages follow each other without gaps or repeats", () => {
  const all = every("design").map((r) => r.href + r.title), one = search("design");
  assert.ok(one.total > 16 && one.items.length === one.size && one.pages === Math.ceil(one.total / one.size));
  const walked = Array.from({ length: one.pages }, (_, i) => search("design", i + 1).items).flat().map((r) => r.href + r.title);
  assert.deepEqual(walked, all);
  assert.equal(new Set(all).size, one.total);
  assert.deepEqual(search("design", one.pages + 1).items, []);
  assert.equal(search("design", 1, MOST).items.length, MOST);
});

test("every result says in a line why it is there", () => {
  for (const q of ["design", "data", "booking", "next.js", "how do you work with small businesses"]) {
    for (const r of every(q)) assert.ok(r.text.length > 10 && r.text.length <= 150 && r.title, `${q}: ${r.href} "${r.text}"`);
  }
});

test("the words we suggest all find something", () => {
  for (const q of TRY) assert.ok(search(q).total > 0, q);
});

test("the same search typed differently is one search", () => {
  assert.equal(tidy("  Brand   Identity "), "brand identity");
});
