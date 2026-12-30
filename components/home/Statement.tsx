import Image from "next/image";
import { StatementReveal } from "./StatementReveal";
import styles from "./Statement.module.css";

/* Three renders made for this sentence: the VandLabs mark as an object, the actual Dealer Command Centre
   on screens (synthetic test data), and the street of the day that follows. Purely decorative, so alt is empty. */
const CAPSULES = {
  brand: "/images/statement/mark.webp",
  software: "/images/statement/screens.webp",
  systems: "/images/day/dawn.webp",
} as const;

/** A picture in the line. Where it stands, its width and its tilt differ from one to the next (Statement.module.css). */
function Capsule({ image, order, door }: { image: keyof typeof CAPSULES; order: number; door?: boolean }) {
  return (
    <span className={`${styles.capsule} ${styles[image]}`} style={{ ["--i" as string]: order }} data-door={door ? "" : undefined} aria-hidden>
      <span className={styles.layer}>
        <Image src={CAPSULES[image]} alt="" width={1296} height={570} loading="lazy" sizes="(min-width: 1024px) 420px, 200px" className={styles.image} />
      </span>
    </span>
  );
}

/**
 * A single editorial statement, centred: real text, with three living image capsules scattered through its lines. The sentence is
 * readable from the first paint; the capsules open from a point to their full width once (their space is
 * always reserved), then drift slowly. The last of them is the door into the day (day/DayStory.tsx).
 */
export function Sentence() {
  return (
    <StatementReveal className={styles.stage}>
      <h2 id="statement-title" className={styles.statement}>
        We <Capsule image="brand" order={0} /> shape <br className={styles.narrow} />
        brands, <br className={styles.wide} />
        build <br className={styles.narrow} />
        software, <Capsule image="software" order={1} /> <br />
        and <Capsule image="systems" order={2} door /> make <br className={styles.narrow} />
        businesses <br />
        work better.
      </h2>
    </StatementReveal>
  );
}
