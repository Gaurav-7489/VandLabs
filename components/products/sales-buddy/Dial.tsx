"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Room } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";
import { clamp, glideTo, playScene } from "@/lib/scene";
import { Guarded } from "@/components/three/Guarded";
import { useSceneGate } from "@/components/three/gate";
import type { Mood } from "@/components/three/AriaScene";
import { Shot } from "@/components/products/Shot";
import { RoomButton, Walk } from "@/components/products/Walk";
import { SplitHeading } from "@/components/motion";
import { AriaFace } from "./AriaFace";
import styles from "./Dial.module.css";

const AriaScene = dynamic(() => import("@/components/three/AriaScene"), { ssr: false });
const N = 6;
const STEP = 360 / N;
/** the same place on the dial, by the shorter way round */
const nearest = (deg: number, from: number) => deg + Math.round((from - deg) / 360) * 360;

/** Until when a screen somebody chose stays, while the page glides to its place. */
const holdUntil = () => performance.now() + 1700;

/** The cord from the dial to the screen: a line that winds around itself. */
const CORD = Array.from({ length: 200 }, (_, i) => {
  const t = i / 199, w = t * Math.PI * 2 * 8, r = 7 * Math.min(1, t * 9, (1 - t) * 9);
  return `${i ? "L" : "M"}${(4 + t * 92 + Math.sin(w) * r * 0.8).toFixed(1)} ${(14 - Math.cos(w) * r + r).toFixed(1)}`;
}).join("");

/**
 * The six screens of Sales Buddy on the dial of an old telephone, with Aria in the middle of it. The page
 * turns it hole by hole; it can also be turned by hand, or by name. Whatever hole stops at the yellow
 * stop is the screen that is shown.
 */
export function Dial({ rooms }: { rooms: (Room & { spot: [number, number, number] })[] }) {
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const cord = useRef<SVGSVGElement>(null);
  const [at, setAt] = useState(0);
  const now = useRef({ i: 0, a: 0, v: 0, hold: -1, until: 0, hand: null as null | { from: number; a: number; id: number; moved: boolean } });
  const mood = useRef<Mood>({ talk: 0, listen: 0, glad: 0, ring: 0, x: 0.5, y: 0 });
  const [here, setHere] = useState(false);
  const [gate, scene] = useSceneGate<HTMLDivElement>("80px", "700px");
  const still = useReducedMotion();
  const flat = scene.fallback || scene.reduced;
  const ready = useCallback(() => setHere(true), []);

  useEffect(() => {
    let up = false, glad = 0;
    return playScene({
      track: track.current!,
      view: view.current!,
      measure: () => { up = window.matchMedia("(max-width: 899px) and (max-aspect-ratio: 23/20)").matches; },
      rate: 9,
      top: 1,
      draw: (p, dt) => {
        const s = now.current, x = clamp(p * N, 0, N - 0.001), i = Math.floor(x);
        if (s.hold === i || performance.now() > s.until) s.hold = -1;
        const to = s.hold < 0 ? i : s.hold;
        if (to !== s.i && !s.hand?.moved) {
          setAt((s.i = to));
          glad = 1;
        }
        // before it goes on to the next hole the dial already gives a little
        const give = s.hold < 0 ? (x - i - 0.5) * 0.2 : 0;
        const goal = s.hand?.moved ? s.hand.a : nearest(-(s.i + give) * STEP, s.a);
        if (dt) {
          s.v += ((goal - s.a) * 95 - s.v * 13) * dt;
          s.a += s.v * dt;
        } else s.a = goal;
        glad = Math.max(0, glad - dt * 0.9);
        dial.current!.style.setProperty("--turn", `${s.a.toFixed(2)}deg`);
        cord.current!.style.transform = `scaleY(${1 + clamp(Math.abs(s.v) / 500, 0, 0.8)}) skewX(${clamp(s.v / 22, -12, 12)}deg)`;
        // she looks at the screen, and is carried along a little
        mood.current.x = up ? clamp(s.v / 260, -0.6, 0.6) : 0.62 + clamp(s.v / 400, -0.5, 0.3);
        mood.current.y = up ? 0.75 : clamp(-s.v / 400, -0.5, 0.5);
        mood.current.glad = glad * 0.55;
      },
    });
  }, []);

  const go = (i: number, calm = false) => {
    const s = now.current;
    s.hold = i;
    s.until = holdUntil();
    setAt((s.i = i));
    if (still) dial.current!.style.setProperty("--turn", `${-i * STEP}deg`);
    else if (calm) {
      const r = track.current!.getBoundingClientRect(), y = r.top + window.scrollY + ((i + 0.5) / N) * (r.height - window.innerHeight);
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: "instant" });
    } else glideTo(track.current!, (i + 0.5) / N);
  };

  // by hand
  const angle = (e: PointerEvent) => {
    const r = dial.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const down = (e: PointerEvent) => {
    if (still || e.button) return;
    now.current.hand = { from: angle(e), a: now.current.a, id: e.pointerId, moved: false };
  };
  const move = (e: PointerEvent) => {
    const h = now.current.hand;
    if (!h || h.id !== e.pointerId) return;
    const by = ((angle(e) - h.from + 540) % 360) - 180;
    if (!h.moved && Math.abs(by) < 4) return;
    if (!h.moved) dial.current!.setPointerCapture(e.pointerId);
    h.moved = true;
    h.from = angle(e);
    h.a += by;
  };
  const up = (e: PointerEvent) => {
    const s = now.current, h = s.hand;
    if (!h || h.id !== e.pointerId) return;
    s.hand = null;
    if (h.moved) go((((Math.round(-h.a / STEP) % N) + N) % N));
  };

  return (
    <section id="dial" aria-labelledby="dial-title" className={styles.section}>
      <span data-pin className={styles.pin} />
      <div ref={track} className={styles.track}>
        <div ref={view} className={styles.view}>
          <SplitHeading as="h2" id="dial-title" className={`t-section ${styles.title}`} text="The rest is one turn away." />

          <div ref={dial} className={styles.dial} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className={styles.plate} aria-hidden />
            {rooms.map((r, i) => (
              <button key={r.id} type="button" className={styles.hole} data-on={i === at || undefined} aria-label={r.name} aria-pressed={i === at} onClick={() => go(i)} style={{ ["--a" as string]: `${i * STEP}deg`, ["--x" as string]: r.spot[0], ["--y" as string]: r.spot[1], ["--z" as string]: r.spot[2] }}>
                <Shot piece={[r.picture[0], r.picture[1], r.picture[2], ""]} single sizes="640px" />
              </button>
            ))}
            <div className={styles.hub} aria-hidden />
            <div ref={gate} className={styles.aria} data-here={here || flat || undefined}>
              {flat ? <AriaFace className={styles.flat} /> : scene.mount ? <Guarded instead={<AriaFace className={styles.flat} />} onFail={ready}><AriaScene mood={mood} active={scene.active} low={scene.low} ready={ready} className={styles.canvas} /></Guarded> : null}
            </div>
            <div className={styles.stop} aria-hidden />
            <svg ref={cord} className={styles.cord} viewBox="0 0 100 42" preserveAspectRatio="none" aria-hidden><path d={CORD} /></svg>
          </div>

          <Walk rooms={rooms} single onRoom={(i) => go(i, true)}>
            <div className={styles.panel}>
              <div className={styles.names} aria-hidden>
                {rooms.map((r, i) => <button key={r.id} type="button" tabIndex={-1} data-on={i === at || undefined} onClick={() => go(i)}>{r.name}</button>)}
              </div>
              <div className={styles.shots}>
                {rooms.map((r, i) => (
                  <div key={r.id} data-on={i === at || undefined} inert={i !== at}>
                    <RoomButton index={i} label={`Open the screen: ${r.name}`} className={styles.shot}>
                      <span data-room={r.id}><Shot piece={r.picture} single sizes="(min-width: 900px) 52vw, 92vw" /></span>
                    </RoomButton>
                  </div>
                ))}
              </div>
              <div className={styles.text} aria-live="polite">
                <div key={at}>
                  <h3>{rooms[at].name}</h3>
                  <p>{rooms[at].line}</p>
                </div>
              </div>
            </div>
          </Walk>
        </div>
      </div>
    </section>
  );
}
