"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { Place } from "@/lib/content";
import { useAfterWelcome, useScrollProgress } from "@/lib/hooks";
import { glideTo } from "@/lib/scene";
import { Guarded } from "@/components/three/Guarded";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { Front } from "@/components/home/front/Front";
import type { Made } from "@/components/home/front/made";
import { APPROACH, SCREENS, START, type Part } from "@/components/home/front/story";
import { LiquidIntro } from "@/components/home/LiquidIntro";
import styles from "./GlobeFlight.module.css";

// The whole section, in screens of scrolling (a phone takes a shorter way, see .track): first the opening, then the
// city and the flight, and last the dots of the Earth that gather into the mark while the headline (Hero, which
// lies over that part) rises. Every scene is held long enough to be read, and Guide offers a way past all of them.
// The last two screens are --gather in Hero.module.css.
const FLIGHT = 2.4;
const ALL = SCREENS + FLIGHT + 2;
const INTRO_END = SCREENS / ALL;
const FLIGHT_END = (SCREENS + FLIGHT) / ALL;
const GATHERED = (SCREENS + FLIGHT + 1.45) / ALL;

/** A read-only view of a 0–1 progress ref, remapped to the part between from and to. */
function slice(source: RefObject<number>, from: number, to: number): RefObject<number> {
  return {
    get current() {
      return Math.min(1, Math.max(0, ((source.current ?? 0) - from) / (to - from)));
    },
  } as RefObject<number>;
}

// smoothstep, kept here so this section never pulls three.js into the page bundle
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Where the places are in the still picture of the globe, in hundredths of it (scripts/globe/still.mjs tells). */
const STILL: Record<string, [number, number]> = { Newark: [25.6, 30.0], Dubai: [79.6, 48.4] };

/** The flight as two still pictures: while nothing moves (reduced motion), and where 3D can't be drawn. */
function FlightBackdrop({ places = [] }: { places?: Place[] }) {
  return (
    <div className={`absolute inset-0 ${styles.screen}`} aria-hidden>
      <div className="map-poster absolute inset-0 bg-[url(/map/newark-poster.webp)] bg-cover bg-center" style={{ opacity: "var(--flight-sky, 0)" }} />
      <div className="absolute inset-0" style={{ opacity: "var(--flight-earth, 1)", transform: "translate3d(0,var(--flight-y,0%),0) scale(var(--flight-scale,1))" }}>
        <div className={styles.still}>
          {places.filter((p) => STILL[p.name]).map((p) => {
            const [x, y] = STILL[p.name];
            return (
              <div key={p.name} className="globe-tag" style={{ left: `${x}%`, top: `${y}%` }}>
                <p>{p.name}</p>
                <p>{p.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const GlobeScene = dynamic(() => import("@/components/three/GlobeScene"), { ssr: false, loading: () => <FlightBackdrop /> });

/**
 * The opening and the globe flight: one tall section with a pinned full screen. The wordmark rises out of a blue
 * liquid (LiquidIntro); on it stands "Studio", and through its o lies "Intelligence" (front/Front.tsx), whose
 * records fall into the streets of Newark, from real map data. Scrolling on climbs away from the city to the Earth
 * with routes from the studio to each client. A hand can turn it; at last the dots its land is made of leave the
 * ground and gather into the mark, over which Hero lays the headline. The city's caption is written straight to the DOM, and only while the
 * section is on screen, so the rest of the page pays nothing for it.
 */
export function GlobeFlight({ made, places }: { made: Made[]; places: Place[] }) {
  const [trackRef, scroll] = useScrollProgress<HTMLDivElement>("pinned");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("450px");
  const settled = useAfterWelcome();
  // with reduced motion there is no opening: the flight starts at the top
  const opening = !gate.reduced;
  const introProgress = useMemo(() => slice(scroll, 0, INTRO_END), [scroll]);
  const progress = useMemo(() => (opening ? slice(scroll, INTRO_END, FLIGHT_END) : scroll), [scroll, opening]);
  const end = useMemo(() => slice(scroll, FLIGHT_END, GATHERED), [scroll]);
  const pointer = usePointer();
  const captions = useRef<HTMLDivElement>(null);
  // what the opening says about the city below it: it draws itself once the records have reached it, and sleeps
  // while it is covered, after a first frame (which is also what the first-visit welcome waits for)
  const near = useRef(-1), wake = useRef(false), open = useRef(false);
  const [awake, setAwake] = useState(true);
  const past = useMemo(() => slice(scroll, INTRO_END, INTRO_END + 0.012), [scroll]);
  const goTo = (share: number) => { if (trackRef.current) glideTo(trackRef.current, share); };

  useEffect(() => {
    if (gate.reduced) {
      const backdrop = gateRef.current;
      if (backdrop) {
        backdrop.style.setProperty("--flight-sky", "0");
        backdrop.style.setProperty("--flight-earth", "1");
        backdrop.style.setProperty("--flight-y", "0%");
        backdrop.style.setProperty("--flight-scale", "1");
      }
      captions.current?.setAttribute("data-caption", "none");
      return;
    }
    if (!gate.active) return;
    let raf = 0;
    let last = -1;
    let was = false;
    const loop = () => {
      const raw = scroll.current ?? 0, clear = !opening || open.current;
      setAwake(!opening || wake.current || document.documentElement.dataset.globeReady !== "true");
      if (raw === last && clear === was) { raf = requestAnimationFrame(loop); return; }
      last = raw;
      was = clear;
      const p = progress.current ?? 0;
      if (!opening) near.current = 1;
      // the caption belongs to the city; the Earth has the screen to itself, with its places labelled
      captions.current?.setAttribute("data-caption", clear && p < 0.34 ? "sky" : "none");
      const backdrop = gateRef.current;
      const rise = smooth(0.36, 0.68, p);
      if (backdrop) {
        backdrop.style.setProperty("--flight-sky", String(1 - smooth(0.3, 0.52, p)));
        backdrop.style.setProperty("--flight-earth", String(rise * (1 - smooth(0.05, 0.4, end.current ?? 0))));
        backdrop.style.setProperty("--flight-y", `${(1 - rise) * 95}%`);
        backdrop.style.setProperty("--flight-scale", String(0.75 + rise * 0.25));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [gate.active, gate.reduced, gateRef, progress, end, scroll, opening]);

  return (
    <section aria-labelledby="flight-title" data-ambient="0" data-intro data-pin className="relative">
      <div
        ref={trackRef}
        className={`${styles.track} relative`}
        style={{ "--screens": ALL } as CSSProperties}
      >
        <div ref={gateRef} className={`sticky top-0 h-[100svh] overflow-hidden ${styles.screen}`}>
          {gate.mount && settled && !gate.reduced ? (
            <Guarded instead={<FlightBackdrop places={places} />}>
              <div className={awake ? undefined : "invisible"}>
                <GlobeScene progress={progress} end={end} near={near} pointer={pointer} places={places} active={gate.active && awake} reduced={gate.reduced} low={gate.low} />
              </div>
            </Guarded>
          ) : <FlightBackdrop places={places} />}

          {opening && (
            <LiquidIntro progress={introProgress} active={gate.active} low={gate.low} webgl={!gate.fallback}>
              <Front made={made} progress={introProgress} past={past} near={near} wake={wake} open={open} active={gate.active} low={gate.low} webgl={!gate.fallback} onYes={() => goTo((START.act + 0.07) * INTRO_END)} onPart={(part: Part) => goTo((START[part] + 0.02) * INTRO_END)} />
            </LiquidIntro>
          )}
          {/* the opening is drawn, so its message is also given as text */}
          <h2 id="flight-title" className="sr-only">From the studio in Newark, Delaware, to Dubai, United Arab Emirates</h2>
          <p className="sr-only">
            VandLabs Studio: brands, websites and digital products. VandLabs Intelligence: AI, data and automation. {APPROACH.map((s) => `${s.name}: ${s.body}`).join(" ")}
          </p>

          {/* the flight dissolves into the black page below, and a soft vignette keeps captions readable */}
          <div className={`fade-down pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[34%]`} aria-hidden />
          <div className={`${styles.shade} pointer-events-none absolute inset-0 z-[1]`} aria-hidden />
          <div className="vignette-eased pointer-events-none absolute inset-0" aria-hidden />

          <div className="container-x pointer-events-none relative z-[4] flex h-full flex-col pb-[5.25rem] pt-28 text-white md:pb-16">
            <div ref={captions} data-caption="none" className={styles.captions}>
              <div className={`${styles.caption} ${styles.sky}`}>
                <p className={`t-eyebrow !text-current/80 ${styles.fade}`}>Our studio</p>
                <p className="t-display mt-5">
                  <span className={styles.line}><span>Based in Newark,</span></span>{" "}
                  <span className={styles.line}><span>Delaware<span className="text-signal">.</span></span></span>
                </p>
                <p className={`mt-5 text-[13px] text-current/70 ${styles.fade} ${styles.credit}`}>
                  Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:opacity-70">OpenStreetMap contributors</a>, Overture Maps
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
