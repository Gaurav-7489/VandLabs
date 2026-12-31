"use client";

import { useEffect, useRef } from "react";
import type { Service } from "@/lib/content";
import { fade, playScene, span } from "@/lib/scene";
import styles from "./Folder.module.css";

const SCREENS = 2.8;

/** The way through a project, and what it leaves in your hands: each stage puts sheets into one red folder. */
export function Folder({ s, stages }: { s: Pick<Service, "short" | "approach" | "deliverables">; stages: string[] }) {
  const track = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current, v = view.current;
    if (!el || !v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = (q: string) => Array.from(v.querySelectorAll<HTMLElement>(q));
    const steps = all("[data-step]"), sheets = all("[data-sheet]"), [folder] = all("[data-folder]"), [front] = all("[data-front]");
    let h = 1;
    return playScene({
      track: el,
      view: v,
      measure: (_, height) => { h = height; },
      draw: (at) => {
        const u = at * SCREENS;
        steps.forEach((n, i) => {
          // one stage is gone before the next one comes, and it leaves without reaching the line above it
          const come = i ? span(u, i * 0.7 - 0.06, i * 0.7 + 0.12) : 1, go = i < 3 ? span(u, (i + 1) * 0.7 - 0.22, (i + 1) * 0.7 - 0.07) : 0;
          fade(n, come * (1 - go));
          n.style.transform = `translateY(${((1 - come) * 32 - go * 8).toFixed(1)}px)`;
        });
        sheets.forEach((n, i) => {
          const t = span(u, 0.08 + i * 0.5, 0.52 + i * 0.5);
          n.style.transform = `translate(${((1 - t) * (i % 2 ? 9 : -7)).toFixed(2)}%, ${(-(1 - t) * h * 1.02).toFixed(1)}px) rotate(${((1 - t) * (i % 2 ? 13 : -11)).toFixed(2)}deg)`;
          n.style.opacity = t > 0.001 ? "1" : "0";
        });
        // each sheet that lands is felt by the folder
        const bump = sheets.reduce((sum, _, i) => sum + Math.max(0, 1 - Math.abs(u - (0.55 + i * 0.5)) * 9), 0);
        folder.style.transform = `translateY(${(bump * 7).toFixed(1)}px) rotateX(${(8 - span(u, 0, 2.7) * 8).toFixed(2)}deg)`;
        front.style.transform = `perspective(1600px) rotateX(${(-26 + span(u, 2.45, 2.75) * 24 - bump * 3).toFixed(2)}deg)`;
      },
      top: 0.4,
    });
  }, []);

  return (
    <section ref={track} id="way" data-pin="quiet" data-calm aria-labelledby="way-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={view} className={styles.stage}>
        <div className={styles.words}>
          <h2 id="way-title" className="t-lead">How it runs, and what you get</h2>
          <ol className={styles.steps}>
            {stages.map((title, i) => (
              <li key={title} data-step>
                <h3 className="t-display">{title}</h3>
                <p className="t-lead">{s.approach[i]}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.scene}>
          <div data-folder className={styles.folder}>
            <i className={styles.back} aria-hidden />
            <ul>
              {s.deliverables.map((d, i) => (
                <li key={d} data-sheet className={styles.sheet} style={{ ["--n" as string]: i }}>{d}</li>
              ))}
            </ul>
            <div data-front className={styles.front} aria-hidden><span>{s.short}</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
