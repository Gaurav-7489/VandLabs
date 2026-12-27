import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { cached } from "../../lib/cache.ts";
import { rateLimit } from "../../lib/rate-limit.ts";
import { redis } from "../../lib/redis.ts";

/** A stand-in for the database that answers the few commands we use, and counts how often it is asked. */
const data = new Map<string, { value: string; until: number }>();
let requests: string[][][] = [], broken = false, server: Server;
const run = ([name, ...a]: string[]): unknown => {
  const live = (k: string) => { const e = data.get(k); return e && e.until > Date.now() ? e : undefined; };
  if (name === "GET") return live(a[0])?.value ?? null;
  if (name === "SET") { data.set(a[0], { value: a[1], until: Date.now() + Number(a[3]) * 1000 }); return "OK"; }
  if (name === "EVAL") {
    const [, , key, window] = a, e = live(key) ?? { value: "0", until: Date.now() + Number(window) };
    e.value = String(Number(e.value) + 1);
    data.set(key, e);
    return [Number(e.value), e.until - Date.now()];
  }
  throw new Error("unknown command");
};

beforeEach(async () => {
  data.clear();
  requests = [];
  broken = false;
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; }).on("end", () => {
      const commands = (JSON.parse(body) as (string | number)[][]).map((c) => c.map(String));
      requests.push(commands);
      if (broken || req.headers.authorization !== "Bearer test-token") { res.writeHead(500).end(); return; }
      res.end(JSON.stringify(commands.map((c) => { try { return { result: run(c) }; } catch (e) { return { error: (e as Error).message }; } })));
    });
  });
  await new Promise<void>((r) => server.listen(0, r));
  process.env.KV_REST_API_URL = `http://localhost:${(server.address() as { port: number }).port}/`;
  process.env.KV_REST_API_TOKEN = "test-token";
});
afterEach(() => {
  server.close();
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
});

test("twenty reads in a loop are one request to Redis", async () => {
  for (let i = 0; i < 20; i++) data.set(`k${i}`, { value: `v${i}`, until: Infinity });
  const all = await Promise.all(Array.from({ length: 20 }, (_, i) => redis("GET", `k${i}`)));
  assert.deepEqual(all, Array.from({ length: 20 }, (_, i) => `v${i}`));
  assert.equal(requests.length, 1);
});

test("one command that fails does not take the others with it", async (t) => {
  t.mock.method(console, "error", () => {});
  assert.deepEqual(await Promise.all([redis("GET", "nothing"), redis("NONSENSE"), redis("SET", "a", "1", "EX", 9)]), [null, undefined, "OK"]);
});

test("an answer is worked out once, kept in Redis and then in memory", async () => {
  let made = 0;
  const ask = () => cached("sum", 60, async () => { made++; await new Promise((r) => setTimeout(r, 20)); return { total: 42 }; });
  assert.deepEqual(await Promise.all([ask(), ask(), ask()]), [{ total: 42 }, { total: 42 }, { total: 42 }]);
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(made, 1);
  assert.deepEqual(requests.map((r) => r.map((c) => c[0])), [["GET"], ["SET"]]);
  assert.equal([...data.values()][0].value, '{"total":42}');
  await ask();
  assert.equal(requests.length, 2);
});

test("what another server has already worked out is not worked out again", async () => {
  data.set("vl:local:shared", { value: '"from elsewhere"', until: Infinity });
  assert.equal(await cached("shared", 60, () => "made here"), "from elsewhere");
});

test("the limit is counted together, and no address is stored", async () => {
  const [a, b] = [rateLimit("t", 2, 60_000), rateLimit("t", 2, 60_000)]; // two servers
  const answers = [await a("203.0.113.7"), await b("203.0.113.7"), await a("203.0.113.7")];
  assert.deepEqual(answers.map((r) => [r.allowed, r.remaining]), [[true, 1], [true, 0], [false, 0]]);
  assert.ok(answers[2].resetAt > Date.now() + 50_000);
  assert.equal((await b("198.51.100.4")).allowed, true);
  assert.ok(![...data.keys()].some((k) => k.includes("203.0.113.7")));
});

test("the count and the cached answer travel together", async () => {
  await Promise.all([rateLimit("page", 9, 1000)("visitor"), cached("together", 60, () => 1)]);
  assert.deepEqual(requests[0].map((c) => c[0]), ["EVAL", "GET"]);
});

test("without Redis everything still works", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  delete process.env.KV_REST_API_URL;
  const alone = rateLimit("alone", 1, 60_000);
  assert.deepEqual([(await alone("x")).allowed, (await alone("x")).allowed], [true, false]);
  assert.equal(await cached("alone", 60, () => "made here"), "made here");
  assert.equal(log.mock.callCount(), 0);
});

// last: it is left alone for a while afterwards
test("a database that is down is noticed once and then left alone", async (t) => {
  t.mock.method(console, "error", () => {});
  broken = true;
  const check = rateLimit("down", 1, 60_000);
  assert.deepEqual([(await check("y")).allowed, (await check("y")).allowed], [true, false]);
  assert.equal(await cached("down", 60, () => "made here"), "made here");
  assert.equal(requests.length, 1);
});
