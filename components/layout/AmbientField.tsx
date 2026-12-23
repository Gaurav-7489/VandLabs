"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * The quiet background of the whole site: fine points of light carried on one slow wave, and a
 * trace of the Earth's blue behind them. It is mounted once in the layout and its motion depends
 * only on the clock, so it never restarts between sections or pages; sections only turn it up or
 * down (data-ambient="0..1", read from whichever section crosses the middle of the screen).
 *
 * Text always wins: points fade out before they reach any line of text on screen, and opaque
 * surfaces simply cover the field. It sleeps while nothing would show, runs at half rate on small
 * or modest devices, and with reduced motion only the still light remains.
 */

const TEXT = "h1,h2,h3,h4,p,li,dt,dd,blockquote,label,a,button,input,select,textarea,time";
const PAD = 16;
const DEFAULT = 0.7;

/** Pages with a background of their own keep it; the rest of the inner pages are quieter than home. */
function levelFor(pathname: string) {
  if (pathname === "/") return 1;
  if (/^\/services\/.+/.test(pathname)) return 0;
  return 0.6;
}

const frac = (v: number) => v - Math.floor(v);
const hash = (n: number) => frac(Math.sin(n * 91.7 + 47.3) * 43758.5453);

export function AmbientField() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const level = useRef(levelFor(pathname));
  const rescan = useRef<() => void>(() => {});

  useEffect(() => {
    level.current = levelFor(pathname);
    rescan.current();
  }, [pathname]);

  useEffect(() => {
    const el = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!el || !canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const modest = (navigator.hardwareConcurrency ?? 8) <= 4;

    /* ---- which section is on screen, and which text ---- */
    const text = new Set<Element>();
    let section = DEFAULT;
    const textWatch = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) text.add(e.target);
      else text.delete(e.target);
    });
    const sectionWatch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const v = (e.target as HTMLElement).dataset.ambient;
          section = v === undefined ? DEFAULT : Number(v);
        }
        wake();
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    let scanTimer = 0;
    const scan = () => {
      window.clearTimeout(scanTimer);
      scanTimer = window.setTimeout(() => {
        textWatch.disconnect();
        sectionWatch.disconnect();
        text.clear();
        document.querySelectorAll(TEXT).forEach((n) => { if (n.closest("main, footer")) textWatch.observe(n); });
        document.querySelectorAll("main section, main article, footer").forEach((n) => sectionWatch.observe(n));
      }, 120);
    };
    rescan.current = scan;

    /* ---- the field ---- */
    let W = 0, H = 0, dpr = 1, n = 0;
    let shown = new Float32Array(0);
    let fg = "#fff";
    const light = () => document.documentElement.classList.contains("light");
    const setup = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, W < 1024 ? 1.25 : 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const next = W < 768 ? 80 : W < 1024 ? 140 : 260;
      if (next !== n) {
        n = next;
        shown = new Float32Array(n);
      }
      fg = light() ? "#1b2c52" : "#e9efff";
    };

    let raf = 0;
    let running = false;
    let last = 0;
    let intensity = 0;
    let rects: number[] = [];
    let readAt = 0;
    let readY = -1;
    let scroll = window.scrollY;
    const pointer = { x: 0, y: 0, ex: 0, ey: 0 };

    const readRects = () => {
      rects = [];
      for (const t of text) {
        const r = t.getBoundingClientRect();
        if (r.width > 1 && r.bottom > -PAD && r.top < H + PAD) rects.push(r.left - PAD, r.top - PAD, r.right + PAD, r.bottom + PAD);
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      // small and modest devices: about 30 frames a second is plenty for motion this slow
      if ((modest || W < 1024) && now - last < 30) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      const goal = level.current * section;
      intensity += (goal - intensity) * (1 - Math.exp(-dt * 2.2));
      el.style.setProperty("--ambient", intensity.toFixed(3));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (goal === 0 && intensity < 0.01) {
        running = false;
        cancelAnimationFrame(raf);
        return;
      }

      if (window.scrollY !== readY || now - readAt > 400) {
        readRects();
        readY = window.scrollY;
        readAt = now;
      }
      scroll += (window.scrollY - scroll) * (1 - Math.exp(-dt * 8));
      pointer.ex += (pointer.x - pointer.ex) * (1 - Math.exp(-dt * 2.5));
      pointer.ey += (pointer.y - pointer.ey) * (1 - Math.exp(-dt * 2.5));

      const t = now / 1000;
      const ribbon = Math.round(n * 0.66);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = fg;
      for (let i = 0; i < n; i++) {
        const a = hash(i);
        const b = hash(i + 0.37);
        const z = 0.35 + 0.65 * hash(i + 0.71); // depth: nearer points are larger, brighter and move more
        let x: number, y: number;
        if (i < ribbon) {
          // one wide wave across the screen; scrolling leans on its phase, so it flows with the page
          const u = frac(a + t * 0.0045 * z);
          const phase = t * 0.11 + scroll * 0.00055;
          const spread = (b - 0.5) * (0.16 + 0.2 * Math.abs(Math.sin(u * 3.1 + phase * 0.6)));
          x = (u * 1.12 - 0.06) * W;
          y = (0.52 + 0.2 * Math.sin(u * 4.4 + phase) + 0.06 * Math.sin(u * 10.5 - phase * 1.3) + spread) * H;
        } else {
          x = frac(a + t * 0.0016 * z) * (W + 40) - 20 + Math.sin(t * 0.17 + b * 20) * 12;
          y = frac(b - t * 0.0024 * z - (scroll / H) * 0.07 * z) * (H + 40) - 20;
        }
        x -= pointer.ex * 16 * z;
        y += pointer.ey * 11 * z;

        let clear = 1;
        for (let r = 0; r < rects.length; r += 4) {
          if (x > rects[r] && x < rects[r + 2] && y > rects[r + 1] && y < rects[r + 3]) { clear = 0; break; }
        }
        // gone at once when text arrives, back slowly once it has passed
        shown[i] = clear ? shown[i] + (1 - shown[i]) * (1 - Math.exp(-dt * 1.6)) : shown[i] * Math.exp(-dt * 16);
        const twinkle = 0.72 + 0.28 * Math.sin(t * (0.4 + a * 0.5) + b * 40);
        const alpha = shown[i] * intensity * z * z * twinkle * 0.85;
        if (alpha < 0.012) continue;
        const s = 0.9 + z * 1.3;
        ctx.globalAlpha = alpha;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    const wake = () => {
      if (running || reduced || document.hidden || level.current * section === 0) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    setup();
    scan();
    if (reduced) el.style.setProperty("--ambient", "0.6");

    const onResize = () => { setup(); wake(); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.x = (e.clientX / W) * 2 - 1;
      pointer.y = -((e.clientY / H) * 2 - 1);
    };
    const onVis = () => {
      if (!document.hidden) return wake();
      running = false;
      cancelAnimationFrame(raf);
    };
    const grow = new ResizeObserver(scan);
    grow.observe(document.body);
    const themeWatch = new MutationObserver(() => { fg = light() ? "#1b2c52" : "#e9efff"; });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(scanTimer);
      rescan.current = () => {};
      textWatch.disconnect();
      sectionWatch.disconnect();
      grow.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={root} className="ambient-field" aria-hidden>
      <span className="ambient-light" />
      <canvas ref={canvasRef} />
    </div>
  );
}
