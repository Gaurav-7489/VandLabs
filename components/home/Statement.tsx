import Image from "next/image";
import type { ReactNode } from "react";
import { StatementReveal } from "./StatementReveal";
import styles from "./Statement.module.css";

/* Crops of imagery the site already uses: the VandLabs identity render, the actual Dealer Command
   Centre software, and the Intelligence circuit tree. Purely decorative, so alt is empty. */
const CAPSULES = {
  brand: "/images/statement/brand.webp",
  software: "/images/statement/software.webp",
  systems: "/images/statement/systems.webp",
} as const;

/* One small drawn motion per capsule, over its image: a brush line for brand, a trend line for
   software, a signal finding its way through the network for systems. */
const MOTION: Record<keyof typeof CAPSULES, ReactNode> = {
  brand: <path className={styles.stroke} pathLength={1} d="M-6 46C24 8 48 54 78 26S118 22 134 8" />,
  software: <path className={styles.trend} pathLength={1} d="M-4 36L20 29L44 32L68 19L92 23L132 6" />,
  systems: (
    <>
      <path className={styles.route} d="M-4 34H26L40 18H66L80 32H104L118 14H134" />
      <path className={styles.signal} pathLength={1} d="M-4 34H26L40 18H66L80 32H104L118 14H134" />
    </>
  ),
};

/** A capsule bound to the words that follow it, so the image never wraps away from its phrase. */
function Group({ image, order, children }: { image: keyof typeof CAPSULES; order: number; children: ReactNode }) {
  return (
    <span className={styles.group}>
      <span className={styles.capsule} style={{ ["--i" as string]: order }} aria-hidden>
        <span className={`${styles.layer} ${image === "systems" ? styles.cool : ""}`}>
          <Image
            src={CAPSULES[image]}
            alt=""
            width={648}
            height={300}
            loading="eager"
            sizes="(min-width: 1024px) 260px, 130px"
            className={styles.image}
          />
          <svg className={styles.motion} viewBox="0 0 128 45" preserveAspectRatio="xMidYMid slice">{MOTION[image]}</svg>
        </span>
      </span>{" "}
      {children}
    </span>
  );
}

/**
 * A single editorial statement between the divisions and the services: real text, with three
 * living image capsules set inline. The sentence is readable from the first paint; the capsules open
 * from a point to their full width once (their space is always reserved), then drift slowly.
 */
export function Statement() {
  return (
    <section data-theme="night" data-scene="ribbon" data-ambient="1" aria-labelledby="statement-title" className="py-32 md:py-52">
      <div className="container-x">
        <StatementReveal className={styles.stage}>
          <h2 id="statement-title" className={styles.statement}>
            We shape <Group image="brand" order={0}>brands,</Group>
            <br className={styles.wideBreak} /> <span className={styles.step1}>build</span> <Group image="software" order={1}>software,</Group> and
            <br className={styles.wideBreak} /> <span className={styles.step2}>make</span> <Group image="systems" order={2}>businesses</Group>
            <br className={styles.wideBreak} /> work better.
          </h2>
        </StatementReveal>
      </div>
    </section>
  );
}
