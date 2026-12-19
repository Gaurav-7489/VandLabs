import { test } from "node:test";
import assert from "node:assert/strict";
import { validateContact, escapeHtml, MIN_FILL_TIME_MS } from "../../lib/contact-schema.ts";
import { createRateLimiter } from "../../lib/rate-limit.ts";

const now = 1_800_000_000_000;
const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  company: "Analytical Engines",
  service: "AI Engineering and Automation",
  budget: "$15k – $40k",
  message: "We want to automate our weekly reporting workflow end to end.",
  website: "",
  startedAt: now - 10_000,
};

test("accepts a valid enquiry", () => {
  const r = validateContact(valid, now);
  assert.equal(r.ok, true);
});

test("rejects missing and malformed fields with messages", () => {
  const r = validateContact({ ...valid, name: "A", email: "nope", message: "short" }, now);
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.equal(r.spam, false);
    assert.ok(r.errors.name);
    assert.ok(r.errors.email);
    assert.ok(r.errors.message);
  }
});

test("rejects unknown service values", () => {
  const r = validateContact({ ...valid, service: "Hacking" }, now);
  assert.equal(r.ok, false);
});

test("flags honeypot submissions as spam", () => {
  const r = validateContact({ ...valid, website: "http://spam.example" }, now);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.spam, true);
});

test("flags submissions faster than the minimum fill time as spam", () => {
  const r = validateContact({ ...valid, startedAt: now - (MIN_FILL_TIME_MS - 500) }, now);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.spam, true);
});

test("escapes HTML", () => {
  assert.equal(escapeHtml(`<b onclick="x">&'</b>`), "&lt;b onclick=&quot;x&quot;&gt;&amp;&#39;&lt;/b&gt;");
});

test("rate limiter blocks after the limit and resets after the window", () => {
  const check = createRateLimiter(3, 1000);
  assert.equal(check("ip", 0).allowed, true);
  assert.equal(check("ip", 1).allowed, true);
  assert.equal(check("ip", 2).allowed, true);
  assert.equal(check("ip", 3).allowed, false);
  assert.equal(check("other", 3).allowed, true);
  assert.equal(check("ip", 1001).allowed, true);
});
