"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { getService } from "@/lib/content";
import { frames } from "@/lib/frames";
import { fade, glideTo, lineEnd, playScene, span } from "@/lib/scene";
import styles from "./ShopScene.module.css";

const SCREENS = 6.7;
const COUNT = 91; // 0: the shop as it was. 18, 36, 54, 72, 90: after each of the five
const STEPS = [
  { slug: "visual-branding", head: "People see who you are.", line: "One name, one color, on the front and around the corner." },
  { slug: "web-design-development", head: "They find the door.", line: "A site that says what you do, and leads them in." },
  { slug: "custom-software", head: "The work fits on one board.", line: "What lay around on paper has one place." },
  { slug: "ai-automation", head: "The mail sorts itself.", line: "And a person still has the last word." },
  { slug: "data-intelligence", head: "You see how it is going.", line: "Counted once, and the same for everyone." },
].map((s) => ({ ...s, name: getService(s.slug)!.short }));
const from = (k: number) => 0.32 + k * 1.06; // the moment step k starts to build
const END = from(5) + 0.1;

/** One small shop and the five services. It is built up while the reader scrolls: everything red is something we built. */
export function ShopScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = track.current, view = stage.current, cv = canvas.current;
    if (!el || !view || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = cv.getContext("2d")!;
    const [intro] = view.querySelectorAll<HTMLElement>("[data-intro]"), steps = Array.from(view.querySelectorAll<HTMLElement>("[data-step]"));
    const names = Array.from(view.querySelectorAll<HTMLElement>("[data-name]")), row = view.querySelector<HTMLElement>("[data-names]")!;
    let w = 1, h = 1, wide = true, end = 0, u = 0, painted = -1, late = true, on = 0;
    const small = window.innerWidth < window.innerHeight && window.innerWidth < 900;
    const load = () => {
      const theme = document.documentElement.classList.contains("light") ? "day" : "night";
      const s = frames(small ? (COUNT + 1) / 2 : COUNT, (i) => `/images/services/shop/${theme}/${small ? "p" : "w"}-${String(small ? i * 2 : i).padStart(3, "0")}.webp`, () => { late = true; }, small ? 7 : 9);
      s.start();
      return s;
    };
    let film = load();

    const measure = (width: number, height: number) => {
      w = width;
      h = height;
      wide = w > h;
      end = lineEnd(view, view.querySelectorAll<HTMLElement>("[data-step] h2"));
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * ratio);
      cv.height = Math.round(h * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      painted = -1;
    };
    const draw = (at: number, dt: number) => {
      u = at * SCREENS;
      let t = 0;
      for (let k = 0; k < 5; k++) t += span(u, from(k), from(k) + 0.82);
      if (late || t !== painted || on < 1) {
        // the frame is 10 by 9, with the shop in its middle and, later, the website at its left edge
        const size = wide ? Math.min(w * 0.7, h * 1.13) : Math.min(w * 1.16, h * 0.56);
        const mid = Math.max(w * 0.685, Math.min(end + 36 + size * 0.48, w - size * 0.43));
        const x = wide ? mid - size / 2 : w / 2 - size * 0.49, y = (wide ? h * 0.485 : h * 0.33) - size * 0.45;
        const lift = (1 - on) * h * 0.05;
        if (film.paint(g, t / 5, x, y + lift, size, size * 0.9)) on = Math.min(1, on + (1 - on) * Math.min(1, dt * 5) + 0.002);
        cv.style.opacity = on.toFixed(3);
        painted = t;
        late = false;
      }
      const out = span(u, 0.1, 0.38);
      fade(intro, 1 - out);
      intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;
      steps.forEach((n, i) => {
        const a = i < 5 ? from(i) + 0.3 : END, b = i < 5 ? from(i + 1) + (i === 4 ? 0 : 0.06) : 99, come = span(u, a, a + 0.16), go = span(u, b, b + 0.14);
        fade(n, come * (1 - go));
        n.style.visibility = come * (1 - go) > 0.01 ? "" : "hidden";
        n.style.transform = `translateY(${((1 - come) * 30 - go * 24).toFixed(1)}px)`;
      });
      fade(row, span(u, 0.4, 0.62));
      names.forEach((n, i) => {
        n.style.setProperty("--done", span(u, from(i) + 0.1, from(i) + 0.82).toFixed(3));
        n.toggleAttribute("data-now", u > from(i) + 0.3 && u < from(i + 1) + 0.2);
      });
    };
    const stop = playScene({ track: el, view, measure, draw, top: 0.16 });
    const theme = new MutationObserver(() => { film.stop(); film = load(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { stop(); theme.disconnect(); film.stop(); };
  }, []);

  return (
    <section ref={track} data-hero data-ambient="0" data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={styles.canvas} aria-hidden />
        <div data-intro className={styles.intro}>{children}</div>
        <ol className={styles.steps} aria-label="What each of the five adds to one small shop">
          {STEPS.map((s, i) => (
            <li key={s.slug} data-step>
              <span className={styles.still} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element -- only shown when the scene stands still */}
                {(["night", "day"] as const).map((t) => <img key={t} className={t === "day" ? "by-day" : "by-night"} src={`/images/services/shop/${t}/p-${String((i + 1) * 18).padStart(3, "0")}.webp`} alt="" width={720} height={648} loading="lazy" />)}
              </span>
              <h2 className="t-display">{s.head}</h2>
              <p className="t-lead">{s.line}</p>
              <Link href={`/services/${s.slug}`} className="text-link">{s.name} <span className="arrow" aria-hidden>↗</span></Link>
            </li>
          ))}
          <li data-step>
            <h2 className="t-display">Everything red is something we built.</h2>
            <p className="t-lead">Most projects use more than one of the five.</p>
          </li>
        </ol>
        <ul data-names className={styles.names} aria-label="Go to a service in the picture">
          {STEPS.map((s, i) => (
            <li key={s.slug}><button type="button" data-name onClick={() => track.current && glideTo(track.current, (from(i) + 0.86) / SCREENS)}>{s.name}</button></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
