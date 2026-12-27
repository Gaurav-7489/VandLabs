"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { useIsLight, useScrollProgress } from "@/lib/hooks";
import { MARK_BOX, sampleMark } from "@/lib/mark";
import { site } from "@/lib/content";
import styles from "./Hero.module.css";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false, loading: MarkFallback });

/** The mark drawn as dots: shown wherever WebGL is unavailable, and before the still scene has loaded. */
function MarkFallback() {
  const pts = useMemo(() => sampleMark(700, 7, 0.4), []);
  return (
    <svg
      viewBox={`${MARK_BOX.x - 220} ${MARK_BOX.y - 160} ${MARK_BOX.w + 440} ${MARK_BOX.h + 320}`}
      className="absolute inset-0 m-auto h-[78%] w-[78%]"
      aria-hidden
    >
      <circle cx="631" cy="552" r="380" fill="none" stroke="var(--color-accent)" strokeOpacity="0.22" strokeDasharray="2 9" />
      <ellipse cx="631" cy="552" rx="420" ry="150" fill="none" stroke="var(--color-accent)" strokeOpacity="0.28" transform="rotate(-8 631 552)" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={i % 29 === 0 ? 3 : 2.1} fill={i % 37 === 0 ? "var(--color-signal)" : "var(--color-accent)"} fillOpacity={0.75} />
      ))}
    </svg>
  );
}

class HeroSceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <MarkFallback /> : this.props.children; }
}

const rise = (text: string, from: number) => text.split(" ").map((word, i) => (
  <span key={word}>{i > 0 && " "}<span className={styles.word}><span style={{ ["--i" as string]: from + i }}>{word}</span></span></span>
));

/**
 * The end of the flight. The section lies over the last part of the pinned opening (GlobeFlight), where the
 * lights of the Earth gather into the mark; as they arrive the headline rises in front of them, and both
 * leave together. With reduced motion, or without WebGL, the mark stands here as a still picture.
 */
export function Hero() {
  const [trackRef, progress] = useScrollProgress<HTMLElement>("pinned");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const light = useIsLight();
  const stop = useRef<HTMLSpanElement>(null);
  const { reduced, active, fallback } = gate;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (reduced) { track.dataset.at = "2"; return; }
    if (!active) return;
    let raf = 0;
    const loop = () => {
      const p = progress.current ?? 0;
      const at = p > 0.56 ? "2" : p > 0.36 ? "1" : "0";
      if (track.dataset.at !== at) {
        track.dataset.at = at;
        // arrived: nothing to skip any more, so Guide goes back to its small arrow
        track.dataset.pin = at === "2" ? "off" : "";
        window.dispatchEvent(new Event("vl:tone"));
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, progress, trackRef]);

  // reached with the keyboard before it has arrived: go to where it has
  const onFocus = () => {
    if (reduced || (progress.current ?? 0) > 0.56 || !stop.current) return;
    const y = stop.current.getBoundingClientRect().top + window.scrollY;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  };

  return (
    <section ref={trackRef} data-pin="" data-scene="dust" data-ambient={reduced ? "0.9" : "0"} aria-labelledby="hero-title" className={styles.hero} onFocusCapture={onFocus}>
      <span ref={stop} data-stop="hero" className={styles.stop} aria-hidden />
      <div ref={gateRef} className={styles.view}>
        {(reduced || fallback) && (
          <div className={styles.still}>
            {reduced && gate.mount ? (
              <HeroSceneBoundary>
                <HeroScene pointer={pointer} active={active} reduced low={gate.low} light={light} />
              </HeroSceneBoundary>
            ) : <MarkFallback />}
          </div>
        )}
        <div className={`container-x ${styles.words}`}>
          <h1 id="hero-title" className={`t-hero -ml-[0.04em] ${styles.title}`}>
            <span className="block">{rise("Building systems", 0)}</span>{" "}
            <span className="block text-accent">{rise("that think.", 2)}</span>
          </h1>
          <div className={`mt-8 flex flex-col gap-7 lg:mt-[-5.6rem] lg:ml-auto lg:w-[38%] xl:w-[34rem] ${styles.then}`}>
            <p className="t-lead max-w-[34ch]">We design brands, build software and automate business operations with AI.</p>
            <div className="btn-row">
              <Link href="/contact" className="btn btn-primary">Start a project</Link>
              <Link href="/works" className="btn btn-ghost">Explore our work</Link>
            </div>
          </div>
          <div className={`mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 text-[15px] text-mute lg:mt-14 ${styles.then} ${styles.foot}`}>
            <p>Independent digital engineering studio</p>
            <p className="font-medium text-fg">Innovate. Create. Solve<span className="signal">.</span></p>
            <p>{site.location}, working worldwide</p>
          </div>
        </div>
      </div>
    </section>
  );
}
