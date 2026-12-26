"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { clamp, fade, glideTo, mix, playScene, span } from "@/lib/scene";
import styles from "./Floors.module.css";

/* The site as a building: the homepage at the top, the front door at the bottom. */
const FLOORS = [
  { src: "home", name: "The opening", line: "One house and one sentence. Nothing else asks for attention." },
  { src: "who", name: "Who they are", line: "A single paragraph, set large, that says what the company does." },
  { src: "work", name: "Projects", line: "Two columns of rooms and houses. Samples are marked as samples, until their own work replaces them." },
  { src: "services", name: "Services", line: "From first drawing to finished building. One service opens at a time." },
  { src: "project", name: "A project", line: "Every project gets a page of its own, with its views and its details." },
  { src: "contact", name: "Contact", line: "A short form, a phone number and WhatsApp." },
];
const SCREENS = 3.4;
const each = SCREENS / FLOORS.length;

/** An exploded drawing of the website. Floor by floor, a page is pulled out of the building and turned to face you. */
export function Floors() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const el = track.current, view = stage.current;
    if (!el || !view) return;
    const floors = Array.from(view.querySelectorAll<HTMLElement>("[data-floor]"));
    const head = view.querySelector<HTMLElement>("[data-head]")!;
    const words = Array.from(view.querySelectorAll<HTMLElement>("[data-word]"));
    let w = 1, h = 1, size = 1, big = 1, from = { x: 0, y: 0 }, to = { x: 0, y: 0 }, open = 0;
    let spin = { x: 0, y: 0 };
    const near = { x: 0, y: 0 };
    const look = (e: PointerEvent) => { spin = { x: e.clientX / w - 0.5, y: e.clientY / h - 0.5 }; };
    if (window.matchMedia("(hover: hover)").matches) view.addEventListener("pointermove", look, { passive: true });
    let shown = -1;
    const stop = playScene({
      track: el,
      view,
      measure: (width, height) => {
        w = width;
        h = height;
        const wide = w > h;
        // on an upright screen the building stands below the words; it is 1.22 times as high as a page is wide
        const below = words[0].parentElement!.offsetTop + Math.max(...words.map((n) => n.offsetHeight));
        const top = head.offsetTop + head.offsetHeight; // on a wide one, below the heading; there it is 1.44 times as high
        size = wide ? Math.min(w * 0.27, h * 0.5, (h - top - 22) / 1.44) : Math.min(w * 0.62, h * 0.32, (h - below - 26) / 1.22);
        big = (wide ? Math.min(w * 0.5, h * 0.94) : Math.min(w - 40, h * 0.6)) / size;
        from = wide ? { x: w * 0.235, y: Math.max(h * 0.63, top + 10 + size * 0.72) } : { x: w * 0.5, y: Math.min(h - size * 0.61 - 10, Math.max(h * 0.76, below + 16 + size * 0.61)) };
        to = wide ? { x: w - Math.max(w * 0.045, (w - 1600) / 2 + 80) - (size * big) / 2, y: h * 0.44 } : { x: w * 0.5, y: 84 + (size * big * 0.625) / 2 };
        floors.forEach((f) => { f.style.width = `${size}px`; });
      },
      draw: (at, dt) => {
        const u = at * SCREENS;
        const enter = clamp(1 - el.getBoundingClientRect().top / h);
        open = dt ? open + (enter - open) * (1 - Math.exp(-dt * 5)) : enter;
        near.x += (spin.x - near.x) * Math.min(1, dt * 4);
        near.y += (spin.y - near.y) * Math.min(1, dt * 4);
        const i = Math.min(FLOORS.length - 1, Math.floor(u / each));
        if (i !== shown) { shown = i; setOn(i); }
        const wide = w > h;
        const gap = size * mix(0.02, wide ? 0.2 : 0.15, span(open, 0.35, 1));
        floors.forEach((f, n) => {
          const a = n * each, first = n === 0, last = n === FLOORS.length - 1;
          const out = (first ? span(open, 0.55, 1) : span(u, a - 0.14, a + 0.14)) * (last ? 1 : 1 - span(u, a + each - 0.14, a + each + 0.14));
          // in the building: seen from above, one over the other
          const lift = (2.5 - n) * gap;
          // it comes 420px closer, so its place is set back by as much as the view would enlarge it
          const back = 1 - (out * 420) / 2400;
          const x = w * 0.4 + (mix(from.x, to.x, out) - w * 0.4) * back;
          const y = h * 0.4 + (mix(from.y, to.y, out) - Math.sin(out * Math.PI) * h * 0.06 - h * 0.4) * back;
          f.style.transform =
            `translate3d(${(x - size / 2).toFixed(1)}px,${(y - size * 0.3125).toFixed(1)}px,${(out * 420).toFixed(1)}px) scale(${(mix(1, big, out) * back).toFixed(4)})` +
            ` rotateX(${(mix(60, 0, out) - near.y * 5).toFixed(2)}deg) rotateZ(${(mix(-42, 0, out) + near.x * 7 * (1 - out)).toFixed(2)}deg) rotateY(${(near.x * 5 * out).toFixed(2)}deg) translateZ(${(lift * (1 - out)).toFixed(1)}px)`;
          f.style.setProperty("--out", out.toFixed(3));
        });
        words.forEach((n, k) => {
          const a = k * each;
          const come = k === 0 ? span(open, 0.7, 1) : span(u, a + 0.04, a + 0.18);
          const go = k === FLOORS.length - 1 ? 0 : span(u, a + each - 0.12, a + each + 0.02);
          fade(n, come * (1 - go));
          n.style.transform = `translateY(${((1 - come) * 22 - go * 16).toFixed(1)}px)`;
        });
      },
      top: 0.3,
      rate: 7,
    });
    return () => {
      stop();
      view.removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <section ref={track} id="floors" data-pin="quiet" data-ambient="0.15" data-scene="structure" aria-labelledby="floors-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.space}>
          {FLOORS.map((f, i) => (
            <div key={f.src} data-floor data-on={on === i || undefined} className={styles.floor}>
              <Image src={`/images/work/bhoomi/floor-${f.src}.webp`} alt={`Bhoomi Builders website: ${f.name}`} width={1440} height={900} sizes="(min-width: 900px) 50vw, 92vw" loading="lazy" draggable={false} />
            </div>
          ))}
        </div>
        <div data-head className={`container-x ${styles.head}`}>
          <h2 id="floors-title" className="t-h2">Their site, floor by floor</h2>
          <ol className={styles.list}>
            {FLOORS.map((f, i) => (
              <li key={f.src}>
                <button type="button" aria-current={on === i ? "step" : undefined} onClick={() => track.current && glideTo(track.current, (i * each + each * 0.5) / SCREENS)}>
                  {f.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.words}>
          {FLOORS.map((f) => (
            <div key={f.src} data-word className={styles.word}>
              <h3 className="t-card">{f.name}</h3>
              <p className="mt-1 text-[17px] leading-[1.42] text-mute">{f.line}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
