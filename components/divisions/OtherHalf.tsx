import Image from "next/image";
import Link from "next/link";
import { SplitHeading } from "@/components/motion";
import styles from "./OtherHalf.module.css";

const HALF = {
  intelligence: { say: "Studio makes what people see.", then: "Intelligence keeps it running.", image: "intelligence-tree", w: 1448, h: 1086 },
  studio: { say: "Intelligence keeps it running.", then: "Studio makes what people see.", image: "studio-plane", w: 1448, h: 1086 },
};

/** The way from one half of the studio to the other. */
export function OtherHalf({ to }: { to: "studio" | "intelligence" }) {
  const h = HALF[to];
  return (
    <section aria-labelledby="other" className={styles.other}>
      <Link href={`/${to}`} className={styles.link} data-stop={to === "studio" ? "0.8 0.94" : "0.72 0.97"} data-stop-small="0.97 0.6">
        <span className={styles.picture} aria-hidden>
          <Image src={`/images/divisions/${h.image}.webp`} alt="" width={h.w} height={h.h} sizes="(min-width: 768px) 60vw, 100vw" className="by-night" data-parallax="0.06" />
          <Image src={`/images/divisions/${h.image}-day.webp`} alt="" width={h.w} height={h.h} sizes="(min-width: 768px) 60vw, 100vw" className="by-day" data-parallax="0.06" />
        </span>
        <span className={`container-x ${styles.words}`}>
          <SplitHeading as="h2" id="other" className="t-display max-w-[10ch]" text={h.say} accent={h.then} />
          <span className="btn btn-ghost">Explore {to === "studio" ? "Studio" : "Intelligence"}</span>
        </span>
      </Link>
    </section>
  );
}
