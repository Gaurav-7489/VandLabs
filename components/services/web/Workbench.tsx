"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SplitHeading } from "@/components/motion";
import { MiniSite, OldSite, WORDS, type Words } from "./MiniSite";
import styles from "./Workbench.module.css";

const MIN = 340, MAX = 1240;
const named = (w: number) => (w < 480 ? "On a phone" : w < 780 ? "On a tablet" : "On a laptop");
const FIELDS: { k: keyof Words; label: string; max: number }[] = [
  { k: "title", label: "Headline", max: 60 },
  { k: "line", label: "The line below it", max: 90 },
  { k: "price", label: "A flat tire, in dollars", max: 5 },
];

/** The small site again, to pull, to rewrite, and to compare with what it used to be. */
export function Workbench() {
  const [words, setWords] = useState(WORDS);
  const [old, setOld] = useState(false);
  const [size, setSize] = useState(MAX);
  const [touched, setTouched] = useState(false);
  const desk = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const pulled = useRef(false);

  // the first time it is seen, the page is pulled in by itself, to show that it can be; unless somebody was quicker
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (pulled.current) return;
      const from = performance.now() + 500;
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - from) / 2600));
        const go = t < 0.62 ? 1 - Math.pow(1 - t / 0.62, 3) : 1 - 0.38 * (1 - Math.pow(1 - (t - 0.62) / 0.38, 3));
        setSize(Math.round(MAX - (MAX - 372) * go));
        if (t < 1) run.current = requestAnimationFrame(step);
      };
      run.current = requestAnimationFrame(step);
    }, { threshold: 0.45 });
    io.observe(desk.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(run.current);
    };
  }, []);

  // On a wide desk one step of the edge is one step of the page. On a narrow one the whole page is shown, reduced.
  useLayoutEffect(() => {
    const el = desk.current!;
    const set = () => {
      const { clientWidth: w, clientHeight: h } = el, small = w < 600;
      const tall = size < 480 ? 640 : size < 780 ? size : size * 0.62;
      const fit = small ? Math.min(w / size, h / tall) : w / MAX;
      el.style.setProperty("--fit", String(fit));
      el.style.setProperty("--tall", `${small ? tall : h / fit}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);

  const pull = (w: number) => {
    pulled.current = true;
    cancelAnimationFrame(run.current);
    setSize(Math.round(Math.min(MAX, Math.max(MIN, w))));
  };
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = desk.current!.getBoundingClientRect();
    pull(((e.clientX - r.left) / r.width) * MAX);
  };

  return (
    <section id="try" data-calm aria-labelledby="try-title" className={styles.bench}>
      <div className="container-x">
        <SplitHeading as="h2" id="try-title" className="t-display max-w-[12ch]" text="Now it is yours." accent="Pull its edge." />
      </div>
      <div className={`container-x ${styles.wrap}`}>
        <div ref={desk} className={styles.desk} style={{ ["--size" as string]: size, ["--max" as string]: MAX }}>
          <div className={styles.frame}>
            <div className={styles.page} role="img" aria-label={old ? "The old website of a made-up workshop: crowded, and made for one screen size only." : `The website of a made-up workshop, ${size} pixels wide. Its headline says: ${words.title}`}>
              {old ? <OldSite /> : <MiniSite words={words} />}
            </div>
            <span className={styles.edge} onPointerDown={drag} onPointerMove={drag} aria-hidden><i /></span>
          </div>
          <p className={styles.where} aria-hidden>{old && size < 900 ? "Cut off" : named(size)}</p>
        </div>
        <div className={styles.tools}>
          <div className={styles.tool}>
            <label htmlFor="bench-size" className={styles.label}>Width</label>
            <input id="bench-size" type="range" min={MIN} max={MAX} step={10} value={size} aria-valuetext={`${size} pixels, ${named(size).toLowerCase()}`} onChange={(e) => pull(Number(e.target.value))} />
            <p>{old ? "It was built for one screen. On all the others, half of it is missing." : `${named(size)}. The same page, laid out again for the space it has.`}</p>
          </div>
          <fieldset className={styles.tool} disabled={old}>
            <legend className={styles.label}>Words</legend>
            {FIELDS.map((f) => (
              <label key={f.k}>
                <span>{f.label}</span>
                <input type="text" value={words[f.k]} maxLength={f.max} inputMode={f.k === "price" ? "decimal" : undefined} onChange={(e) => { setWords((w) => ({ ...w, [f.k]: e.target.value })); setTouched(true); }} />
              </label>
            ))}
            <p aria-live="polite">{old ? "To change this, please write to your developer." : touched ? "Changed. That is all there is to it." : "Type in any of them. The page changes with you."}</p>
          </fieldset>
          <fieldset className={styles.tool}>
            <legend className={styles.label}>Before and after</legend>
            <div className={styles.choice}>
              {[["As it was", true], ["As it is", false]].map(([t, v]) => (
                <label key={String(t)}><input type="radio" name="bench-age" checked={old === v} onChange={() => setOld(v as boolean)} /><span>{t}</span></label>
              ))}
            </div>
            <p>{old ? "Can you tell in three seconds what a new tire costs?" : "The same workshop with the same facts. You know in three seconds what it does."}</p>
          </fieldset>
        </div>
        <p className="demo-label mt-10">Illustrative. Corner Bikes is made up.</p>
      </div>
    </section>
  );
}
