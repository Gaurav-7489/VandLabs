import { follow } from "@/lib/follow";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
/** 0 to 1, eased, while v goes from a to b. */
export const span = (v: number, a: number, b: number) => ease((v - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Shows a part of a scene more or less. What can't be seen can't be clicked, but it can still be read out and reached by keyboard. */
export function fade(el: HTMLElement, opacity: number) {
  el.style.opacity = String(opacity);
  el.style.pointerEvents = opacity > 0.4 ? "" : "none";
}

/**
 * A picture shares the view with the words. In px from the top: where the breadcrumbs end, where the title and the
 * text below it begin, and where the highest of the later words begins.
 */
export function heights(view: HTMLElement) {
  const top = (n: HTMLElement) => {
    let y = 0;
    for (let p: HTMLElement | null = n; p && p !== view; p = p.offsetParent as HTMLElement | null) y += p.offsetTop;
    return y;
  };
  const crumbs = view.querySelector<HTMLElement>("[data-intro] nav"), title = view.querySelector<HTMLElement>("h1"), lead = view.querySelector<HTMLElement>("[data-intro] .t-lead");
  const words = Array.from(view.querySelectorAll<HTMLElement>("[data-step], [data-say]"), top);
  return { crumbs: crumbs ? top(crumbs) + crumbs.offsetHeight : 0, title: title ? top(title) : view.clientHeight / 2, lead: lead ? top(lead) : view.clientHeight, words: Math.min(view.clientHeight, ...words), each: words };
}

/** And in px from its left: where the longest line of these texts ends. */
export function lineEnd(view: HTMLElement, texts: Iterable<HTMLElement>) {
  const line = document.createRange();
  let end = 0;
  for (const text of texts) {
    line.selectNodeContents(text);
    end = Math.max(end, line.getBoundingClientRect().right);
  }
  return end - view.getBoundingClientRect().left;
}

type Scene = {
  /** the tall block that is scrolled through */
  track: HTMLElement;
  /** the view that holds still inside it */
  view: HTMLElement;
  measure: (width: number, height: number) => void;
  /** at: 0 to 1 through the track. dt: seconds since the last frame, 0 for a redraw. */
  draw: (at: number, dt: number) => void;
  rate?: number;
  /** the most of the scene, per second, that a hard flick may play */
  top?: number;
  /** what else is measured, so that a late font is noticed */
  watch?: Element[];
};

/**
 * Plays one scroll scene. The position eases toward the scroll and never faster than `top`, so a flick
 * is seen as a quick scene and not as a cut. It sleeps off screen. With reduced motion the scene is
 * drawn once, at its beginning, and the page lays the rest out as a plain sequence.
 */
export function playScene({ track, view, measure, draw, rate = 6, top = 0.3, watch = [] }: Scene) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vh = 1;
  let raf = 0;
  let last = 0;
  let hurry = 0;
  const target = () => {
    const r = track.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - vh));
  };
  const size = () => {
    vh = view.clientHeight;
    measure(view.clientWidth, vh);
  };
  size();
  let at = still ? 0 : target();
  draw(at, 0);
  view.dataset.ready = "1";

  const frame = (now: number) => {
    if (!track.isConnected) return; // the reader has just left the page
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    const pace = (hurry -= dt) > 0 ? 3 : 1;
    at = follow(at, target(), dt, rate * pace, top * pace);
    draw(at, dt);
    raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (e.isIntersecting && !still) raf = requestAnimationFrame(frame);
  });
  io.observe(track);
  // after a skip (components/home/Guide.tsx) the scene already stands at the new place when the fade lifts
  const land = () => { if (!still) draw((at = target()), 0); };
  window.addEventListener("vl:jump", land);
  // whoever comes with the Tab key should not have to wait to see where they are: the scene catches up quickly, and
  // goes to where the thing that is reached can be seen (data-seen, 0 to 1)
  const reach = (e: FocusEvent) => {
    const to = e.target as HTMLElement, part = to.closest<HTMLElement>("[data-seen]");
    if (still || !to.matches(":focus-visible")) return;
    hurry = 1.5;
    if (!part) return;
    let shows = 1;
    for (let n: HTMLElement | null = to; n && n !== track; n = n.parentElement) shows *= Number(getComputedStyle(n).opacity);
    if (shows < 0.9) glideTo(track, Number(part.dataset.seen));
  };
  track.addEventListener("focusin", reach);
  const ro = new ResizeObserver(() => {
    if (!track.isConnected) return;
    size();
    draw(at, 0);
  });
  [view, ...watch].forEach((e) => ro.observe(e));
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("vl:jump", land);
    track.removeEventListener("focusin", reach);
  };
}

type Lenis = { scrollTo: (y: number, o?: object) => void };
/** Glides to a share of a track (0 to 1), or to an element. Half as long for whoever uses the keyboard. */
export function glideTo(el: HTMLElement, share = 0) {
  const r = el.getBoundingClientRect();
  const y = r.top + window.scrollY + share * Math.max(0, r.height - window.innerHeight);
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) lenis.scrollTo(y, { duration: document.activeElement?.matches(":focus-visible") ? 0.7 : 1.4 });
  else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

/**
 * Tells each element, while it is near the screen, how far its middle has come up: 0 at the lower edge of
 * the window, 1 at the upper one. With reduced motion each is told once that it has arrived.
 */
export function onWay(els: HTMLElement[], tell: (el: HTMLElement, at: number, i: number) => void, arrived = 0.62) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach((el, i) => tell(el, arrived, i));
    return () => {};
  }
  let raf = 0;
  const run = () => {
    raf = 0;
    const vh = window.innerHeight;
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.2 && r.bottom > -vh * 0.2) tell(el, 1 - (r.top + r.height / 2) / vh, i);
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
  run();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", ask);
    window.removeEventListener("resize", ask);
  };
}
