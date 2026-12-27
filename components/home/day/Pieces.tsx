import type { CSSProperties } from "react";
import { LampMark } from "./Site";
import styles from "./Pieces.module.css";

/* What one order sets in motion (DayStory). The pictures around the words: hidden from screen readers, because the
   words beside them tell the same. The scene moves them; on their own they stand finished. */

/** One order, printed in one strip and torn into the three places that need it. */
export function Slips() {
  return (
    <div className={styles.strip} data-strip aria-hidden>
      <div className={styles.slip} data-slip>
        <p>Stock</p>
        <p className={styles.big}><LampMark />The red one</p>
        <p className={styles.left}><span className={styles.roll}><span><i>4</i><i>3</i></span></span> left</p>
      </div>
      <div className={styles.slip} data-slip>
        <p>Packing list, tomorrow</p>
        <p className={styles.big}><svg viewBox="0 0 24 24" className={styles.box}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="m7.5 12.5 3.2 3.2 6-7" pathLength={1} /></svg>1 red lamp</p>
        <p className={styles.time} data-source><span>9:00</span></p>
      </div>
      <div className={styles.slip} data-slip>
        <p>Books</p>
        <p className={styles.big}>Invoice 1042</p>
        <p className={styles.time}>$64</p>
        <span className={styles.paid}>Paid</span>
      </div>
    </div>
  );
}

const ANSWER = ["Yes.", "It", "is", "*packed", "*at", "*nine", "and", "arrives", "on", "Thursday."];

/** The question, the answer from the packing list, and the one that is left for a person. */
export function Talk() {
  return (
    <div className={styles.talk} data-talk aria-hidden>
      <p className={styles.ask} data-line>Will it be here by Friday?</p>
      <div className={styles.answer} data-line>
        <p>{ANSWER.map((w, i) => <span key={i} data-typed data-fact={w[0] === "*" ? "" : undefined}>{w.replace("*", "")} </span>)}</p>
        <small>From the packing list</small>
      </div>
      <p className={styles.ask} data-line>Could you engrave it?</p>
      <div className={styles.wait} data-line>
        <p>That is one for a person. You will hear from us at nine.</p>
        <small>Waiting for the team</small>
      </div>
    </div>
  );
}

/** Orders for the red lamp by hour of the day, from nine to midnight. The shop closes at six. */
const SOLD = [1, 1, 2, 1, 1, 1, 2, 2, 3, 5, 6, 7, 8, 6, 3];
const OPEN_AT = 9;
const CLOSES = 18;
const AFTER = SOLD.reduce((n, v, i) => n + (OPEN_AT + i >= CLOSES ? v : 0), 1);
const TOTAL = SOLD.reduce((n, v) => n + v, 1);

export function Hours() {
  let n = 0;
  return (
    <div className={styles.hours} data-hours aria-hidden>
      <p className={styles.found}><b>{AFTER} of {TOTAL}</b> were ordered after closing.</p>
      <div className={styles.columns} data-columns style={{ ["--closed" as string]: (CLOSES - OPEN_AT) / SOLD.length } as CSSProperties}>
        {SOLD.map((count, i) => (
          <div key={i} data-late={OPEN_AT + i >= CLOSES ? "" : undefined}>
            {Array.from({ length: count }, (_, k) => <span key={k} style={{ ["--n" as string]: (n++ / TOTAL).toFixed(3) } as CSSProperties}><LampMark /></span>)}
            {OPEN_AT + i === 23 ? <span data-new=""><LampMark /></span> : null}
          </div>
        ))}
        <p className={styles.closing}>Shop closes</p>
      </div>
      <div className={styles.axis}>{SOLD.map((_, i) => <span key={i}>{(OPEN_AT + i) % 3 === 0 ? OPEN_AT + i : ""}</span>)}</div>
      <p className={styles.caption}>The red one, orders by hour, four weeks</p>
    </div>
  );
}
