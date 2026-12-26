"use client";

import { useEffect, useState } from "react";
import { SplitHeading } from "@/components/motion";
import styles from "./Measured.module.css";

type Found = { first?: number; whole?: number; moved?: number };
const sec = (ms: number) => (ms / 1000).toFixed(ms < 9950 ? 1 : 0);

/** No promise about speed, but what this visit really took. Whatever the browser doesn't tell is left out. */
export function Measured() {
  const [f, setF] = useState<Found>({});
  useEffect(() => {
    if (!("PerformanceObserver" in window)) return;
    const can = PerformanceObserver.supportedEntryTypes ?? [];
    const all: PerformanceObserver[] = [];
    const watch = (type: string, read: (e: PerformanceEntry[]) => void) => {
      if (!can.includes(type)) return;
      const o = new PerformanceObserver((l) => read(l.getEntries()));
      o.observe({ type, buffered: true });
      all.push(o);
    };
    let moved = 0;
    watch("paint", (es) => es.forEach((e) => { if (e.name === "first-contentful-paint") setF((v) => ({ ...v, first: e.startTime })); }));
    watch("largest-contentful-paint", (es) => setF((v) => ({ ...v, whole: es.at(-1)!.startTime })));
    watch("layout-shift", (es) => {
      for (const e of es as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput && e.startTime < 5000) moved += e.value;
      setF((v) => ({ ...v, moved }));
    });
    // a page on which nothing moved reports nothing
    const none = window.setTimeout(() => can.includes("layout-shift") && setF((v) => ({ ...v, moved: v.moved ?? 0 })));
    return () => {
      window.clearTimeout(none);
      all.forEach((o) => o.disconnect());
    };
  }, []);

  const facts: [string, string, string][] = [];
  if (f.first) facts.push([sec(f.first), "seconds", "until the first words were on your screen"]);
  if (f.whole) facts.push([sec(f.whole), "seconds", "until the largest part of it was there"]);
  if (f.moved !== undefined) facts.push([f.moved < 0.005 ? "0" : f.moved.toFixed(2), f.moved < 0.005 ? "jumps" : "shift", f.moved < 0.005 ? "nothing moved out of place while it loaded" : "is how much moved while it loaded; up to 0.1 counts as good"]);
  if (!facts.length) return null;
  return (
    <section aria-labelledby="measured-title" className={styles.measured}>
      <div className="container-x">
        <SplitHeading as="h2" id="measured-title" className="t-section max-w-[16ch]" text="We don’t promise fast. We measure it." />
        <p className="t-lead mt-6 max-w-[44ch] text-mute" data-reveal>These are not our best numbers. They were taken just now, on your device, on the page where your visit began.</p>
        <dl className={styles.facts}>
          {facts.map(([n, unit, what]) => (
            <div key={what}>
              <dd>{n}<span>{unit}</span></dd>
              <dt className="t-lead">{what}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
