"use client";

import { useEffect, useRef } from "react";
import type { Room } from "@/lib/content";
import { Shot } from "@/components/products/Shot";
import { RoomButton, Walk } from "@/components/products/Walk";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./Building.module.css";

/** The rooms that have a window of their own; the others are reached from inside. */
const FACADE = ["desk", "cars", "customers", "money", "reports", "showroom", "follow"];

/**
 * The building the car was parked in front of. Every lit window is a working screen that can be walked
 * into; the dark ones are built and wait for an account; the one in chalk does not exist yet. At street
 * level is the entrance from the photograph, and it leads to the live app.
 */
export function Building({ rooms, dark, planned, url }: {
  rooms: Room[];
  /** built, but they wait for an account */
  dark: { name: string; line: string }[];
  planned: { name: string; line: string };
  /** the live app */
  url: string;
}) {
  const wall = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((seen) => {
      for (const e of seen) if (e.isIntersecting) {
        e.target.setAttribute("data-lit", "");
        io.unobserve(e.target);
      }
    }, { threshold: 0.35 });
    wall.current!.querySelectorAll("[data-room]").forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, []);

  return (
    <section id="rooms" aria-labelledby="rooms-title" className={styles.building} data-ambient="0.35">
      <div className={`container-x ${styles.head}`}>
        <SplitHeading as="h2" id="rooms-title" className="t-display" text="Every lit window" accent="works today." />
        <Reveal as="p" delay={0.1} className="t-lead">
          These are the real screens, with sample data in them. Walk into any of them.
        </Reveal>
      </div>
      <Walk rooms={rooms}>
        <div ref={wall} className={styles.wall}>
          <ul className={`container-x ${styles.floors}`}>
            {FACADE.map((id) => {
              const i = rooms.findIndex((r) => r.id === id);
              const r = rooms[i];
              return (
                <li key={id} className={styles[id]}>
                  <RoomButton index={i} className={styles.room}>
                    <span className={styles.frame} data-room={id} aria-hidden>
                      <span className={styles.glass}>
                        <span data-parallax="0.022"><Shot piece={r.picture} sizes="(min-width: 900px) 58vw, 92vw" /></span>
                      </span>
                    </span>
                    <span className={styles.name}>{r.name}</span>{" "}
                    <span className={styles.line}>{r.line}<span className="sr-only"> See the screen.</span></span>
                  </RoomButton>
                </li>
              );
            })}
            {dark.map((r) => (
              <li key={r.name} className={styles.off}>
                <span className={styles.frame} aria-hidden><span className={styles.glass} /></span>
                <span className={styles.name}>{r.name}</span>
                <span className={styles.line}>{r.line}</span>
              </li>
            ))}
            <li className={styles.off}>
              <span className={styles.chalk} aria-hidden />
              <span className={styles.name}>{planned.name}</span>
              <span className={styles.line}>{planned.line}</span>
            </li>
          </ul>
          <div className={styles.street}>
            <a href={url} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${styles.door}`}>
              Open the live app
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div className={styles.road} aria-hidden />
        </div>
      </Walk>
    </section>
  );
}
