import { test } from "node:test";
import assert from "node:assert/strict";
import { MOST, NEAR, search } from "../../lib/search.ts";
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

test("misspelled words are read as what this site calls them", () => {
  const wanted: Record<string, string> = {
    brnding: "/services/visual-branding",
    "webste desgn": "/services/web-design-development",
    websitedesign: "/services/web-design-development",
    "artifical inteligence": "/intelligence",
    rbanding: "/services/visual-branding",
    kontakt: "/contact",
    "bhomi bilder": "/works/bhoomi-builders",
    "sels budy": "/products/sales-buddy",
    deelership: "/products/automotive-intelligence",
  };
  for (const [q, href] of Object.entries(wanted)) {
    assert.equal(first(q), href, q);
    assert.ok(search(q).reread, q);
  }
  assert.equal(search("logo").reread, false);
});

test("a long text is brought down to what matters in it", () => {
  const theory = search("The theory of how machine learning can help a business understand its customers and automate daily tasks");
  assert.equal(theory.items[0].href, "/services/ai-automation");
  assert.ok(theory.words.includes("machine") && theory.words.length <= 8 && !theory.words.some((w) => ["theory", "the", "help", "how"].includes(w)));
  assert.equal(first("I own a small restaurant and nobody remembers us because our logo looks very old, can you help?"), "/services/visual-branding");
});

test("what is not on this site is not found, and there are up to five other places to go", () => {
  for (const q of ["pizza", "football", "paris", "burger", "cooking recipe", "weather in paris", "explain the theory of relativity", "photosynthesis process in plants"]) {
    const none = search(q);
    assert.equal(none.total, 0, `${q}: ${none.items[0]?.title}`);
    assert.ok(none.near.length > 0 && none.near.length <= NEAR, q);
  }
  assert.ok(search("video editing").near.some((n) => n.title === "Reel Studio"));
  for (const q of ["logo", "design", "chatbot"]) {
    const r = search(q), shown = new Set(r.items.map((i) => i.href + i.title));
    assert.ok(r.near.length <= NEAR && !r.near.some((n) => shown.has(n.href + n.title)), q);
  }
});
