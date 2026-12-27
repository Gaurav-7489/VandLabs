import { clamp } from "@/lib/scene";

export type Box = { x: number; y: number; w: number; h: number; cx: number; cy: number; r: number; b: number };
type Strand = {
  /** the section the thread runs down */
  root: HTMLElement;
  /** every path that draws the thread (the thread and its shadow) */
  paths: SVGPathElement[];
  /** the way it takes; `gate` is the first part of it, up to where it has to wait */
  build: (box: (el: Element | string) => Box, w: number, h: number) => { d: string; gate?: string };
  /** may it pass the gate? */
  open?: () => boolean;
  /** how far down the window the end of the thread is held, 0 to 1 */
  tip?: number;
};

/**
 * A red thread that is laid by the scroll. Its end stays at one height of the window; what it reaches
 * (`data-knot`) gets `data-on`. A loop in the way is laid at the speed of a hand and not in one jump.
 * With reduced motion all of it is there from the start.
 */
export function layStrand({ root, paths, build, open, tip = 0.72 }: Strand) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const knots = Array.from(root.querySelectorAll<HTMLElement>("[data-knot]"));
  let len = 1, gate = Infinity, raf = 0, last = 0, at = 0, seen = false;
  let lowest: number[] = []; // the lowest point the thread has reached, for every STEP of its length
  let tops: number[] = [];
  let wide = 0, high = 0; // the size it was laid for
  const STEP = 40;

  const size = () => {
    const o = root.getBoundingClientRect();
    wide = o.width;
    high = o.height;
    const box = (el: Element | string): Box => {
      const r = (typeof el === "string" ? root.querySelector(el)! : el).getBoundingClientRect();
      const x = r.left - o.left, y = r.top - o.top;
      return { x, y, w: r.width, h: r.height, cx: x + r.width / 2, cy: y + r.height / 2, r: x + r.width, b: y + r.height };
    };
    const way = build(box, root.clientWidth, root.clientHeight);
    const p = paths[0];
    gate = Infinity;
    if (way.gate) {
      p.setAttribute("d", way.gate);
      gate = p.getTotalLength();
    }
    paths.forEach((e) => e.setAttribute("d", way.d));
    len = p.getTotalLength();
    lowest = [];
    for (let l = 0, y = 0; l <= len; l += STEP) lowest.push((y = Math.max(y, p.getPointAtLength(l).y)));
    paths.forEach((e) => (e.style.strokeDasharray = `${len} ${len}`));
    tops = knots.map((k) => box(k).y);
  };
  const draw = () => {
    paths.forEach((e) => (e.style.strokeDashoffset = String(len - at)));
    const low = lowest[Math.min(lowest.length - 1, Math.floor(at / STEP))] ?? 0;
    knots.forEach((k, i) => k.toggleAttribute("data-on", low >= tops[i] - 2));
  };
  const goal = () => {
    const y = window.innerHeight * tip - root.getBoundingClientRect().top;
    let a = 0, b = lowest.length - 1;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (lowest[m] <= y) a = m;
      else b = m - 1;
    }
    const l = a === lowest.length - 1 ? len : (a + clamp((y - lowest[a]) / Math.max(1, lowest[a + 1] - lowest[a]))) * STEP;
    return open && !open() ? Math.min(l, gate) : l;
  };
  const frame = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    const to = goal(), gap = to - at;
    if (!seen) at = to;
    else {
      const most = (window.innerHeight * 1.1 + Math.abs(gap) * 1.6) * dt;
      at += clamp(gap * (1 - Math.exp(-dt * 7)), -most, most);
    }
    seen = true;
    draw();
    raf = requestAnimationFrame(frame);
  };

  size();
  at = still ? len : 0;
  draw();
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (e.isIntersecting && !still) raf = requestAnimationFrame(frame);
  }, { rootMargin: "10% 0px" });
  io.observe(root);
  const ro = new ResizeObserver(() => {
    // measuring the whole way takes long, and a picture that has just come in changes it by a part of a pixel
    const now = root.getBoundingClientRect();
    if (Math.abs(now.width - wide) < 1 && Math.abs(now.height - high) < 1) return;
    size();
    if (still) at = len;
    draw();
  });
  ro.observe(root);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
  };
}
