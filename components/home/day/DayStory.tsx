"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { dayStory, getService } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";
import { glideTo } from "@/lib/scene";
import { Sentence } from "../Statement";
import { Hours, Slips, Talk } from "./Pieces";
import { Site } from "./Site";
import { playDay, SCREENS, STOPS } from "./take";
import styles from "./DayStory.module.css";

const { moments, night } = dayStory;
const services = night.steps.map((s) => ({ ...s, service: getService(s.slug)! }));
/** A place in the track, for the skip control and the five buttons. */
const at = (u: number) => u / SCREENS;
const mark = (u: number) => ({ top: `calc(${at(u) * 100}% - ${at(u) * 100}svh)` });

/* eslint-disable @next/next/no-img-element -- one fixed file per moment, shared with the welcome's preload */

/**
 * One take, without a cut. The last picture in the sentence opens to the whole screen: a street before dawn.
 * Scrolling is time, and a day goes by in five moments. When the lights are out the camera leaves its place and goes
 * down to the lamp shop on the corner, where one late customer meets the five services: the sign, the website in
 * the window, the order, the question, and in the morning the numbers, back where the day began.
 * The engine is in take.ts. With reduced motion the same story is a plain sequence of pictures and texts.
 */
export function DayStory() {
  const reduced = useReducedMotion();
  return reduced ? <Plain /> : <Take />;
}

function Take() {
  const track = useRef<HTMLElement>(null);
  useEffect(() => playDay(track.current!), []);
  const go = (i: number) => glideTo(track.current!, at(STOPS.steps[i]));

  return (
    <section ref={track} className={styles.track} style={{ ["--screens" as string]: SCREENS } as CSSProperties} data-scene="ribbon" data-ambient="1" data-pin="" aria-labelledby="statement-title">
      <span className={styles.mark} style={mark(STOPS.day)} data-stop="day" aria-hidden />
      <span className={styles.mark} style={mark(STOPS.night)} data-stop="services" aria-hidden />
      <div className={styles.view} data-view>
        <div className={`container-x ${styles.sentence}`} data-sentence><Sentence /></div>
        <div className={styles.stage} data-stage>
          <div className={styles.picture} data-picture>
            {moments.map((m, i) => (
              <img key={m.id} src={`/images/day/${m.id}.webp`} width={1920} height={1080} decoding="async" loading="lazy" alt={i ? "" : "A model of a street: a lamp shop, an office and a warehouse, from before dawn until night."} />
            ))}
          </div>
          <canvas className={styles.film} data-film data-flat aria-hidden />
          <div className={styles.shade} aria-hidden />
          <div className={styles.air} aria-hidden />
          <div className={styles.veil} data-veil aria-hidden />

          <div className={styles.room} data-room aria-hidden />
          <div className={styles.site} data-site onClick={(e) => (e.target as HTMLElement).closest("[data-buy]") && go(2)}><Site /></div>
          <div className={styles.printer} data-printer data-live=""><Slips /></div>
          <svg className={styles.thread} data-thread aria-hidden><path pathLength={1} /></svg>
          <div className={styles.piece} data-piece="talk"><Talk /></div>
          <div className={styles.piece} data-piece="hours"><Hours /></div>

          <h2 className={`t-section container-x ${styles.sky}`} data-sky>{dayStory.title}</h2>
          <h2 id="expertise-title" className={`t-section container-x ${styles.sky}`} data-sky><span>{night.title}</span></h2>

          <div className={`container-x ${styles.copy}`} data-copy>
            <p className={styles.clock} data-clock aria-hidden>{moments[0].at}</p>
            <ol className={styles.words}>
              {moments.map((m) => (
                <li key={m.id} data-word data-next="">
                  <p className="sr-only">{m.at}</p>
                  <h3 className="t-section">{m.title}</h3>
                  <p className="t-lead">{m.body}</p>
                </li>
              ))}
              {services.map(({ at: time, body, service }, i) => (
                <li key={service.slug} data-word data-next="" onFocus={(e) => { if (!("on" in e.currentTarget.dataset)) go(i); }}>
                  <p className="sr-only">{time}</p>
                  <h3 className="t-section">{service.title}</h3>
                  <p className="t-lead">{body}</p>
                  <Link href={`/services/${service.slug}`} className="text-link">{service.short}<span className="arrow" aria-hidden>↗</span></Link>
                </li>
              ))}
            </ol>
            <div className={styles.foot}>
              <div className={styles.rail} data-rail aria-hidden><span /></div>
              <div className={styles.names} data-names>
                {services.map(({ service }, i) => <button key={service.slug} type="button" data-name onClick={() => go(i)}><i aria-hidden /><span>{service.short}</span></button>)}
              </div>
            </div>
            <p className={styles.note}>{dayStory.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The same story, standing still. */
function Plain() {
  const pieces = [
    <img key="sign" src="/images/night/wide/36.webp" width={1600} height={900} loading="lazy" decoding="async" alt="The sign of the shop, Corner Lamps, lit at night." />,
    <div key="site" className={styles.still}><Site /></div>,
    <Slips key="slips" />,
    <Talk key="talk" />,
    <Hours key="hours" />,
  ];
  return (
    <section className={styles.plain} data-scene="ribbon" data-ambient="0.6" aria-labelledby="statement-title">
      <div className="container-x"><Sentence /></div>
      <div className={styles.calm}>
        <div className="container-x">
          <h2 className="t-section" data-stop="day">{dayStory.title}</h2>
          <img src="/images/day/dusk.webp" width={1920} height={1080} loading="lazy" decoding="async" alt="A model of a street in the evening: a lamp shop, an office and a warehouse." />
          <ol className={styles.day}>
            {moments.map((m) => (
              <li key={m.id}><p>{m.at}</p><h3 className="t-h2">{m.title}</h3><p className="t-lead">{m.body}</p></li>
            ))}
          </ol>
          <h2 id="expertise-title" className="t-section" data-stop="services">{night.title}</h2>
          <ol className={styles.steps}>
            {services.map(({ at: time, body, service }, i) => (
              <li key={service.slug}>
                <div>
                  <p>{time}</p>
                  <h3 className="t-h2">{service.title}</h3>
                  <p className="t-lead">{body}</p>
                  <Link href={`/services/${service.slug}`} className="text-link">{service.short}<span className="arrow" aria-hidden>↗</span></Link>
                </div>
                <div>{pieces[i]}</div>
              </li>
            ))}
          </ol>
          <p className={styles.note}>{dayStory.note}</p>
        </div>
      </div>
    </section>
  );
}
