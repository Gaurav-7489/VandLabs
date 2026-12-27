"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "@/lib/content";
import { OpenProject } from "@/components/works/ProjectSheet";
import styles from "./SiteStack.module.css";

const SITES = ["sck-aviation", "mypharma", "asian-automobiles", "best-education-abroad", "loading-systems", "rev-tarot"].map((s) => projects.find((p) => p.slug === s)!);

/**
 * One website to a screen, each in its own colours. A panel holds while its site scrolls inside the
 * frame, then the next one slides over it. The panels are plain sticky blocks, so without scripts or
 * with reduced motion they are simply read one after another.
 */
export function SiteStack() {
  const root = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(`.${styles.item}`).forEach((item) => {
        const reel = item.querySelector(`.${styles.reel}`);
        const count = Number(item.dataset.screens);
        const across = { trigger: item, start: "top bottom", end: "top top", scrub: 0.7 };
        gsap.fromTo(item.querySelector(`.${styles.frame}`), { yPercent: 22, rotateX: 14 }, { yPercent: 0, rotateX: 0, ease: "none", scrollTrigger: across });
        const phone = item.querySelector(`.${styles.phone}`);
        if (phone) gsap.fromTo(phone, { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { ...across, end: "top -12%" } });
        // the site moves page by page while the panel holds, with a rest on each
        const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: "top top", end: item.nextElementSibling ? "bottom 200%" : "bottom bottom", scrub: 0.7 } });
        tl.to({}, { duration: 0.35 });
        for (let i = 1; i < count; i++) tl.to(reel, { yPercent: (-100 / count) * i, duration: 1, ease: "power2.inOut" }).to({}, { duration: 0.45 });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <ol ref={root} className={styles.stack}>
      {SITES.map((p) => {
        const screens = [p.image, ...(p.more ?? [])];
        return (
          <li
            key={p.slug}
            className={styles.item}
            data-screens={screens.length}
            style={{ "--bg": p.tone!.bg, "--fg": p.tone!.fg, "--dim": p.tone!.mute, "--n": screens.length } as CSSProperties}
          >
            <article className={styles.panel}>
              <div className={styles.copy}>
                <p className={styles.state}>{p.state}</p>
                <h3 className="t-section">{p.name}</h3>
                <p className={styles.line}>{p.line}</p>
                <p className={styles.actions}>
                  <OpenProject slug={p.slug} className={styles.more} label={`Look closer at ${p.name}`}>
                    Look closer
                  </OpenProject>{" "}
                  {p.live ? (
                    <a href={p.live} target="_blank" rel="noopener noreferrer" className={styles.visit}>
                      Visit the site <span aria-hidden>↗</span>
                      <span className="sr-only"> of {p.name} (opens in a new tab)</span>
                    </a>
                  ) : null}
                </p>
              </div>
              <div className={styles.view}>
                <div className={styles.frame}>
                  <div className={styles.reel}>
                    {screens.map((src, i) => (
                      <Image key={src} src={src} alt={i ? "" : p.alt} width={1600} height={1000} sizes="(min-width: 1024px) 64vw, 100vw" loading={i ? "lazy" : "eager"} fetchPriority="low" />
                    ))}
                  </div>
                </div>
                {p.phone ? <Image src={p.phone} alt="" width={480} height={1040} sizes="(min-width: 1024px) 15vw, 28vw" loading="eager" fetchPriority="low" className={styles.phone} /> : null}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
