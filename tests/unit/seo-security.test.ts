import { test } from "node:test";
import assert from "node:assert/strict";
import { clip } from "../../lib/text.ts";
import { clientIp } from "../../lib/client-ip.ts";

const headers = (init: Record<string, string>) => new Headers(init);

test("clip leaves short text unchanged and collapses whitespace", () => {
  assert.equal(clip("  Short   text\nhere. "), "Short text here.");
});

test("clip never exceeds the limit and cuts at a word boundary", () => {
  const long = "Identity systems engineered for clarity and trust. Businesses grow faster when people understand them instantly.";
  const out = clip(long, 60);
  assert.ok(out.length <= 60, `length ${out.length}`);
  assert.ok(out.endsWith("…"));
  assert.ok(!/\s…$/.test(out));
  assert.ok(long.startsWith(out.slice(0, -1)));
});

test("clip falls back to a hard cut when there is no nearby space", () => {
  const out = clip("a".repeat(200), 50);
  assert.equal(out.length, 50);
  assert.ok(out.endsWith("…"));
});

test("clientIp uses the right-most X-Forwarded-For hop added by the edge", () => {
  assert.equal(clientIp(headers({ "x-forwarded-for": "203.0.113.9" })), "203.0.113.9");
  assert.equal(clientIp(headers({ "x-forwarded-for": "198.51.100.1, 203.0.113.9" })), "203.0.113.9");
});

test("clientIp ignores client-supplied left-most hops, so rotating them does not bypass the limiter", () => {
  const a = clientIp(headers({ "x-forwarded-for": "10.0.0.1, 203.0.113.9" }));
  const b = clientIp(headers({ "x-forwarded-for": "10.0.0.2, 203.0.113.9" }));
  assert.equal(a, b);
});

test("clientIp falls back to x-real-ip, then to a shared 'unknown' bucket", () => {
  assert.equal(clientIp(headers({ "x-real-ip": " 192.0.2.5 " })), "192.0.2.5");
  assert.equal(clientIp(headers({})), "unknown");
});
