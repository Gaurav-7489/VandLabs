"use client";

import { useEffect, useRef, useState } from "react";
import type { Service } from "@/lib/content";
import { MorphField, type Shape } from "@/components/visual/MorphField";
import { SplitHeading } from "@/components/motion";
import styles from "./Parts.module.css";

/** What the points draw for each part of a service, in the order the parts are listed. */
const DRAWN: Record<string, [Shape, string][]> = {
  "visual-branding": [["signal", "A pattern found in a noisy signal"], ["mark", "Loose points resolving into the VandLabs mark"], ["frames", "One layout at three sizes"], ["blueprint", "A plan on construction lines"]],
  "web-design-development": [["blueprint", "A plan on construction lines"], ["frames", "One page assembling at three screen sizes"], ["modules", "Separate parts docking into one system"], ["signal", "A wave moving through a field of points"]],
  "custom-software": [["growth", "A small core growing into a network"], ["modules", "Separate parts docking into one system"], ["frames", "One layout at three screen sizes"], ["agents", "Work passing between connected points"]],
  "ai-automation": [["signal", "A pattern found in a noisy signal"], ["agents", "Requests passing through a network and leaving in order"], ["modules", "Separate parts docking into one system"], ["growth", "Points connecting into one network"]],
  "data-intelligence": [["agents", "Records passing through a network and leaving in order"], ["signal", "A pattern found in a noisy signal"], ["order", "Scattered records settling into a readable series"], ["blueprint", "A plan on construction lines"]],
};

/** What the service covers. One drawing stands behind the words and rebuilds itself for the part being read. */
export function Parts({ s }: { s: Service }) {
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((all) => {
      for (const e of all) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.part));
    }, { rootMargin: "-52% 0px -47% 0px" });
    Array.from(list.current!.children).forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  const [shape, label] = DRAWN[s.slug][at];
  return (
    <section id="capabilities" aria-labelledby="caps" className={styles.parts}>
      <div className="container-x">
        <SplitHeading as="h2" id="caps" className="t-h2" text="What it covers" />
      </div>
      <div className={`container-x ${styles.body}`}>
        <div className={styles.drawing}>
          <MorphField shape={shape} label={label} className={styles.field} />
        </div>
        <div ref={list} className={styles.list}>
          {s.capabilities.map((c, i) => (
            <article key={c.id} id={c.id} data-part={i} data-current={i === at ? "" : undefined} className={styles.part}>
              <h3 className="t-display">{c.title}</h3>
              <p className="t-lead">{c.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
