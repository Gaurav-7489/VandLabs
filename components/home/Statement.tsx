import Image from "next/image";
import type { ReactNode } from "react";
import { StatementReveal } from "./StatementReveal";
import styles from "./Statement.module.css";

/* Three renders made for this sentence: the VandLabs mark as an object, the actual Dealer Command Centre
   on screens (synthetic test data), and the street of the day that follows. Purely decorative, so alt is empty. */
const CAPSULES = {
  brand: "/images/statement/mark.webp",
  software: "/images/statement/screens.webp",
  systems: "/images/day/dawn.webp",
} as const;

/** A capsule bound to the words that follow it, so the image never wraps away from its phrase. */
function Group({ image, order, door, children }: { image: keyof typeof CAPSULES; order: number; door?: boolean; children: ReactNode }) {
  return (
    <span className={styles.group}>
      <span className={styles.capsule} style={{ ["--i" as string]: order }} data-door={door ? "" : undefined} aria-hidden>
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
 * A single editorial statement: real text, with three living image capsules set inline. The sentence is
 * readable from the first paint; the capsules open from a point to their full width once (their space is
 * always reserved), then drift slowly. The last of them is the door into the day (day/DayStory.tsx).
 */
export function Sentence() {
  return (
    <StatementReveal className={styles.stage}>
      <h2 id="statement-title" className={styles.statement}>
        We shape <Group image="brand" order={0}>brands,</Group>
        <br className={styles.wideBreak} /> <span className={styles.step1}>build</span> <Group image="software" order={1}>software,</Group> and
        <br className={styles.wideBreak} /> <span className={styles.step2}>make</span> <Group image="systems" order={2} door>businesses</Group>
        <br className={styles.wideBreak} /> work better.
      </h2>
    </StatementReveal>
  );
}
