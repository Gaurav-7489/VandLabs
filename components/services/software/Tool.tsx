"use client";

import { useRef, useState, type CSSProperties } from "react";
import { SplitHeading } from "@/components/motion";
import styles from "./Tool.module.css";

/* The small tool of this page: one board for the orders of a made-up packaging workshop, and what follows by itself
   when an order moves. The opening scene builds it; the reader then uses it. Every name and number is invented. */

export const COLUMNS = ["New", "In work", "Ready", "Sent"];
const OTHERS = [["Mill Street Deli", "12 boxes", "Thursday"], ["Rosa’s Kitchen", "40 boxes", "Today"], ["Corner Bar", "8 boxes", "Thursday"], ["Harbour Canteen", "60 boxes", "Yesterday"]];
const SHELF = 140, TAKEN = 24;

/** One order. Everything on it is sized by its own width, so the same card can be large in the scene and small on the board. */
export function OrderCard({ of = ["Harper Café", "24 boxes", "Friday"], quiet, className = "" }: { of?: string[]; quiet?: boolean; className?: string }) {
  return (
    <div className={`${styles.card} ${quiet ? styles.quiet : ""} ${className}`}>
      <div data-card className={styles.face}>
        <b data-field="0">{of[0]}</b>
        <span data-field="1">{of[1]}</span>
        <span data-field="2">{of[2]}</span>
      </div>
    </div>
  );
}

export function Board({ step, onStep }: { step: number; onStep?: (to: number) => void }) {
  const board = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState<number | null>(null);
  const grab = useRef<{ x: number; from: number; wide: number } | null>(null);
  const drag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onStep) return;
    if (e.type === "pointerdown") {
      if (getComputedStyle(board.current!).getPropertyValue("--down").trim() === "1") return; // columns lie under each other: they are tapped
      e.currentTarget.setPointerCapture(e.pointerId);
      grab.current = { x: e.clientX, from: step, wide: board.current!.clientWidth / 4 };
      setPull(step);
    } else if (grab.current) {
      const at = Math.min(3, Math.max(0, grab.current.from + (e.clientX - grab.current.x) / grab.current.wide));
      if (e.type === "pointermove") setPull(at);
      else {
        grab.current = null;
        setPull(null);
        if (e.type === "pointerup") onStep(Math.round(at));
      }
    }
  };
  return (
    <div ref={board} data-board className={styles.board} style={{ ["--at" as string]: pull ?? step }} data-pull={pull === null ? undefined : ""}>
      {COLUMNS.map((c, i) => (
        <div key={c} data-column className={styles.column} data-on={i === step ? "" : undefined}>
          {onStep ? <button type="button" aria-pressed={i === step} aria-label={`Move the order to ${c}`} onClick={() => onStep(i)}><span>{c}</span></button> : <p><span>{c}</span></p>}
          <i className={styles.slot} />
          <OrderCard of={OTHERS[i]} quiet className={styles.other} />
        </div>
      ))}
      <div data-red className={styles.red} onPointerDown={drag} onPointerMove={drag} onPointerUp={drag} onPointerCancel={drag}>
        <OrderCard />
      </div>
    </div>
  );
}

export function Follow({ step, quiet }: { step: number; quiet?: boolean }) {
  const left = step >= 1 ? SHELF - TAKEN : SHELF;
  const T = quiet ? "p" : "h3";
  return (
    <div data-follow className={styles.follow}>
      <div className={styles.panel} data-on={step >= 1 ? "" : undefined}>
        <T className={styles.name}>Stock</T>
        <div className={styles.shelf} aria-hidden>
          {Array.from({ length: SHELF }, (_, i) => <i key={i} data-taken={i >= SHELF - TAKEN ? "" : undefined} style={i >= SHELF - TAKEN ? ({ "--n": i - SHELF + TAKEN } as CSSProperties) : undefined} />)}
        </div>
        <p><b>{left}</b> boxes free. {step >= 1 ? "24 are kept for Harper Café." : "Waits until the order is in work."}</p>
      </div>
      <div className={styles.panel} data-on={step >= 2 ? "" : undefined}>
        <T className={styles.name}>Invoice</T>
        <div className={styles.invoice} aria-hidden>
          <span>Harper Café</span>
          <span>24 boxes × $9</span>
          <b>$216</b>
        </div>
        <p>{step >= 2 ? "Written, and passed on to the bookkeeping." : "Waits until the boxes are ready."}</p>
      </div>
      <div className={styles.panel} data-on={step >= 3 ? "" : undefined}>
        <T className={styles.name}>Message</T>
        <div className={styles.message} aria-hidden>
          <span>Hi Sam, your 24 boxes are on the way. See you Friday.</span>
        </div>
        <p>{step >= 3 ? "Sam knows. Nobody had to think of it." : "Waits until the boxes leave."}</p>
      </div>
    </div>
  );
}

const NEXT = ["Put it in work", "The boxes are ready", "Send them", "Start again"];
const SAID = [
  "The order is new. Move it, and see what the tool does with that.",
  "In work. The stock is already right.",
  "Ready. The invoice has written itself.",
  "Sent. You moved one card three times. Nobody typed anything.",
];

/** The board to use: one card moves, and the rest follows. */
export function MoveOne() {
  const [step, setStep] = useState(0);
  return (
    <section id="try" data-calm aria-labelledby="try-title" className={styles.try}>
      <div className="container-x">
        <SplitHeading as="h2" id="try-title" className="t-display max-w-[12ch]" text="Move one card." accent="The rest follows." />
        <div className={styles.desk}>
          <Board step={step} onStep={setStep} />
          <div className={styles.move}>
            <p aria-live="polite" className="t-lead">{SAID[step]}</p>
            <button type="button" className="btn btn-primary" onClick={() => setStep((s) => (s + 1) % 4)}>{NEXT[step]}</button>
          </div>
          <Follow step={step} />
        </div>
        <p className="demo-label mt-10">Illustrative. The workshop, its customers and its numbers are made up.</p>
      </div>
    </section>
  );
}
