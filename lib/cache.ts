import { redis } from "./redis.ts";

/**
 * Remembers what took work to find out: first in this server's memory, then in Redis, where every server finds it.
 * Whoever asks while the answer is still being worked out waits for the same one. A new deployment starts with an
 * empty cache, so nobody is shown words that have since been changed.
 */
const ROOM = 300;
const VERSION = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || "local").slice(0, 12);

const memory = new Map<string, { value: unknown; until: number }>();
const working = new Map<string, Promise<unknown>>();

function remember(key: string, value: unknown, seconds: number) {
  memory.delete(key);
  memory.set(key, { value, until: Date.now() + seconds * 1000 });
  // a Map keeps its order, so the first one is the one that has not been asked for the longest
  if (memory.size > ROOM) memory.delete(memory.keys().next().value!);
}

export function cached<T>(
  name: string,
  seconds: number,
  make: () => T | Promise<T>,
  /** what may be finished after the visitor has their answer (Next.js: after) */
  later: (work: () => Promise<unknown>) => void = (work) => void work(),
): Promise<T> {
  const key = `vl:${VERSION}:${name}`, here = memory.get(key);
  if (here && here.until > Date.now()) {
    remember(key, here.value, (here.until - Date.now()) / 1000);
    return Promise.resolve(here.value as T);
  }
  const same = working.get(key);
  if (same) return same as Promise<T>;

  const work = (async () => {
    const there = await redis("GET", key);
    if (typeof there === "string") {
      try {
        const value = JSON.parse(there) as T;
        remember(key, value, seconds);
        return value;
      } catch { /* not ours: work it out again */ }
    }
    const value = await make();
    remember(key, value, seconds);
    if (there !== undefined) later(() => redis("SET", key, JSON.stringify(value), "EX", seconds));
    return value;
  })().finally(() => working.delete(key));
  working.set(key, work);
  return work;
}
