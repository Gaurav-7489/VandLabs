"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SplitHeading } from "@/components/motion";
import type { Service } from "@/lib/content";
import { saidLink } from "@/lib/said";
import styles from "./Wrong.module.css";

/* mixed, so that the answer is not given away by the order */
const ORDER = [6, 1, 12, 3, 9, 8, 14, 0, 4, 10, 7, 13, 2, 11, 5];
const lower = (t: string) => (/^(AI|Data and BI)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const COUNT = ["none", "one", "two", "three", "four", "all five"];

/** Fifteen things that go wrong in a business. Mark some, and a thread shows which of the five services they need. */
export function Wrong({ services }: { services: Pick<Service, "slug" | "short" | "proposition" | "problems">[] }) {
  const all = services.flatMap((s) => s.problems.map((text, at) => ({ id: `${s.slug}-${at}`, slug: s.slug, at, text })));
  const rows = ORDER.map((i) => all[i]);
  const [marked, setMarked] = useState<string[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const picks = rows.filter((r) => marked.includes(r.id));
  const needed = services.filter((s) => picks.some((p) => p.slug === s.slug));

  /* each thread runs from the end of its sentence to the service */
  useEffect(() => {
    const box = board.current!, art = svg.current!;
    const lay = () => {
      const o = box.getBoundingClientRect(), edge = box.querySelector("fieldset")!.getBoundingClientRect().right - o.left; // level until it has passed the other sentences
      art.setAttribute("viewBox", `0 0 ${o.width} ${o.height}`);
      art.querySelectorAll<SVGPathElement>("path").forEach((p) => {
        const a = box.querySelector(`[data-from="${p.dataset.id}"]`)?.getBoundingClientRect(), b = box.querySelector(`[data-to="${p.dataset.slug}"]`)?.getBoundingClientRect();
        if (!a || !b) return;
        const x = a.right - o.left + 10, y = a.top + a.height / 2 - o.top, X = b.left - o.left - 18, Y = b.top + b.height / 2 - o.top, turn = Math.max(x, edge - 20), m = (X - turn) * 0.55;
        p.setAttribute("d", `M${x} ${y}H${turn}C${turn + m} ${y} ${X - m} ${Y} ${X} ${Y}`);
      });
    };
    lay();
    const ro = new ResizeObserver(lay);
    ro.observe(box);
    const id = window.setTimeout(lay, 600); // the line under a chosen service has opened by then
    return () => { ro.disconnect(); window.clearTimeout(id); };
  }, [marked]);

  return (
    <section id="wrong" aria-labelledby="wrong-title" className={styles.wrong}>
      <div className="container-x">
        <SplitHeading as="h2" id="wrong-title" className="t-display max-w-[13ch]" text="Start with the problem," accent="not with the service." />
        <div ref={board} className={styles.board}>
          <svg ref={svg} className={styles.threads} aria-hidden>{picks.map((p) => <path key={p.id} data-id={p.id} data-slug={p.slug} pathLength={1} />)}</svg>
          <fieldset className={styles.list}>
            <legend>Mark what goes wrong today.</legend>
            {rows.map((r) => (
              <label key={r.id}>
                <input type="checkbox" checked={marked.includes(r.id)} onChange={(e) => setMarked((v) => (e.target.checked ? [...v, r.id] : v.filter((x) => x !== r.id)))} />
                <span data-from={r.id}>{r.text}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.answer}>
            <ul>
              {services.map((s) => (
                <li key={s.slug} data-on={needed.includes(s) ? "" : undefined}>
                  <Link href={`/services/${s.slug}`}><span data-to={s.slug}>{s.short}</span></Link>
                  <p><span>{s.proposition}</span></p>
                </li>
              ))}
            </ul>
            <div className={styles.end}>
              <p aria-live="polite">{needed.length ? `This needs ${COUNT[needed.length]} of the five: ${needed.map((s) => lower(s.short)).join(", ").replace(/, ([^,]*)$/, needed.length > 2 ? ", and $1" : " and $1")}.` : "Nothing marked yet."}</p>
              <Link href={saidLink(services, picks)} className="btn btn-primary">{needed.length ? "Start with this" : "Start a project"}</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
