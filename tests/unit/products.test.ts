import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { bandOf, reviewPrompts } from "../../lib/products-stock.ts";
import { findRisks, type Promise_, type Task } from "../../lib/products-rules.ts";
import { draft, reply, startCall, type Call } from "../../lib/products-aria.ts";

const ROOT = new URL("../../", import.meta.url);

// ---------- Automotive: a car that does not sell
test("stock ages in the product's own bands", () => {
  assert.deepEqual([0, 30, 31, 60, 61, 90, 91].map(bandOf), [0, 0, 1, 1, 2, 2, 3]);
});

test("a price review needs an aged car, no enquiries and no recent price change", () => {
  const quiet = { age: 45, enquiries: 0, openEnquiries: 0, sincePriceChange: null };
  const actions = (over = {}) => reviewPrompts({ ...quiet, ...over }).map((p) => p.action);
  assert.deepEqual(actions(), ["Review price"]);
  assert.deepEqual(actions({ age: 30 }), []);
  assert.deepEqual(actions({ enquiries: 1 }), []);
  assert.deepEqual(actions({ reserved: true }), []);
  assert.deepEqual(actions({ sincePriceChange: 20 }), []);
  assert.deepEqual(actions({ sincePriceChange: 21 }), ["Review price"]);
  assert.deepEqual(actions({ enquiries: 2, openEnquiries: 1, issues: ["No photos"] }), ["Complete record", "Follow up"]);
});

// ---------- Organizational: promises at risk
const promise = (over: Partial<Promise_> = {}): Promise_ => ({ key: "C1", title: "Deliver", owner: "Mia", due: "2026-09-10", status: "open", dependsOn: ["T1"], ...over });
const task = (over: Partial<Task> = {}): Task => ({ key: "T1", title: "Test", due: "2026-09-08", status: "in_progress", ...over });
const found = (p: Promise_, t: Task, today = "2026-09-01") => findRisks([p], [t], today).map((f) => `${f.rule} ${f.severity} ${f.evidence.join("+")}`);

test("a promise is at risk only when something it depends on is late, stuck or too late", () => {
  assert.deepEqual(found(promise(), task()), []);
  assert.deepEqual(found(promise(), task({ due: "2026-09-11" })), ["blocked medium C1+T1"]);
  assert.deepEqual(found(promise(), task({ status: "blocked" })), ["blocked medium C1+T1"]);
  assert.deepEqual(found(promise({ due: "2026-09-08" }), task({ due: "2026-08-30" })), ["blocked high C1+T1"]);
  assert.deepEqual(found(promise(), task({ due: "2026-09-11", status: "done" })), []);
});

test("overdue and unowned promises are found, closed ones are left alone", () => {
  assert.deepEqual(found(promise({ dependsOn: [] }), task(), "2026-09-11"), ["overdue high C1"]);
  assert.deepEqual(found(promise({ owner: undefined }), task()), ["unowned medium C1"]);
  assert.deepEqual(found(promise({ owner: undefined, status: "done" }), task(), "2026-09-20"), []);
  assert.deepEqual(found(promise({ due: "2026-09-30", owner: undefined }), task({ status: "blocked" })), []);
});

// ---------- Sales Buddy: the customer talks to Aria
const friday = new Date(2026, 11, 25, 10);
const talk = (...said: string[]): Call => said.reduce((c, s) => reply(c, s, friday), startCall("english"));
const last = (c: Call) => c.lines[c.lines.length - 1].text;

test("Aria says she is an AI before anything else, in every language", () => {
  for (const lang of ["english", "hinglish", "hindi"] as const) assert.match(startCall(lang).lines[0].text, /AI (assistant|असिस्टेंट)/);
});

test("a price comes from the brochure, with working days to choose from", () => {
  const c = talk("How much does it cost?");
  assert.match(last(c), /Enquiry desk starts from Rs 60,000/);
  assert.match(last(c), /Monday 28 Dec, 11:00 AM or Monday 28 Dec, 4:00 PM/);
  assert.equal(c.meeting, null);
});

test("choosing a time books it and drafts a message for a person to check", () => {
  const c = talk("How much does it cost?", "4 pm works");
  assert.equal(c.outcome, "meeting_booked");
  assert.equal(c.meeting?.label, "Monday 28 Dec, 4:00 PM");
  assert.equal(c.ended, true);
  assert.match(draft(c), /Monday 28 Dec, 4:00 PM/);
});

test("\"don't call me\" ends the call at once, and nothing follows", () => {
  const c = talk("Yes, tell me", "Please don't call me again");
  assert.equal(c.outcome, "not_interested");
  assert.equal(c.ended, true);
  assert.match(last(c), /We won't call you again/);
  assert.equal(talk("Yes, tell me", "Please don't call me again", "Hello?").lines.length, c.lines.length);
});

test("what is not in the brochure is not made up", () => {
  assert.match(last(talk("Yes", "We use Excel and miss calls", "Do you have an office on the moon?")), /Our team will confirm that exactly/);
});

// ---------- the pictures
test("every product picture named in the content exists, in both themes where it has two", () => {
  const text = ["lib/content.ts", ...["automotive", "organizational", "overview", "sales-buddy"].flatMap((d) => readdirSync(new URL(`components/products/${d}/`, ROOT)).map((f) => `components/products/${d}/${f}`))]
    .map((f) => readFileSync(new URL(f, ROOT), "utf8"))
    .join("\n");
  const on = (p: string) => existsSync(new URL(`public${p}`, ROOT));
  const paths = [...new Set(text.match(/\/images\/products\/[\w/-]+\.webp/g))];
  assert.ok(paths.length > 10);
  assert.deepEqual(paths.filter((p) => !on(p)), []);
  const pieces = [...new Set([...text.matchAll(/"((?:automotive|organizational|sales-buddy)\/(?:card|screen)-[\w-]+)"/g)].map((m) => `/images/products/${m[1]}`))];
  assert.ok(pieces.length > 15);
  assert.deepEqual(pieces.filter((p) => !on(`${p}.webp`) && !(on(`${p}-light.webp`) && on(`${p}-dark.webp`))), []);
});
