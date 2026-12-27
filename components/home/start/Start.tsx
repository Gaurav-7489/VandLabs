"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useId, useState } from "react";
import { SplitHeading } from "@/components/motion";
import styles from "./Start.module.css";

type Way = { name: string; service: string; words: string; picture: string; alt: string; at?: string };
type Side = { key: string; name: string; title: [string, string]; line: string; picture: string; ways: [Way, Way] };

const SIDES: [Side, Side] = [
  {
    key: "studio",
    name: "Studio",
    title: ["Start with", "how you look"],
    line: "When people should recognize you, trust you and find their way to you.",
    picture: "/images/statement/mark.webp",
    ways: [
      { name: "A brand", service: "visual-branding", words: "Name, look and everything that carries it", picture: "/images/services/brand/done-night-wide.webp", alt: "A sample brand on posters, a bag, boxes and cards", at: "72% 50%" },
      { name: "A website", service: "web-design-development", words: "Designed, built and easy to update", picture: "/images/work/bhoomi/floor-home.webp", alt: "The website of Bhoomi Builders", at: "3% 0%" },
    ],
  },
  {
    key: "intelligence",
    name: "Intelligence",
    title: ["Start with", "how you run"],
    line: "When the same work comes back every day, and nobody can see all of it.",
    picture: "/images/statement/district.webp",
    ways: [
      { name: "An assistant", service: "ai-automation", words: "Answers from your own documents", picture: "/images/products/sales-buddy/card-ask-known.webp", alt: "Aria answers a question about a product and names the page she found it on, with sample data", at: "0% 40%" },
      { name: "One clear view", service: "data-intelligence", words: "Everything you run, on one screen", picture: "/images/products/automotive/card-record-dark.webp", alt: "The record of one car with its price and its cost, with sample data", at: "0% 50%" },
    ],
  },
];

/**
 * Where a project can start: two doors side by side. Opening one makes it wide, and the other steps back to a narrow
 * strip; inside are the two services most people begin with. Nothing moves the rest of the page.
 */
export function Start() {
  const [open, setOpen] = useState(-1);
  const base = useId();
  return (
    <section data-tone="paper" data-scene="structure" data-ambient="0.3" aria-labelledby="start-title" className="relative py-24 md:py-32">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id="start-title" className="t-section lg:col-span-7" text="Where would you like to start?" />
          <p className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end">Choose a side. You can always add the other one later, with the same team.</p>
        </div>
        <div className={styles.row} data-open={open < 0 ? undefined : open}>
          {SIDES.map((s, i) => {
            const on = open === i;
            return (
              <article key={s.key} className={styles.card} data-on={on || undefined}>
                <Image src={s.picture} alt="" width={1296} height={570} loading="lazy" sizes="(min-width: 700px) 75vw, 130vw" className={styles.picture} />
                <span className={styles.shade} aria-hidden />
                <p className={styles.tag}>{s.name}</p>
                <button type="button" className={styles.turn} aria-expanded={on} aria-controls={`${base}-${i}`} aria-label={`${on ? "Close" : "Open"} ${s.name}: ${s.title.join(" ")}`} onClick={() => setOpen(on ? -1 : i)}>
                  <span><ArrowRight size={18} aria-hidden /></span>
                </button>
                <div className={styles.words}>
                  <h3>
                    <span>{s.title[0]}</span> <span>{s.title[1]}</span>
                  </h3>
                  <div className={styles.more} inert={!on}>
                    <p>{s.line}</p>
                  </div>
                </div>
                <ul id={`${base}-${i}`} className={styles.ways} inert={!on}>
                  {s.ways.map((w) => (
                    <li key={w.service}>
                      <Link href={`/services/${w.service}`}>
                        <Image src={w.picture} alt={w.alt} fill loading="lazy" sizes="240px" style={{ objectPosition: w.at }} />
                        <span className={styles.about}>
                          <b>{w.name}</b> <span>{w.words}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
