import Image from "next/image";
import { projects } from "@/lib/content";
import { OpenProject } from "@/components/works/ProjectSheet";
import styles from "./LabReel.module.css";

const pick = (...s: string[]) => s.map((x) => projects.find((p) => p.slug === x)!);
const ROWS = [
  { drift: "-34", items: pick("vluce", "luxe-motors", "valmont-realty", "car-showroom", "used-car-platform") },
  { drift: "34", items: pick("seatlock", "ai-hr", "skill-gap", "second-vision", "skillbridge") },
  { drift: "-34", items: pick("reel-studio", "study-planner", "ranker", "talkwise") },
];

/** Rows of screens that slide past each other as the page moves. On touch each row can also be swiped. */
export function LabReel() {
  return (
    <div className={styles.reel}>
      {ROWS.map((r, i) => (
        <div key={i} className={`${styles.row} ${i % 2 ? styles.back : ""}`}>
          <ul data-drift={r.drift}>
            {r.items.map((p) => (
              <li key={p.slug}>
                <OpenProject slug={p.slug} href={p.href} className={styles.item}>
                  <span className={styles.frame}>
                    <Image src={p.image} alt="" width={1600} height={1000} sizes="(min-width: 768px) 38vw, 74vw" loading="lazy" />
                  </span>
                  <span className={styles.name}><span className="sr-only">Look closer at </span>{p.name}</span>{" "}
                  <span className={styles.state}>{p.state}</span>
                </OpenProject>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
