import Image from "next/image";
import type { CSSProperties } from "react";
import { PointerDepth } from "@/components/ui/PointerDepth";
import depth from "@/components/ui/PointerDepth.module.css";
import styles from "./ProductHeroVisual.module.css";

/**
 * Products hero media: two actual Automotive Intelligence screens (test environment, synthetic
 * data), cropped to the top-left working area of each so the interface stays legible.
 * A shallow pointer parallax separates them by a few pixels; at rest it is a still composition.
 */
export function ProductHeroVisual() {
  return (
    <PointerDepth shift={2} className={styles.frame}>
      <figure className={styles.stage}>
        <div className={`${styles.back} ${depth.layer}`} style={{ ["--depth" as string]: "3px" } as CSSProperties}>
          <Image
            src="/images/automotive/stock-intelligence.webp"
            alt="Actual VandLabs Automotive Intelligence stock intelligence screen with synthetic vehicle ageing records"
            width={1440}
            height={900}
            priority
            sizes="(min-width: 1024px) 48vw, 120vw"
            className={styles.shot}
          />
        </div>
        <div className={`${styles.front} ${depth.layer}`} style={{ ["--depth" as string]: "6px" } as CSSProperties}>
          <Image
            src="/images/automotive/leads.webp"
            alt="Actual VandLabs Automotive Intelligence leads and customers screen with synthetic enquiries"
            width={1440}
            height={900}
            priority
            sizes="(min-width: 1024px) 34vw, 84vw"
            className={styles.shot}
          />
        </div>
        <figcaption className={styles.caption}>
          <span>Actual product screens</span>
          <span>Demo data</span>
        </figcaption>
      </figure>
    </PointerDepth>
  );
}
