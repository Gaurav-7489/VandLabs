"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductPicture } from "@/lib/content";
import { layStrand } from "@/lib/strand";
import { Shot } from "@/components/products/Shot";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./Decision.module.css";

/**
 * What happens to a finding. The thread from the sheet runs on through the real cards of one decision.
 * At the second one it has to wait: it goes on when Noah's button is pressed, or when the reader does.
 */
export function Decision({ stations }: { stations: { id: string; title: string; body: string; pictures: { who?: string; picture: ProductPicture }[] }[] }) {
  const root = useRef<HTMLElement>(null);
  const thread = useRef<SVGPathElement>(null);
  const shade = useRef<SVGPathElement>(null);
  const said = useRef(false);
  const [yes, setYes] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const next = el.querySelector("[data-station=happens]")!;
    const cards = Array.from(el.querySelectorAll("[data-knot]"));
    return layStrand({
      root: el,
      paths: [thread.current!, shade.current!],
      open: () => {
        if (!said.current && next.getBoundingClientRect().top < window.innerHeight * 0.42) {
          said.current = true;
          setYes(true);
        }
        return said.current;
      },
      build: (box, w) => {
        const [offer, mia, noah, run, read, end] = cards.map(box);
        const from = document.querySelector("[data-thread-end]")?.getBoundingClientRect();
        const x0 = from && from.width ? from.left - el.getBoundingClientRect().left + from.width / 2 : w * 0.7;
        const fall = (x: number, y: number, X: number, Y: number) => ` C${x} ${y + (Y - y) * 0.55} ${X} ${Y - (Y - y) * 0.55} ${X} ${Y}`;
        const narrow = w < 900;
        // on a phone the thread keeps to the edge, beside the words, and only comes in for a card
        const edge = w - 9, at = (c: typeof offer) => (narrow ? c.r - 46 : c.cx);
        const over = (x: number, y: number, c: typeof offer) => (narrow ? fall(x, y, edge, y + 90) + ` V${c.y - 60}` + fall(edge, c.y - 60, at(c), c.y) : fall(x, y, at(c), c.y));
        let d = `M${x0} -2` + over(x0, 0, offer) + ` V${offer.b}` + over(at(offer), offer.b, mia);
        d += ` V${mia.b}` + fall(at(mia), mia.b, at(noah), noah.y) + ` V${noah.y + 60}`;
        const gate = d;
        d += ` V${noah.b}` + over(at(noah), noah.b, run) + ` V${run.b}` + fall(at(run), run.b, at(read), read.y) + ` V${read.b}` + over(at(read), read.b, end) + ` V${end.b + 34}`;
        // the work is done: a loop, and the thread is tied off
        d += ` c0 62 -84 84 -84 30 c0 -46 84 -40 84 26 v56`;
        return { d, gate };
      },
    });
  }, []);

  return (
    <section ref={root} id="decision" aria-label="From the finding to the finished job" className={styles.decision} data-ambient="0.5">
      <svg className={styles.thread} aria-hidden>
        <path ref={shade} className={styles.shade} />
        <path ref={thread} />
      </svg>
      {stations.map((s) => (
        <article key={s.id} data-station={s.id} className={`container-x ${styles.station} ${styles[s.id]}`}>
          <div className={styles.words}>
            <SplitHeading as="h2" className="t-display" text={s.title} />
            <Reveal as="p" delay={0.12} className="t-lead">{s.body}</Reveal>
          </div>
          <div className={styles.cards}>
            {s.pictures.map((c, i) => (
              <figure key={c.picture[0]} data-knot className={styles.card}>
                {c.who ? <figcaption aria-live={i ? "polite" : undefined}>{i && yes ? "Noah said yes" : c.who}</figcaption> : null}
                <div className={styles.face}>
                  <Shot piece={c.picture} sizes="(min-width: 900px) 500px, 88vw" />
                  {s.id === "approve" && i ? (
                    <button type="button" className={styles.yes} aria-label="Approve, as Noah" disabled={yes} onClick={() => { said.current = true; setYes(true); }} />
                  ) : null}
                </div>
              </figure>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}
