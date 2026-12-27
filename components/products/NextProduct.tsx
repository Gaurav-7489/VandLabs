import Link from "next/link";
import { products } from "@/lib/content";
import { Shot } from "@/components/products/Shot";
import styles from "./NextProduct.module.css";

/** The way on: the next product's name, as wide as the page, with its screen rising behind it. */
export function NextProduct({ after }: { after: string }) {
  const p = products[(products.findIndex((x) => x.slug === after) + 1) % products.length];
  return (
    <section aria-labelledby="next-title" className={styles.next} data-ambient="0.5">
      <Link href={`/products/${p.slug}`} className={`container-x ${styles.link}`}>
        <span className={styles.words}>
          <span className="t-lead">Next product</span>{" "}
          <h2 id="next-title" className={styles.name}><span>{p.short}</span></h2>{" "}
          <span className="t-lead">{p.follow}</span>
        </span>
        <span className={styles.depth}>
          <span className={styles.screen} data-settle>
            <Shot piece={p.cover} single={p.single} sizes="(min-width: 900px) 72vw, 92vw" />
          </span>
        </span>
      </Link>
    </section>
  );
}
