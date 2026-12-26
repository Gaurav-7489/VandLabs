"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SharedCover } from "@/components/motion/PageTransition";
import { useIsLight } from "@/lib/hooks";
import { loadHouse, type House } from "@/lib/house";
import { clamp, ease, fade, heights, mix, playScene, span } from "@/lib/scene";
import styles from "./HouseScene.module.css";

/** how many screens of scrolling the scene takes */
const SCREENS = 4.3;

/* The house goes up in the order the site did. When each step is read, in screens. */
const STEPS = [
  { word: "Ground", line: "First we put everything in order: what they do, what they build, how to reach them.", at: [0.55, 1.12] },
  { word: "Walls", line: "Then a calm grid. The same twelve columns run under every page.", at: [1.2, 2.06] },
  { word: "Light", line: "Then the pictures. This house, the client’s own rendering, fills the first screen.", at: [2.14, 2.92] },
  { word: "Keys", line: "Then we handed it over. The team adds projects and changes the site themselves.", at: [3.72, 99] },
];

/** The homepage as a visitor gets it: its size, and which part of the picture it shows at which scale. */
const SITE = { wide: { w: 1440, h: 900, k: 0.996, x: 277 }, tall: { w: 390, h: 844, k: 0.9425, x: 793 } };

/**
 * Bhoomi Builders' case study opens as a drawing of their house. Scrolling builds it, and the finished
 * picture turns into their real homepage. With reduced motion, or without WebGL, it is read as a page.
 */
export function HouseScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const house = useRef<House | null>(null);
  const [state, setState] = useState<"waiting" | "ready" | "plain">("waiting");
  const light = useIsLight();

  useEffect(() => {
    const el = track.current, view = stage.current, cv = canvas.current;
    if (!el || !view || !cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const one = (s: string) => view.querySelector<HTMLElement>(s)!;
    const intro = one("[data-intro]"), grid = one("[data-grid]"), site = one("[data-site]"), phone = one("[data-phone]");
    const steps = Array.from(view.querySelectorAll<HTMLElement>("[data-step]"));
    let live = true;
    let stop = () => {};

    const begin = (h: House) => {
      house.current = h;
      let w = 1, vh = 1, wide = true, clock = 0, drawn = 0, words = 1, clean = 1, beside = 1;
      stop = playScene({
        track: el,
        view,
        measure: (width, height) => {
          w = width;
          vh = height;
          wide = w > vh;
          const at = heights(view);
          words = at.each[3]; // the site stands above the last of them
          clean = Math.min(at.lead, ...at.each.slice(0, 3)) - 8; // from here down there is only the page behind the words
          const keys = steps[3].querySelector("p")!.getBoundingClientRect(); // and beside it
          beside = keys.right - view.getBoundingClientRect().left + 28;
          h.size(w, vh);
        },
        draw: (at, dt) => {
          const u = at * SCREENS;
          clock += dt;
          drawn = Math.max(drawn, u > 0.35 ? 1 : ease(clock / 2.8));

          // the house: its foot stays where it is while the view leans in and walks along
          const base = Math.max(wide ? w / 2000 : 0, (vh * (wide ? 0.8 : 0.66)) / 1044);
          const foot = Math.min((wide ? 794 : 800) * base, clean - vh * 0.06);
          const lean = span(u, 0.35, 0.95) - span(u, 1.2, 2);
          const k0 = base * (1 + 0.2 * lean);
          const walk = wide ? mix(1000, 840, lean) : mix(mix(1180, 838, span(u, 0.2, 1)), mix(640, 838, span(u, 1.9, 2.6)), span(u, 1.2, 1.9));
          const x0 = clamp(walk - w / 2 / k0, 0, Math.max(0, 2000 - w / k0)), y0 = 800 - foot / k0;

          // the homepage: a window with the same picture in it
          const s = wide ? SITE.wide : SITE.tall;
          const side = Math.max(w * 0.045, (w - 1600) / 2 + 80);
          const fw = wide ? Math.min(w * 0.56, vh * 1.14, (w - side - beside) / 1.14) : Math.min(vh * 0.27, w * 0.72, ((words - 90) * s.w) / s.h), fh = (fw * s.h) / s.w;
          const fx = wide ? w - side - fw : (w - fw) / 2, fy = wide ? (vh - fh) / 2 + 20 : 76;
          const t = span(u, 2.98, 3.62);
          const hem = Math.min(1010, 800 + (clean - foot) / k0);
          const frame: [number, number, number, number] = [fx * t, fy * t, mix(w, fw, t), mix(vh, fh, t)];
          const k = mix(k0, (s.k * fw) / s.w, t), l = mix(x0, s.x, t), top = mix(y0, 0, t);
          h.draw({
            rect: [l, top, l + frame[2] / k, top + frame[3] / k],
            frame,
            round: 14 * t,
            drawn,
            built: 0.17 * span(u, 0.42, 0.98) + 0.55 * span(u, 1.16, 2.02) + 0.28 * span(u, 2.06, 2.62),
            light: span(u, 2.36, 2.96),
            dim: span(u, 3.3, 3.6),
            hem: [mix(800, 1300, span(u, 2.95, 3.35)), mix(hem, 1600, span(u, 2.95, 3.35))],
          });

          const gone = span(u, 0.08, 0.5);
          fade(intro, 1 - gone);
          intro.style.transform = `translateY(${(-gone * vh * 0.1).toFixed(1)}px)`;
          const lines = span(u, 1.2, 1.6) - span(u, 1.95, 2.25);
          grid.style.height = `${foot.toFixed(0)}px`;
          grid.style.clipPath = `inset(${((1 - span(u, 1.2, 1.75)) * 100).toFixed(1)}% 0 0 0)`;
          grid.style.opacity = String(clamp(lines));
          steps.forEach((n, i) => {
            const [a, b] = STEPS[i].at;
            const come = span(u, a, a + 0.16), go = span(u, b, b + 0.14);
            fade(n, come * (1 - go));
            n.style.setProperty("--y", String(((1 - come) * 40 - go * 26).toFixed(1)));
          });
          site.style.cssText = `width:${s.w}px;height:${s.h}px;transform:translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px) scale(${(fw / s.w).toFixed(4)});opacity:${span(u, 3.42, 3.7).toFixed(3)}`;
          const ph = fh * 0.86, pin = span(u, 3.5, 4.05);
          phone.style.cssText = wide
            ? `height:${ph.toFixed(1)}px;transform:translate(${(fx - ph * 0.26).toFixed(1)}px,${(fy + fh * 0.3 + (1 - pin) * vh * 0.6).toFixed(1)}px);opacity:${clamp(pin * 2)}`
            : "display:none";
        },
        top: 0.22,
      });
      setState("ready");
    };

    loadHouse(cv)
      .then((h) => {
        if (!live) h?.free();
        else if (h) begin(h);
        else setState("plain");
      })
      .catch(() => live && setState("plain"));
    return () => {
      live = false;
      stop();
      house.current?.free();
      house.current = null;
    };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => house.current?.colours());
    return () => cancelAnimationFrame(id);
  }, [light]);

  return (
    <section ref={track} data-hero data-pin={state === "plain" ? undefined : ""} data-ambient="0" aria-labelledby="case-title" data-state={state} className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <SharedCover slug="bhoomi-builders">
          <div className={styles.picture}>
            <canvas ref={canvas} className={styles.canvas} role="img" aria-label="A two-storey house, drawn in lines, then built, then shown as the opening of the Bhoomi Builders homepage" />
            <Image src="/images/work/bhoomi/house.webp" alt="" width={2000} height={1044} sizes="100vw" className={styles.plain} />
          </div>
        </SharedCover>
        <div data-grid className={`container-x ${styles.grid}`} aria-hidden>
          {Array.from({ length: 12 }, (_, i) => <span key={i} />)}
        </div>
        <div data-site className={styles.site} aria-hidden>
          <Image src="/images/work/bhoomi/site-over.webp" alt="" fill sizes="1440px" className={styles.over} loading="eager" />
          <Image src="/images/work/bhoomi/site-over-m.webp" alt="" fill sizes="390px" className={styles.overTall} loading="eager" />
        </div>
        <Image data-phone src="/images/work/bhoomi/phone-services.webp" alt="" width={585} height={1266} sizes="240px" className={styles.phone} />

        <div data-intro className={styles.intro}>
          {children}
        </div>
        <ol className={styles.steps}>
          {STEPS.map((s) => (
            <li key={s.word} data-step className={styles.step}>
              <div className="container-x">
                <h2 className="t-display">{s.word}</h2>
                <p className="t-lead">{s.line}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
