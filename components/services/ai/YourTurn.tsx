"use client";

import { useEffect, useRef, useState } from "react";
import { SplitHeading } from "@/components/motion";
import styles from "./YourTurn.module.css";

/* Four invented messages to an invented workshop. The reader is the person the system waits for. */
type Mail = { from: string; text: string; found: string; draft?: string; note: string; yes: string; no: string };
const MAILS: Mail[] = [
  { from: "Ines Roth", text: "Do you also fix window handles? Two of ours are loose.", found: "A question. Two window handles. No hurry.", draft: "Hi Ines, yes we do. Two handles take about half an hour. Would Tuesday morning suit you?", note: "Tuesday morning is free in the calendar.", yes: "Send it", no: "I’ll write myself" },
  { from: "Jon Avery", text: "The invoice from last week has the wrong address on it. Could you change it to 14 Mill Lane?", found: "A correction. A new address: 14 Mill Lane.", draft: "Hi Jon, sorry about that. Here is the invoice again, now with 14 Mill Lane.", note: "The address will also change in the customer list.", yes: "Send it", no: "I’ll write myself" },
  { from: "Paul Okafor", text: "This is the third time that the drawer sticks. I would like my money back.", found: "A complaint. He is upset, and it is about money.", note: "I have not written anything. This one is for you.", yes: "I’ll call him", no: "I’ll write to him" },
  { from: "Dana Whitlow", text: "What would a bookshelf in oak cost? 240 wide and 180 high.", found: "A request for a price. Oak, 240 by 180.", draft: "Hi Dana, in oak and at that size it will be between $1,400 and $1,700. Shall Tom come by on Thursday to measure?", note: "The range comes from your own price list.", yes: "Send it", no: "I’ll write myself" },
];
const COUNT = ["None", "One", "Two", "Three", "Four"];

/** The other side of the red line: drafts wait, and the reader decides. The time it took is measured, not claimed. */
export function YourTurn() {
  const [at, setAt] = useState(0);
  const [sent, setSent] = useState(0);
  const [left, setLeft] = useState<{ i: number; yes: boolean } | null>(null);
  const [took, setTook] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const from = useRef(0);
  const grab = useRef<{ x: number; id: number } | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !from.current) from.current = performance.now(); }, { threshold: 0.5 });
    io.observe(deck.current!);
    return () => io.disconnect();
  }, []);

  const decide = (yes: boolean) => {
    if (at >= MAILS.length) return;
    if (yes && MAILS[at].draft) setSent((s) => s + 1);
    setLeft({ i: at, yes });
    if (at === MAILS.length - 1) setTook(Math.max(1, Math.round((performance.now() - from.current) / 1000)));
    setAt(at + 1);
    deck.current?.style.setProperty("--pull", "0");
  };
  const again = () => {
    from.current = performance.now();
    setAt(0);
    setSent(0);
    setLeft(null);
  };
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.type === "pointerdown") {
      if ((e.target as Element).closest("button")) return;
      grab.current = { x: e.clientX, id: e.pointerId };
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (grab.current?.id === e.pointerId) {
      const by = e.clientX - grab.current.x;
      if (e.type === "pointermove") deck.current!.style.setProperty("--pull", String(by));
      else {
        grab.current = null;
        if (e.type === "pointerup" && Math.abs(by) > 110) decide(by > 0);
        else deck.current!.style.setProperty("--pull", "0");
      }
    }
  };
  const done = at >= MAILS.length;
  const byHand = MAILS.length - sent;

  return (
    <section id="try" data-calm aria-labelledby="try-title" className={styles.turn}>
      <div className={`container-x ${styles.grid}`}>
        <div className={styles.words}>
          <SplitHeading as="h2" id="try-title" className="t-display max-w-[9ch]" text="Now you are" accent="the person." />
          <p className="t-lead mt-7 max-w-[30ch]">Four messages came in overnight. Everything is prepared, and nothing has been sent.</p>
          <ol className={styles.trail} aria-label="The four messages">
            {MAILS.map((m, i) => <li key={m.from} data-now={i === at ? "" : undefined} data-done={i < at ? "" : undefined}>{m.from}</li>)}
          </ol>
          <p className="demo-label mt-10">Illustrative. The workshop and the people are made up.</p>
        </div>
        <div ref={deck} className={styles.deck}>
          {MAILS.map((m, i) => {
            const d = i - at;
            const gone = d < 0;
            return (
              <article
                key={m.from}
                className={styles.mail}
                data-place={gone ? (left?.i === i && !left.yes ? "left" : left?.i === i ? "right" : "away") : d}
                style={{ ["--d" as string]: Math.max(0, d) }}
                aria-hidden={d !== 0}
                inert={d !== 0}
                onPointerDown={drag}
                onPointerMove={drag}
                onPointerUp={drag}
                onPointerCancel={drag}
              >
                <h3>{m.from}</h3>
                <p className={styles.text}>{m.text}</p>
                <p className={styles.found}>{m.found}</p>
                {m.draft ? <blockquote className={styles.draft}>{m.draft}</blockquote> : <p className={styles.yours}>{m.note}</p>}
                {m.draft && <p className={styles.note}>{m.note}</p>}
                <div className={styles.keys}>
                  <button type="button" className="btn btn-primary" onClick={() => decide(true)}>{m.yes}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => decide(false)}>{m.no}</button>
                </div>
              </article>
            );
          })}
          <div className={styles.end} data-on={done ? "" : undefined} aria-live="polite" inert={!done}>
            {done && (
              <>
                <p className={styles.took}><b>{took}</b> seconds</p>
                <p>That is how long you just took for four messages. {sent ? `${COUNT[sent]} went out with your yes.` : "None went out without you."} {byHand > 0 && `${COUNT[byHand]} ${byHand === 1 ? "is" : "are"} with you, where ${byHand === 1 ? "it belongs" : "they belong"}.`}</p>
                <button type="button" className={`btn ${styles.again}`} onClick={again}>Start again</button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
