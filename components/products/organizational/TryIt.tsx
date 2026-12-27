"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { findRisks } from "@/lib/products-rules";
import { TODAY } from "@/lib/sample-sheet";
import { clamp, ease, mix } from "@/lib/scene";
import { Switch } from "@/components/products/Switch";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./TryIt.module.css";

const FROM = -10, TO = 24, AHEAD = 14; // days around today; the rules look 14 days ahead
const share = (d: number) => (d - FROM) / (TO - FROM);
const date = (d: number) => new Date(Date.parse(`${TODAY}T00:00:00Z`) + d * 86_400_000);
const iso = (d: number) => date(d).toISOString().slice(0, 10);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const long = (d: number) => `${date(d).getUTCDate()} ${MONTHS[date(d).getUTCMonth()]}`;
const short = (d: number) => `${date(d).getUTCDate()} ${MONTHS[date(d).getUTCMonth()].slice(0, 3)}`;

const ROWS = [
  { key: "C-1", title: "Deliver Acme integration", says: "Promised to Acme Ltd" },
  { key: "T-1", title: "Finish API adapter", says: "It waits for this", owner: "Dev Rao" },
  { key: "T-2", title: "Test it with real orders", says: "And for this", owner: "Sam Lee" },
];
const FINE = 2, LATE = -4;

/**
 * Three rows of a sheet as three dates on a line, each of which can be moved. The product's own rules run
 * on them and answer beside them. The strings show what waits for what, and pull tight when it goes wrong.
 */
export function TryIt() {
  const [days, setDays] = useState([5, FINE, 3]);
  const [done, setDone] = useState([false, false, false]);
  const [owned, setOwned] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const strings = useRef<(SVGPathElement | null)[]>([]);
  const goal = useRef(days);
  const tight = useRef([0, 0, 0]);
  const wake = useRef(() => {});
  const touched = useRef(false);

  const found = useMemo(
    () => findRisks(
      [{ key: "C-1", title: ROWS[0].title, customer: "Acme Ltd", owner: owned ? "Priya Shah" : undefined, due: iso(days[0]), status: "open", dependsOn: ["T-1", "T-2"] }],
      [1, 2].map((i) => ({ key: ROWS[i].key, title: ROWS[i].title, owner: ROWS[i].owner, due: iso(days[i]), status: done[i] ? "done" : "in_progress" })),
      TODAY,
    ),
    [days, done, owned],
  );
  const blocked = found.find((f) => f.rule === "blocked")?.evidence ?? [];
  const move = (i: number, d: number) => setDays((v) => v.map((x, n) => (n === i ? d : x)));

  useEffect(() => {
    goal.current = days;
    tight.current = ROWS.map((r, i) => (blocked.includes(r.key) ? 1 : done[i] ? -1 : 0));
    wake.current();
  });

  useEffect(() => {
    const st = stage.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = goal.current.slice(), pull = [0, 0, 0], hum = [9, 9, 9], was = [0, 0, 0];
    let raf = 0, last = 0, travel = 1, half = 1, ys: number[] = [];
    const place = () => {
      const x = at.map((d) => share(d) * travel + half);
      tags.current.forEach((t, i) => { t!.style.transform = `translate3d(${x[i] - half}px,0,0)`; });
      for (const i of [1, 2]) {
        const y0 = ys[0] + 20, y1 = ys[i] - 20, dx = x[i] - x[0], dy = y1 - y0;
        const loose = 1 - pull[i], wave = Math.sin(hum[i] * 46) * Math.exp(-hum[i] * 5) * 15;
        strings.current[i]!.setAttribute("d", `M${x[0]} ${y0} C${mix(x[0] + dx / 3, x[0] + dx * 0.04, loose) + wave} ${mix(y0 + dy / 3, y1 + 12, loose)} ${mix(x[0] + (dx * 2) / 3, x[0] + dx * 0.72, loose) - wave} ${mix(y0 + (dy * 2) / 3, y1 + 34, loose)} ${x[i]} ${y1}`);
      }
    };
    const size = () => {
      if (!st.isConnected) return; // the reader has just left the page
      const o = st.getBoundingClientRect().top;
      half = tags.current[0]!.offsetWidth / 2;
      travel = st.clientWidth - half * 2;
      ys = tags.current.map((t) => { const r = t!.parentElement!.getBoundingClientRect(); return r.top - o + r.height / 2; });
      place();
    };
    const frame = (now: number) => {
      if (!st.isConnected) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      let rest = true;
      for (const i of [0, 1, 2]) {
        const gap = goal.current[i] - at[i], to = tight.current[i] === 1 ? 1 : 0;
        at[i] = still || Math.abs(gap) < 0.004 ? goal.current[i] : at[i] + gap * (1 - Math.exp(-dt * 14));
        if (to === 1 && was[i] !== 1 && !still) hum[i] = 0;
        was[i] = to;
        pull[i] = still ? to : pull[i] + (to - pull[i]) * (1 - Math.exp(-dt * 11));
        hum[i] += dt;
        if (Math.abs(goal.current[i] - at[i]) > 0.004 || Math.abs(to - pull[i]) > 0.004 || hum[i] < 1.4) rest = false;
      }
      place();
      raf = rest ? 0 : requestAnimationFrame(frame);
      if (rest) last = 0;
    };
    wake.current = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(size);
    ro.observe(st);
    size();
    st.dataset.ready = "1";

    // the first time it is seen, one date slips by itself, so that it is clear what happens
    let show = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const from = performance.now();
      const run = (now: number) => {
        if (touched.current) return;
        const p = still ? 1 : clamp((now - from - 900) / 1900);
        move(1, Math.round(mix(FINE, LATE, ease(p))));
        if (p < 1) show = requestAnimationFrame(run);
      };
      show = requestAnimationFrame(run);
    }, { threshold: 0.7 });
    io.observe(st);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(show);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const quiet = days[0] > AHEAD ? "The promise is more than 14 days away. The rules wait until it is closer." : "The promise is not late, it has an owner, and nothing it waits for is late.";

  return (
    <section id="try" aria-labelledby="try-title" className={styles.try} data-ambient="0.3">
      <div className={`container-x ${styles.words}`}>
        <SplitHeading as="h2" id="try-title" className="t-display" text="Move a date." />
        <Reveal as="p" delay={0.12} className="t-lead">
          Three rows of a sheet, and it is {long(0)}. The rules answer here on this page, and nothing you change is sent anywhere.
        </Reveal>
      </div>
      <div className={`container-x ${styles.desk}`}>
        <div ref={stage} className={styles.stage}>
          <div className={styles.scale} aria-hidden>
            <span className={styles.ahead} style={{ left: `${share(0) * 100}%`, width: `${(AHEAD / (TO - FROM)) * 100}%` }} />
            <span className={styles.today} style={{ left: `${share(0) * 100}%` }}>{short(0)}</span>
            <span className={styles.until} style={{ left: `${share(AHEAD) * 100}%` }}>{AHEAD} days on</span>
          </div>
          <svg className={styles.strings} aria-hidden>
            {[1, 2].map((i) => <path key={i} ref={(e) => { strings.current[i] = e; }} data-state={blocked.includes(ROWS[i].key) ? "tight" : done[i] ? "done" : "loose"} />)}
          </svg>
          {ROWS.map((r, i) => (
            <div key={r.key} className={styles.row}>
              <div className={styles.label}>
                <p>
                  <span>{r.says}</span>{" "}
                  <b>{r.title}</b>
                </p>
                {i ? (
                  <Switch on={done[i]} set={(on) => { touched.current = true; setDone((v) => v.map((x, n) => (n === i ? on : x))); }}>Done</Switch>
                ) : (
                  <Switch on={owned} set={(on) => { touched.current = true; setOwned(on); }}>Has an owner</Switch>
                )}
              </div>
              <div className={styles.lane} data-late={(i ? blocked.includes(r.key) : found.some((f) => f.rule === "overdue")) || undefined} data-done={(i > 0 && done[i]) || undefined}>
                <input
                  type="range" min={FROM} max={TO} step={1} value={days[i]} className={styles.range} aria-label={`${r.title}: due date`} aria-valuetext={long(days[i])}
                  onPointerDown={() => { touched.current = true; }}
                  onChange={(e) => { touched.current = true; move(i, Number(e.target.value)); }}
                />
                <span ref={(e) => { tags.current[i] = e; }} className={styles.tag} aria-hidden>{short(days[i])}</span>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.answer} aria-live="polite">
          {found.length ? found.map((f) => (
            <div key={f.rule} className={styles.finding} data-high={f.severity === "high" || undefined}>
              <p>{f.severity === "high" ? "High" : "Medium"}</p>
              <h3>{f.title}</h3>
              <p>{f.summary}</p>
              <p>{f.step}</p>
            </div>
          )) : (
            <div key="none" className={styles.finding}>
              <p>All clear</p>
              <h3>Nothing to report</h3>
              <p>{quiet}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
