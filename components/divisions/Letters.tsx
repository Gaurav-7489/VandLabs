"use client";

import { useEffect, useRef } from "react";
import { SplitHeading } from "@/components/motion";
import { onWay, span } from "@/lib/scene";
import styles from "./Letters.module.css";

const LETTERS = [
  { t: "People do not understand what you do", b: "A clear identity and a site that explains the business in seconds." },
  { t: "Every channel looks different", b: "One system of type, color and layout that your team can apply." },
  { t: "Customers struggle to use your product", b: "Interfaces designed around the tasks people actually come to do." },
  { t: "Off-the-shelf software does not fit", b: "Custom tools shaped around how your team already works." },
];

/** What we are asked to fix, as four folded letters. Each opens as it comes up the screen, and the answer is inside. */
export function Letters() {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => onWay(Array.from(list.current!.children) as HTMLElement[], (n, at) => n.style.setProperty("--open", span(at, 0.12, 0.42).toFixed(4))), []);

  return (
    <section id="letters" aria-labelledby="letters-title" className={styles.letters}>
      <div className="container-x">
        <div data-stop="1.02 0.7" data-stop-small="1.01 0.6"><SplitHeading as="h2" id="letters-title" className="t-display max-w-[12ch]" text="What people" accent="write to us about." /></div>
        <ul ref={list} className={styles.list}>
          {LETTERS.map((l, i) => (
            <li key={l.t} data-stop={i % 2 ? "0.92 0.86" : "0.04 0.8"} data-stop-small={i === 3 ? "0.97 1.08" : i % 2 ? "0.88 1.07" : "0.12 1.07"}>
              <div className={styles.sheet}>
                <p className={styles.asked}>{l.t}.</p>
                <div className={styles.flap}>
                  <p className={styles.answer}>{l.b}</p>
                  <p className={styles.outside} aria-hidden>{l.t}.</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
