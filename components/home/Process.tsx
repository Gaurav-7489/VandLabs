"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { methodology } from "@/lib/content";
import { useIsLight } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { MorphField, type Shape } from "@/components/visual/MorphField";
import { SplitHeading } from "@/components/motion";
import styles from "./Process.module.css";

const RunScene = dynamic(() => import("./run/RunScene"), { ssr: false });

/** Without WebGL, or with reduced motion: the same drawing at each stage, found, drawn, built, grown. */
const STAGES: { shape: Shape; label: string }[] = [
  { shape: "signal", label: "A clear pattern found inside a noisy signal" },
  { shape: "blueprint", label: "The same points drawn up as a plan on construction lines" },
  { shape: "modules", label: "The plan built: separate parts docked into one working system" },
  { shape: "growth", label: "The system extending outward into a growing network" },
];

class RunBoundary extends Component<{ children: ReactNode; stand: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.stand : this.props.children; }
}

/**
 * Screen 7. One project, followed from start to finish as a ball run that stays beside the text while the
 * four stages scroll past in ordinary page flow: loose balls are sorted into a pattern, a plan is drawn ahead
 * of the red one, the track is built under it, and then there are many (run/).
 */
export function Process() {
  const [stage, setStage] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  // 0 to 4: one for each stage
  const way = useRef(0);
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("80px", "900px");
  const pointer = usePointer();
  const light = useIsLight();
  const flat = gate.reduced || gate.fallback;

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      // on small screens the drawing covers the upper half, so the line that is being read lies lower
      const line = window.innerHeight * (window.innerWidth < 1024 ? 0.68 : 0.5);
      const boxes = Array.from(el.children, (c) => c.getBoundingClientRect());
      const i = Math.max(0, boxes.findLastIndex((b) => b.top <= line));
      way.current = Math.min(boxes.length, Math.max(0, i + (line - boxes[i].top) / boxes[i].height));
      setStage(Math.min(boxes.length - 1, i));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  const drawing = <MorphField {...STAGES[stage]} className={styles.field} />;

  return (
    <section data-theme="night" data-scene="network" data-ambient="0.25" aria-labelledby="process-title" className="py-24 md:pt-36 lg:pb-0">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id="process-title" className="t-section lg:col-span-7" text="From problem to product." />
          <p className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end" data-reveal>
            Four stages, with you involved in each. Nothing is built before the problem is understood.
          </p>
        </div>

        <div className={styles.body}>
          <div className={styles.visual}>
            {flat ? drawing : (
              <div ref={gateRef} className={styles.run}>
                {gate.mount && (
                  <RunBoundary stand={drawing}>
                    <RunScene progress={way} pointer={pointer} active={gate.active} low={gate.low} light={light} />
                  </RunBoundary>
                )}
              </div>
            )}
          </div>
          <ol ref={list} className={styles.stages}>
            {methodology.map((m, i) => (
              <li key={m.title} data-stage={i} data-current={i === stage ? "" : undefined} className={styles.stage}>
                <h3 className="t-display">{m.title}</h3>
                <p className="t-lead mt-5 max-w-[30ch]">{m.body}</p>
                <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.5] text-mute">{m.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
