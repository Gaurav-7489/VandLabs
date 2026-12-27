"use client";

import { useEffect, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import styles from "./Lifecycle.module.css";

const FLOW = [
  ["Evidence", "Commitments spreadsheet"],
  ["Insight", "Rule-based risk detection"],
  ["Decision", "Review supporting evidence"],
  ["Approval", "Separate authorized reviewer"],
  ["Action", "Verified task creation"],
  ["Outcome", "Journal and audit history"],
] as const;
/** The one step the drum never passes on its own. */
const GATE = 3;
/** Every word stands on the drum twice, so that it is round. */
const FACES = Array.from({ length: 12 }, (_, i) => i);

/** The same six steps as a list: with reduced motion, without scripts, and for screen readers. */
function List({ hidden }: { hidden: boolean }) {
  return (
    <ol className={hidden ? "sr-only" : styles.list}>
      {FLOW.map(([name, detail]) => (
        <li key={name}>
          <p className="text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] font-[560] leading-none tracking-[-0.045em]">{name}</p>
          <p className="mt-2 text-[16px] leading-snug text-mute">{detail}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * The platform's decision lifecycle as a drum. It turns from evidence to a decision by itself, and stops at
 * the approval until the reader, who is the person here, lets it go on or sends it back.
 */
export function Lifecycle() {
  const reduced = useReducedMotion();
  const [ref, visible] = useInView<HTMLElement>("-25% 0px -25% 0px");
  const [at, setAt] = useState(0);
  const [verdict, setVerdict] = useState<"" | "back" | "yes">("");
  const step = ((at % 6) + 6) % 6;
  const waiting = step === GATE;

  useEffect(() => {
    if (reduced || !visible || waiting) return;
    const id = window.setTimeout(() => {
      if (step === 5) setVerdict("");
      setAt((v) => v + 1);
    }, step === 5 ? 3600 : 2000);
    return () => window.clearTimeout(id);
  }, [reduced, visible, waiting, step, at]);

  const approve = () => { setVerdict("yes"); setAt((v) => v + 1); };
  const back = () => { setVerdict("back"); setAt((v) => v - GATE); };
  const words = waiting ? "Now it waits for a person." : verdict === "yes" ? "Approved, so it carries on." : verdict === "back" ? "Sent back for more evidence." : "It prepares on its own.";

  return (
    <figure ref={ref} className="text-fg">
      <List hidden={!reduced} />
      {!reduced && (
        <>
          <div className={styles.window} data-waiting={waiting ? "" : undefined} aria-hidden>
            <div className={styles.drum} style={{ ["--at" as string]: at }}>
              {FACES.map((i) => {
                const [name, detail] = FLOW[i % 6];
                return (
                  <div key={i} className={styles.face} style={{ ["--i" as string]: i }} data-front={((at % 12) + 12) % 12 === i ? "" : undefined}>
                    <p className={styles.name}>{name}</p>
                    <p className={styles.detail}>{detail}</p>
                  </div>
                );
              })}
            </div>
            <span className={styles.mark} />
          </div>
          <div className={styles.gate}>
            <p aria-live="polite">{words}</p>
            <div className={styles.answer} data-shown={waiting ? "" : undefined}>
              <button type="button" className={styles.yes} onClick={approve} disabled={!waiting}>Approve</button>
              <button type="button" className={styles.no} onClick={back} disabled={!waiting}>Send back</button>
            </div>
          </div>
        </>
      )}
      <figcaption className="demo-label mt-6">Decision lifecycle. Implemented workflow, illustrative</figcaption>
    </figure>
  );
}
