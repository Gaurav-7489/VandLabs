import Link from "next/link";
import { getWork, products, type Service } from "@/lib/content";
import { SplitHeading } from "@/components/motion";
import { Shot } from "@/components/products/Shot";
import { HouseDoor, PaperDoor } from "@/components/works/case/Doors";
import styles from "./Proof.module.css";

/* Where each service can be seen: in client work, or in our own products. */
const SEEN: Record<string, { works?: string[]; products?: [slug: string, why: string][] }> = {
  "visual-branding": { works: ["simplyes"] },
  "web-design-development": { works: ["simplyes", "bhoomi-builders"] },
  "custom-software": { products: [["automotive-intelligence", "Stock, enquiries and money of a dealership in one program."], ["organizational-intelligence", "From a spreadsheet to a finished job, with every step on record."]] },
  "ai-automation": { products: [["sales-buddy", "Holds a sales call, says that it is an AI, and leaves the message for a person to send."], ["organizational-intelligence", "Shows the evidence behind each finding, and waits for an approval."]] },
  "data-intelligence": { products: [["organizational-intelligence", "Four findings, each with the rows it was made from."], ["automotive-intelligence", "Price, cost and days in stock for every car, without a report."]] },
};

export function Proof({ s }: { s: Service }) {
  const seen = SEEN[s.slug];
  return <Seen {...seen} title={seen.works ? "Where we have done this" : "See it in our own products"} />;
}

export function Seen({ title, works, products: own }: { title: string; works?: string[]; products?: [slug: string, why: string][] }) {
  const seen = { works, products: own };
  return (
    <section aria-labelledby="projects" className={styles.proof}>
      <div className="container-x">
        <div data-stop="0.62 1.1" data-stop-small="1.01 0.5"><SplitHeading as="h2" id="projects" className="t-section max-w-[14ch]" text={title} /></div>
      </div>
      <div className={styles.row} data-many={(seen.works ?? seen.products)!.length > 1 ? "" : undefined}>
        {seen.works?.map((slug) => {
          const w = getWork(slug)!;
          return (
            <Link key={slug} href={`/works/${slug}`} className={styles.door} data-photo={slug === "bhoomi-builders" ? "" : undefined}>
              <span className={styles.scene} data-zoom>{slug === "simplyes" ? <PaperDoor /> : <HouseDoor />}</span>
              <span className={styles.over}>
                <span className="t-section">{w.client}</span>{" "}
                <span className="t-lead">{w.services.join(", ")} <span className="arrow" aria-hidden>↗</span></span>
              </span>
            </Link>
          );
        })}
        {seen.products?.map(([slug, why]) => {
          const p = products.find((x) => x.slug === slug)!;
          return (
            <Link key={slug} href={`/products/${slug}`} className={styles.screen}>
              <span className={styles.shot}><Shot piece={p.cover} single={p.single} sizes="(min-width: 900px) 48vw, 92vw" /></span>
              <span className="t-h2">{p.short} <span className="arrow" aria-hidden>↗</span></span>{" "}
              <span className="t-lead">{why}</span>{" "}
              <span className="text-[16px] text-mute">{p.status}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
