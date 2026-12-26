"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Reveal, SplitHeading } from "@/components/motion";
import { MiniSite } from "@/components/services/web/MiniSite";
import { Board } from "@/components/services/software/Tool";
import { divisions, getService } from "@/lib/content";
import styles from "./Landings.module.css";

/** The board from Custom Software, one step further each time it has come higher up the screen. */
function Working() {
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = box.current!, run = () => {
      const r = el.getBoundingClientRect(), at = 1 - (r.top + r.height * 0.4) / window.innerHeight;
      setStep(Math.max(0, Math.min(3, Math.floor((at - 0.18) / 0.15))));
    };
    run();
    window.addEventListener("scroll", run, { passive: true });
    return () => window.removeEventListener("scroll", run);
  }, []);
  return <div ref={box} className={styles.tool}><Board step={step} /></div>;
}

const ROWS = [
  { slug: "visual-branding", where: "On the street." },
  { slug: "web-design-development", where: "On a screen." },
  { slug: "custom-software", where: "In a working day." },
];

/** What Studio makes, shown where it ends up. */
export function Landings() {
  return (
    <section id="services" aria-labelledby="land-title" className={styles.land}>
      <div className="container-x lead-pair">
        <SplitHeading as="h2" id="land-title" className="t-display max-w-[12ch]" text="Three things we make," accent="and where they land." />
        <Reveal as="p" delay={0.15}>{divisions.studio.body}</Reveal>
      </div>
      <ul className={styles.rows}>
        {ROWS.map((r, i) => {
          const s = getService(r.slug)!;
          return (
            <li key={r.slug} data-side={i % 2 ? "left" : "right"}>
              <div className={styles.words} data-stop={i % 2 ? "0.7 1.25" : "0.62 1.3"} data-stop-small="0.99 0.4">
                <h3 className="t-section">{r.where}</h3>
                <p className="t-lead">{s.proposition}</p>
                <Link href={`/services/${r.slug}`} className="text-link">{s.short} <span className="arrow" aria-hidden>↗</span></Link>
              </div>
              <div className={styles.thing} data-thing={r.slug} data-stop={i % 2 ? "0.14 1.04" : "0.9 1.05"} data-stop-small={i % 2 ? "0.72 1.05" : "0.9 1.08"}>
                {i === 0 && (["night", "day"] as const).map((t) => (
                  <Image key={t} src={`/images/services/brand/done-${t}-wide.webp`} alt="A shop sign, poster, bag, box, phone, letter and cards that share one mark, one color and one typeface" width={2100} height={1312} sizes="(min-width: 768px) 84vw, 140vw" className={t === "day" ? "by-day" : "by-night"} data-zoom />
                ))}
                {i === 1 && <div className={styles.window} aria-hidden><MiniSite /></div>}
                {i === 2 && <Working />}
              </div>
            </li>
          );
        })}
      </ul>
      <p className={`container-x demo-label ${styles.note}`}>Illustrative. The shops and the order are made up.</p>
    </section>
  );
}
