import Image from "next/image";
import type { ReactNode } from "react";
import { StatementReveal } from "./StatementReveal";
import styles from "./Statement.module.css";

/* Three renders made for this sentence: the VandLabs mark as an object, the actual Dealer Command Centre
   on screens (synthetic test data), and a district at work. Purely decorative, so alt is empty. */
const CAPSULES = {
  brand: "/images/statement/mark.webp",
  software: "/images/statement/screens.webp",
  systems: "/images/statement/district.webp",
} as const;

/** A capsule bound to the words that follow it, so the image never wraps away from its phrase. */
function Group({ image, order, children }: { image: keyof typeof CAPSULES; order: number; children: ReactNode }) {
  return (
    <span className={styles.group}>
      <span className={styles.capsule} style={{ ["--i" as string]: order }} aria-hidden>
        <span className={styles.layer}>
          <Image
            src={CAPSULES[image]}
            alt=""
            width={1296}
            height={570}
            loading="eager"
            sizes="(min-width: 1024px) 420px, 200px"
            className={styles.image}
          />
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
