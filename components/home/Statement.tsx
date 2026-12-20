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

/** A capsule bound to the words that follow it, so the image never wraps away from its phrase. */
function Group({ image, order, children }: { image: keyof typeof CAPSULES; order: number; children: ReactNode }) {
  return (
    <span className={styles.group}>
      <span className={styles.capsule} style={{ ["--i" as string]: order }} aria-hidden>
        <span className={styles.layer}>
          <Image
            src={CAPSULES[image]}
            alt=""
            width={648}
            height={300}
            loading="eager"
            sizes="(min-width: 1024px) 128px, 96px"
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
 * image capsules set inline. The sentence is readable from the first paint; only the capsule
 * images settle in once, and on hover they reveal a little more of their crop.
 */
export function Statement() {
  return (
    <section data-theme="night" aria-labelledby="statement-title" className="py-16 md:py-24">
      <div className="container-x">
        <StatementReveal className={styles.stage}>
          <h2 id="statement-title" className={styles.statement}>
            We shape <Group image="brand" order={0}>brands,</Group>
            <br className={styles.wideBreak} /> build <Group image="software" order={1}>software,</Group> and make
            <br className={styles.wideBreak} /> <Group image="systems" order={2}>businesses</Group> work better.
          </h2>
        </StatementReveal>
      </div>
    </section>
  );
}
