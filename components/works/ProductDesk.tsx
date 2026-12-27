import Image from "next/image";
import { projects } from "@/lib/content";
import { OpenProject } from "@/components/works/ProjectSheet";
import styles from "./ProductDesk.module.css";

const get = (s: string) => projects.find((p) => p.slug === s)!;
/** Laid out by weight: our own product leads, the rest stand around it. */
const DESK = [
  { p: get("sales-buddy"), at: "a", phone: false },
  { p: get("extrovert"), at: "b", phone: true },
  { p: get("money-machine"), at: "c", phone: true },
  { p: get("easywork"), at: "d", phone: false },
  { p: get("aiswarya-billing"), at: "e", phone: true },
  { p: get("used-car-platform"), at: "f", phone: false },
];

/** Software, shown at the size it is used: tools on wide screens, apps on a phone. */
export function ProductDesk() {
  return (
    <ul className={styles.desk}>
      {DESK.map(({ p, at, phone }) => (
        <li key={p.slug} className={`${styles[at]} ${phone ? styles.tall : ""}`}>
          <OpenProject slug={p.slug} href={p.href} className={styles.item}>
            <span className={phone ? styles.hand : styles.screen} data-settle={phone ? undefined : ""} data-parallax={phone ? "0.05" : undefined}>
              <Image
                src={phone ? p.phone! : p.image}
                alt=""
                width={phone ? 480 : 1600}
                height={phone ? 1040 : 1000}
                sizes={phone ? "(min-width: 768px) 22vw, 56vw" : "(min-width: 768px) 60vw, 100vw"}
                loading="lazy"
              />
            </span>
            <span className={styles.words}>
              <span className="t-h2 block"><span className="sr-only">Look closer at </span>{p.name}</span>{" "}
              <span className="mt-2 block max-w-[34ch] text-[18px] leading-[1.4]">{p.line}</span>{" "}
              <span className="mt-2 block text-[16px] text-mute">{p.state}</span>
            </span>
          </OpenProject>
        </li>
      ))}
    </ul>
  );
}
