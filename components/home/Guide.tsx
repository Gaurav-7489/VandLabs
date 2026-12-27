"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Guide.module.css";

export type Stop = { at: string; name: string };

/** The stops of the homepage, in order: where each starts, and what to call it. */
const HOME: Stop[] = [
  { at: "[data-stop=hero]", name: "what we do" },
  { at: "[aria-labelledby=divisions-title]", name: "Studio and Intelligence" },
  { at: "[data-stop=day]", name: "a day that runs itself" },
  { at: "[data-stop=services]", name: "services" },
  { at: "[aria-labelledby=clients-title]", name: "our clients" },
  { at: "[data-stop=product]", name: "the product" },
  { at: "[aria-labelledby=process-title]", name: "how we work" },
  { at: "[aria-labelledby=start-title]", name: "where to start" },
  { at: "[aria-labelledby=voices-title]", name: "client words" },
  { at: "#work", name: "our work" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

/**
 * The way past any scene. A small arrow waits in the margin; inside the scenes that hold still while the
 * page scrolls it opens up and says what it skips to (in a "quiet" one it stays an arrow on a phone). Short distances glide; long ones cross behind a
 * quick fade, so nothing whips past.
 */
export function Guide({ stops = HOME }: { stops?: Stop[] }) {
  const [next, setNext] = useState(-1);
  const [held, setHeld] = useState<string>();
  const [night, setNight] = useState(false);
  const veil = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    let raf = 0, places: (Element | null)[] = [], pins: HTMLElement[] = [], looked = -1e4;
    const read = () => {
      raf = 0;
      const h = window.innerHeight, now = performance.now();
      // parts of the page can arrive later, but not in every frame
      if (now - looked > 1000) {
        looked = now;
        places = stops.map((s) => document.querySelector(s.at));
        pins = Array.from(document.querySelectorAll<HTMLElement>("[data-pin]"));
      }
      const i = places.findIndex((el) => (el?.getBoundingClientRect().top ?? -1) > h * 0.4);
      setNext(window.scrollY < h * 0.12 ? -1 : i);
      // where one scene lies over another, the upper one counts
      const scene = pins.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.top < h * 0.3 && r.bottom > h * 0.9;
      }).pop();
      setHeld(scene && scene.dataset.pin !== "off" ? scene.dataset.pin : undefined);
      setNight(!!scene?.querySelector("[data-night]"));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("vl:tone", ask);
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("vl:tone", ask);
      window.removeEventListener("resize", ask);
    };
  }, [stops]);

  const go = () => {
    const el = document.querySelector(stops[next]?.at ?? "");
    if (!el || busy.current) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    const jump = () => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo({ top: y, behavior: "instant" }));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return jump();
    if (y - window.scrollY < window.innerHeight * 1.8) {
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
      return;
    }
    busy.current = true;
    veil.current?.setAttribute("data-on", "");
    window.setTimeout(() => {
      jump();
      window.dispatchEvent(new Event("vl:jump"));
      window.setTimeout(() => {
        veil.current?.removeAttribute("data-on");
        busy.current = false;
      }, 140);
    }, 280);
  };

  const name = stops[next]?.name;
  return (
    <>
      <div ref={veil} className={styles.veil} aria-hidden />
      <button type="button" onClick={go} className={styles.guide} data-shown={name ? "" : undefined} data-held={held} data-night={night ? "" : undefined} tabIndex={name ? 0 : -1} aria-hidden={name ? undefined : true} aria-label={`Skip to ${name ?? "the next section"}`}>
        <span className={styles.words}><span>Skip to {name}</span></span>
        <svg viewBox="0 0 16 16" aria-hidden><path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" /></svg>
      </button>
    </>
  );
}
