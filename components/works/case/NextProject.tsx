"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { getWork } from "@/lib/content";
import { clamp, mix, playScene } from "@/lib/scene";
import styles from "./NextProject.module.css";

/** The way on: the next client's name fills the page, and opens like a door as it is scrolled into. */
export function NextProject({ slug, line, children }: { slug: string; line: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const w = getWork(slug)!;

  useEffect(() => {
    const el = root.current;
    const door = el?.querySelector<HTMLElement>("[data-door]");
    if (!el || !door || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let h = 1, p = 0;
    return playScene({
      track: el,
      view: el,
      measure: () => { h = window.innerHeight; },
      draw: (_, dt) => {
        const target = clamp((h - el.getBoundingClientRect().top) / (h * 0.92));
        p = dt ? p + (target - p) * (1 - Math.exp(-dt * 6)) : target;
        const e = p * p * (3 - 2 * p);
        door.style.clipPath = `inset(${mix(34, 0, e).toFixed(2)}% ${mix(30, 0, e).toFixed(2)}% ${mix(34, 0, e).toFixed(2)}% ${mix(30, 0, e).toFixed(2)}% round ${mix(8, 0, e).toFixed(1)}px)`;
        door.style.setProperty("--push", mix(1.25, 1, e).toFixed(4));
      },
    });
  }, []);

  return (
    <section ref={root} aria-labelledby="next-title" data-ambient="0.2" className={styles.next}>
      <Link href={`/works/${slug}`} className={styles.link}>
        <span data-door className={styles.door}>
          <span className={styles.scene}>{children}</span>
          <span className={`container-x ${styles.words}`}>
            <span className="t-lead">Next project</span>{" "}
            <h2 id="next-title" className="t-hero">{w.title}</h2>{" "}
            <span className="t-lead">{line} <span className="arrow" aria-hidden>↗</span></span>
          </span>
        </span>
      </Link>
    </section>
  );
}
