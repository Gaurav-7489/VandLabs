import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./CapsuleText.module.css";

export type Capsule = { before: string; src: string };

/**
 * Sets small decorative image capsules into an existing sentence, each one directly before the
 * word it illustrates. The wording is untouched: the text is split around each anchor word, and
 * the capsule and its word (with any punctuation attached) are kept together on one line.
 * Images are decorative (empty alt), so the sentence reads exactly as before.
 */
export function CapsuleText({ text, capsules }: { text: string; capsules: Capsule[] }) {
  const out: ReactNode[] = [];
  let rest = text;
  capsules.forEach((c, i) => {
    const at = rest.search(new RegExp(`\\b${c.before}\\b`));
    if (at < 0) return;
    const end = rest.slice(at).search(/\s|$/);
    const word = rest.slice(at, at + end);
    out.push(rest.slice(0, at));
    out.push(
      <span key={c.before} className={styles.group}>
        <span className={styles.capsule} style={{ ["--i" as string]: i }} aria-hidden>
          <span className={styles.layer}>
            <Image src={c.src} alt="" width={648} height={300} loading="eager" sizes="96px" className={styles.image} />
          </span>
        </span>{" "}
        {word}
      </span>,
    );
    rest = rest.slice(at + end);
  });
  out.push(rest);
  return <>{out}</>;
}
