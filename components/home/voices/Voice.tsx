"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { follow } from "@/lib/follow";
import { detectWebGL } from "@/lib/hooks";
import { clamp, ease, mix } from "@/lib/scene";
import type { Written } from "./written";
import styles from "./Voices.module.css";

const LOOKS = {
  house: "A house in line drawing. Its walls, its roof and the leaves of the palm beside it are written, word by word, with the sentence next to it.",
  check: "A pile of finished papers with a large check mark standing on it, written, word by word, with the sentence next to it.",
};

/**
 * What a client said, and what they do, built from the very words: while the sentence is read, every word also
 * appears wherever it stands on the walls. With the last one the lights go on. Without WebGL the sentence is enough.
 */
export function Voice({ quote, thing, children }: { quote: string; thing: keyof typeof LOOKS; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = quote.split(" ");

  useEffect(() => {
    const el = root.current, cv = canvas.current, said = el?.querySelector("blockquote");
    if (!el || !cv || !said) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, list = quote.split(" "), end = list.length + 6;
    const spans = Array.from(said.querySelectorAll<HTMLElement>("[data-w]")), shown: string[] = [];
    const night = () => !document.documentElement.classList.contains("light");
    let scene: Written | null = null, off = false, asked = false, raf = 0, last = 0, seen = false, dirty = true;
    let read = still ? 1 : -1, built = still ? 1 : 0, turn = 0, hand = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };

    const say = (n: number) => spans.forEach((s, i) => {
      const on = ease((n - i) / 0.9), fresh = on * (1 - ease((n - i - 1.6) / 3.9)), key = `${on.toFixed(2)} ${fresh.toFixed(2)}`;
      if (shown[i] === key) return;
      shown[i] = key;
      s.style.opacity = String(mix(0.24, 1, on));
      s.style.color = fresh > 0.01 ? `color-mix(in srgb, var(--color-accent) ${Math.round(fresh * 100)}%, var(--color-fg))` : "";
    });

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const vh = window.innerHeight, q = said.getBoundingClientRect(), box = cv.getBoundingClientRect();
      // it is read while it comes up the window, and is through before it leaves the middle
      const goal = still ? 1 : clamp((vh * 0.84 - q.top) / (q.height + vh * 0.18)), up = still ? 1 : clamp((vh * 0.96 - box.top) / (vh * 0.5));
      const way = still ? 0.5 : clamp((vh - box.top) / (vh + box.height));
      const old = [read, built, turn, at.x, at.y];
      read = read < 0 ? goal : follow(read, goal, dt, 4, 0.42);
      built = follow(built, up, dt, 4, 0.9);
      // each is seen from the side of its sentence
      turn = thing === "house" ? mix(-0.66, -0.12, way) : mix(0.62, 0.02, way);
      at.x += (hand.x - at.x) * (1 - Math.exp(-dt * 3));
      at.y += (hand.y - at.y) * (1 - Math.exp(-dt * 3));
      const moved = dirty || [read, built, turn, at.x, at.y].some((v, i) => Math.abs(v - old[i]) > 0.0002);
      if (moved) {
        const n = read * end;
        if (!still) say(n);
        scene?.draw({ read: n, built: ease(built), lit: ease((n - list.length + 1) / 4), turn: turn + at.x * 0.09, lean: 0.21 - at.y * 0.045 });
        el.dataset.read = read > 0.98 ? "all" : read > 0.02 ? "some" : "";
        dirty = false;
      }
      if (seen && !still) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(frame); } };

    const measure = () => {
      const w = cv.clientWidth, h = cv.clientHeight;
      if (scene && w && h) scene.size(w, h);
      dirty = true;
      wake();
    };
    // without a picture there is no need to leave room for one
    const alone = () => { el.dataset.plain = ""; };
    const load = async () => {
      asked = true;
      if (!detectWebGL()) return;
      // the first family is the site's own; asking for the fallback as well fails wherever that one is not installed
      const own = document.fonts.load(`600 40px ${getComputedStyle(cv).fontFamily.split(",")[0]}`).catch(() => {});
      const [{ makeWritten }] = await Promise.all([import("./written"), own]);
      if (off) return;
      scene = makeWritten(cv, thing, list, night());
      if (!scene) return alone();
      measure();
      cv.parentElement!.dataset.state = "drawn";
    };
    if (!detectWebGL()) alone();
    if (!still) say(0);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !asked) load().catch(alone); wake(); }, { rootMargin: "45% 0px" });
    io.observe(el);
    const ro = new ResizeObserver(measure);
    ro.observe(cv);
    const theme = new MutationObserver(() => { scene?.theme(night()); dirty = true; wake(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const point = (e: PointerEvent) => { if (e.pointerType === "mouse") hand = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }; };
    window.addEventListener("pointermove", point, { passive: true });
    return () => {
      off = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", point);
      scene?.free();
    };
  }, [quote, thing]);

  return (
    <figure ref={root} data-voice={thing} className={styles.voice}>
      <div className={styles.thing} data-state="waiting">
        <canvas ref={canvas} role="img" aria-label={LOOKS[thing]} />
      </div>
      <div className={`container-x ${styles.room}`}>
        <div className={styles.said}>
          <blockquote className="hang">
            <span className="text-accent">“</span>
            {words.map((w, k) => <span key={k} data-w>{k ? " " : ""}{w}</span>)}
            <span className="text-accent">”</span>
          </blockquote>
          {children}
        </div>
      </div>
    </figure>
  );
}
