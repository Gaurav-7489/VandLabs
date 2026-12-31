"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from "react";
import type Lenis from "lenis";
import type { Found, FoundPage } from "@/lib/search";
import { LONGEST, TRY, plain, tidy } from "@/lib/search-words";
import styles from "./Search.module.css";

const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What has been found during this visit, so that going back to a word is instant. */
const known = new Map<string, FoundPage>();

async function ask(q: string, page: number, signal: AbortSignal): Promise<FoundPage> {
  const res = await fetch(`/api/search?${new URLSearchParams({ q, page: String(page) })}`, { signal });
  const json = (await res.json().catch(() => ({}))) as Partial<FoundPage> & { ok?: boolean; error?: string };
  if (!res.ok || !json.ok || !json.items) throw new Error(json.error || "The search isn’t answering right now.");
  return json as FoundPage;
}

/** The words that were typed, set off where they appear. */
function Marked({ text, typed }: { text: string; typed: string[] }) {
  return text.split(/([\p{L}\p{N}]+)/u).map((part, i) => (i % 2 && typed.some((w) => plain(part).startsWith(w)) ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>));
}

/** What we say when there is nothing; the same words always get the same answer. "Nothing" stands above it. */
const NONE = [
  (q: string) => `We looked behind every page and under the ball. No “${q}” anywhere.`,
  (q: string) => `“${q}” must have rolled off to somebody else’s website.`,
  (q: string) => `The ball went to look for “${q}” and came back alone.`,
];
const none = (q: string) => NONE[[...q].reduce((n, c) => n + c.charCodeAt(0), 0) % NONE.length](q.length > 60 ? `${q.slice(0, 57).trim()}…` : q);

/** Up to five places that are close to what was asked for. */
function Near({ near, head, choose }: { near: Pick<Found, "href" | "title" | "kind">[]; head: string; choose: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  return near.length ? (
    <nav aria-label={head} className={styles.near}>
      <p>{head}</p>
      <div>
        {near.map((n, i) => (
          <Link key={n.href + n.title} href={n.href} prefetch={false} onClick={choose} style={{ ["--i" as string]: i }}>{n.title} <span>{n.kind}</span></Link>
        ))}
      </div>
    </nav>
  ) : null;
}

/**
 * The search: one line to type in and what it finds, page by page (app/api/search). The red ball of the opening
 * is the full stop behind the words. It hops along with every letter, and marks the result one is about to open.
 */
export function Search({ from, onClose }: { from: RefObject<HTMLButtonElement | null>; onClose: () => void }) {
  const router = useRouter();
  const sheet = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const mirror = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const ball = useRef<HTMLElement>(null);
  /** the button or Enter was pressed: the first result gets the focus as soon as it is there */
  const go = useRef(false);
  const waiting = useRef<{ timer?: number; stop?: AbortController }>({});

  const [text, setText] = useState("");
  const [found, setFound] = useState<FoundPage | null>(null);
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [on, setOn] = useState(-1);
  const typed = found?.words ?? [];
  const items = found?.items ?? [];

  // ---------- the ball
  const last = useRef({ x: 0, y: 0, set: false });
  const place = useCallback((hop = true) => {
    const b = ball.current, s = stage.current?.getBoundingClientRect(), at = on >= 0 ? list.current?.children[on]?.querySelector("[data-spot]") : null, gap = stage.current?.querySelector("[data-gap]")?.getBoundingClientRect();
    if (!b || !s || !mirror.current || !input.current) return;
    const size = b.offsetWidth, line = mirror.current.getBoundingClientRect(), field = input.current.getBoundingClientRect(), r = at?.getBoundingClientRect();
    const x = gap ? gap.left + (gap.width - size) / 2 - s.left : r ? r.left - s.left : Math.min(line.right + size * 0.35, field.right - size) - s.left;
    const y = gap ? gap.bottom - s.top - size : r ? r.top - s.top + (r.height - size) / 2 : line.top - s.top + line.height * 0.785 - size;
    const p = last.current, way = Math.hypot(x - p.x, y - p.y);
    if (p.set && way < 0.5) return;
    Object.assign(p, { x, y, set: true });
    b.style.translate = `${x}px ${y}px`;
    if (!hop || still()) return;
    const up = Math.min(size * 2.4, size * 0.7 + way * 0.16), long = Math.min(520, 240 + way * 0.5);
    b.firstElementChild!.animate([{ translate: "0 0", scale: "1.08 0.92" }, { translate: `0 ${-up}px`, scale: "0.97 1.03", offset: 0.45 }, { translate: "0 0", scale: "1.1 0.9", offset: 0.9 }, { translate: "0 0", scale: "1" }], { duration: long, easing: "cubic-bezier(.33,.1,.4,1)" });
  }, [on]);
  useLayoutEffect(() => place(), [place, text, found, failure]);
  useEffect(() => {
    const again = () => place(false);
    document.fonts?.ready.then(again);
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, [place]);

  // ---------- opening and closing
  useLayoutEffect(() => {
    const d = sheet.current!, w = waiting.current;
    d.showModal();
    input.current?.focus();
    lenis()?.stop();
    // the ball comes out of the glass that was pressed
    const b = ball.current!, glass = from.current?.getBoundingClientRect(), s = stage.current!.getBoundingClientRect();
    if (glass?.width && !still()) {
      const x = glass.left + glass.width / 2 - s.left, y = glass.top + glass.height / 2 - s.top, { x: tx, y: ty } = last.current;
      b.animate([{ translate: `${x}px ${y}px`, scale: 0.4 }, { translate: `${(x + tx) / 2}px ${Math.min(y, ty) - 24}px`, scale: 0.9, offset: 0.4 }, { translate: `${tx}px ${ty}px`, scale: 1 }], { duration: 760, easing: "cubic-bezier(.5,.05,.35,1)" });
    }
    return () => {
      window.clearTimeout(w.timer);
      w.stop?.abort();
      lenis()?.start();
    };
  }, [from]);
  const close = () => {
    const d = sheet.current;
    if (!d?.open) return;
    if (still()) { d.close(); return; }
    d.dataset.leaving = "";
    window.setTimeout(() => d.close(), 180);
  };

  // ---------- asking
  /** On to what was found; on a phone this also puts the keyboard away. */
  const land = () => {
    go.current = false;
    window.setTimeout(() => {
      const first = list.current?.hidden ? null : list.current?.querySelector("a");
      if (first) first.focus({ preventScroll: true });
      else if (window.matchMedia("(pointer: coarse)").matches) input.current?.blur();
    }, 30);
  };
  const submit = () => {
    const q = tidy(text);
    if (q.length < 2) { input.current?.focus(); return; }
    if (found?.query === q && !busy && !failure) { land(); return; }
    go.current = true;
    look(text, true);
    if (known.has(q)) land();
  };
  const look = (value: string, now = false) => {
    go.current = now && go.current;
    const q = tidy(value), w = waiting.current;
    setText(value);
    setOn(-1);
    window.clearTimeout(w.timer);
    w.stop?.abort();
    const before = known.get(q);
    if (q.length < 2 || before) {
      setFound(before ?? null);
      setFailure("");
      setBusy(false);
      return;
    }
    const stop = (w.stop = new AbortController());
    w.timer = window.setTimeout(async () => {
      setBusy(true);
      try {
        const page = await ask(q, 1, stop.signal);
        known.set(q, page);
        setFound(page);
        setFailure("");
        if (go.current) land();
        stage.current?.parentElement?.scrollTo({ top: 0 });
      } catch (err) {
        if (stop.signal.aborted) return;
        setFailure(err instanceof TypeError ? "We can’t reach the search. Please check your connection." : (err as Error).message);
      }
      if (!stop.signal.aborted) setBusy(false);
    }, now ? 0 : 170);
  };
  const more = async () => {
    if (!found || busy) return;
    const stop = (waiting.current.stop = new AbortController()), first = found.items.length;
    setBusy(true);
    try {
      const next = await ask(found.query, found.page + 1, stop.signal), all = { ...next, items: [...found.items, ...next.items] };
      known.set(found.query, all);
      setFound(all);
      setFailure("");
      // whoever pressed the button goes on reading where the new ones begin
      window.setTimeout(() => (list.current?.children[first]?.querySelector("a") as HTMLElement | null)?.focus({ preventScroll: true }), 30);
    } catch (err) {
      if (stop.signal.aborted) return;
      setFailure(err instanceof TypeError ? "We can’t reach the search. Please check your connection." : (err as Error).message);
    }
    if (!stop.signal.aborted) setBusy(false);
  };

  // ---------- choosing
  const point = (i: number) => {
    if (i === on) return;
    setOn(i);
    if (i >= 0 && items[i]) router.prefetch(items[i].href.split("#")[0]);
  };
  const choose = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const to = new URL(e.currentTarget.href);
    lenis()?.start();
    sheet.current?.close();
    // a place on the page that is already open
    if (to.pathname === window.location.pathname) {
      e.preventDefault();
      if (!to.hash) { lenis()?.scrollTo(0); if (!lenis()) window.scrollTo({ top: 0 }); return; }
      if (window.location.hash === to.hash) window.history.replaceState(window.history.state, "", to.pathname);
      window.location.hash = to.hash;
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const links = Array.from(list.current?.querySelectorAll("a") ?? []), at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const next = at + (e.key === "ArrowDown" ? 1 : -1);
      if (!links.length || next >= links.length) return;
      e.preventDefault();
      if (next < 0) input.current?.focus();
      else links[next].focus();
    } else if (e.key === "Enter" && document.activeElement === input.current && links[0] && !busy && found?.query === tidy(text) && !window.matchMedia("(pointer: coarse)").matches) {
      e.preventDefault();
      links[0].click();
    } else if (at >= 0 && e.key.length === 1 && e.key !== " " && !e.metaKey && !e.ctrlKey && !e.altKey) {
      input.current?.focus(); // the letter still arrives, there
    }
  };

  const gone = !!found && !found.total && !failure;
  const q = tidy(text), left = found ? found.total - items.length : 0;
  return (
    <dialog ref={sheet} className={styles.sheet} aria-label="Search" onClose={onClose} onCancel={(e) => { e.preventDefault(); close(); }} onKeyDown={onKey} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={styles.scroll} data-lenis-prevent>
        <div className={`container-x ${styles.top}`}>
          <button type="button" onClick={close} className={styles.close}>Close</button>
        </div>
        <div ref={stage} className={`container-x ${styles.stage}`} data-busy={busy ? "" : undefined} data-empty={text ? undefined : ""} data-none={gone ? "" : undefined}>
          <form role="search" className={styles.line} onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <span ref={mirror} aria-hidden className={styles.mirror}>{text || "Search VandLabs"}</span>
            <input ref={input} type="text" inputMode="search" enterKeyHint="search" value={text} onChange={(e) => look(e.target.value)} onFocus={() => point(-1)} maxLength={LONGEST} placeholder="Search VandLabs" aria-label="Search VandLabs" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
            <button type="submit" className={styles.go} aria-label="Find it"><svg viewBox="0 0 20 20" aria-hidden><path d="M12.6 12.6 17 17" /><circle cx="8.6" cy="8.6" r="5.4" /></svg></button>
          </form>

          <p role="status" className={styles.count}>
            {failure ? null : found ? (!found.total ? "Nothing found" : found.reread ? <>{found.total === 1 ? "One result" : `${found.total} results`} for <b>{found.words.join(found.words.length > 3 ? ", " : " ")}</b></> : !found.whole ? "Nothing fits all of it. This comes closest:" : found.total === 1 ? "One result" : `${found.total} results`) : q.length === 1 ? "One more letter" : ""}
          </p>

          {failure ? (
            <div role="alert" className={styles.empty}>
              <p>{failure}</p>
              <button type="button" className="text-link" onClick={() => look(text, true)}>Try again</button>
            </div>
          ) : !found && q.length < 2 ? (
            <div className={styles.try}>
              <p>Not sure what to look for? Try one of these.</p>
              <ul>{TRY.map((t, i) => <li key={t} style={{ ["--i" as string]: i }}><button type="button" onClick={() => { look(t, true); input.current?.focus(); }}>{t}</button></li>)}</ul>
            </div>
          ) : found && !found.total ? (
            <div className={styles.empty}>
              {/* the ball is the o */}
              <p className={styles.nothing}><span className="sr-only">Nothing here.</span><span aria-hidden>N<i data-gap />thing here.</span></p>
              <p>{none(found.query)}</p>
              <Near near={found.near} head="But these are really here:" choose={choose} />
              <p className={styles.ask}>Or <Link href="/contact" className="text-link" onClick={choose}>ask us</Link></p>
            </div>
          ) : null}

          <ol ref={list} className={styles.list} hidden={!items.length || !!failure} onPointerLeave={() => point(items.length && document.activeElement?.closest("li") ? Array.from(list.current!.children).indexOf(document.activeElement.closest("li")!) : -1)}>
            {items.map((r, i) => (
              <li key={`${found!.query} ${r.href} ${r.title}`} style={{ ["--i" as string]: i % 8 }}>
                <Link href={r.href} prefetch={false} data-on={on === i ? "" : undefined} onPointerMove={() => point(i)} onFocus={() => point(i)} onClick={choose}>
                  <span data-spot className={styles.spot} aria-hidden />
                  <span className={styles.title}><Marked text={r.title} typed={typed} /></span>
                  <span className={styles.kind}>{r.kind}</span>
                  <span className={styles.text}><Marked text={r.text} typed={typed} /></span>
                </Link>
              </li>
            ))}
          </ol>
          {left > 0 && !failure ? <button type="button" className={`btn btn-ghost ${styles.more}`} onClick={more} disabled={busy}>Show {Math.min(left, found!.size)} more</button> : null}
          {found?.total && !failure ? <Near near={found.near} head="You may also like" choose={choose} /> : null}

          <i ref={ball} className={styles.ball} aria-hidden><b /></i>
        </div>
      </div>
    </dialog>
  );
}
