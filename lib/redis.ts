/**
 * A small Redis client over HTTP. It speaks the Upstash REST protocol, which is also what a Redis database added
 * under "Storage" in Vercel answers to.
 *
 * - Commands asked for in the same turn travel in one request. Reading twenty keys in a loop is one round trip,
 *   never twenty (the "N + 1" problem), without the caller having to think of it.
 * - It never throws and never holds a visitor up. With no database connected, or one that is slow or down, every
 *   answer is undefined, and the caller carries on with this server's own memory.
 */
type Command = [name: string, ...args: (string | number)[]];
type Waiting = { command: Command; done: (value: unknown) => void };

/** How long a visitor may wait for it, and how long it is left alone after it failed (both in milliseconds). */
const PATIENCE = 400;
const REST = 15_000;

let queue: Waiting[] = [];
let downUntil = 0;

function connection() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function send() {
  const batch = queue, to = connection();
  queue = [];
  try {
    if (!to) throw new Error("not connected");
    const res = await fetch(`${to.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${to.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(batch.map((b) => b.command)),
      signal: AbortSignal.timeout(PATIENCE),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`it answered ${res.status}`);
    const answers = (await res.json()) as { result?: unknown; error?: string }[];
    batch.forEach((b, i) => {
      if (answers[i]?.error) console.error(`[redis] ${b.command[0]}: ${answers[i].error}`);
      b.done(answers[i]?.error ? undefined : answers[i]?.result);
    });
  } catch (err) {
    downUntil = Date.now() + REST;
    console.error("[redis] unavailable, using this server's memory:", err instanceof Error ? err.message : err);
    batch.forEach((b) => b.done(undefined));
  }
}

/** Runs one command. null is Redis's own "nothing there"; undefined means that it could not be asked. */
export function redis(...command: Command): Promise<unknown> {
  if (!connection() || Date.now() < downUntil) return Promise.resolve(undefined);
  return new Promise((done) => {
    if (queue.push({ command, done }) === 1) queueMicrotask(send);
  });
}
