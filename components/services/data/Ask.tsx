"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { SplitHeading } from "@/components/motion";
import { makeMarbles } from "./marbles";
import { CHANNELS, DAYS, ORDERS, type Order } from "./orders";
import styles from "./Ask.module.css";

const VIEWS = [
  { id: "day", name: "Day", groups: DAYS, of: (o: Order) => o.day },
  { id: "from", name: "How it came in", groups: CHANNELS, of: (o: Order) => o.from },
  { id: "again", name: "Customer", groups: ["New", "Returning"], of: (o: Order) => (o.again ? 1 : 0) },
] as const;
const THROUGH = ["through the website", "in the shop", "by phone", "by email"];
const PLACE = ["The website", "The shop", "The phone", "The inbox"];

/** Sixty orders that answer questions. The sentence, the marbles and the table are all counted from the same list. */
export function Ask() {
  const [paid, setPaid] = useState(false);
  const [left, setLeft] = useState(false);
  const [by, setBy] = useState<(typeof VIEWS)[number]["id"]>("day");
  const [near, setNear] = useState<{ i: number; x: number; y: number } | null>(null);
  const view = VIEWS.find((v) => v.id === by)!;
  const { groups, of } = view;

  const { ok, rows, total } = useMemo(() => {
    const ok = ORDERS.map((o) => (!paid || o.paid) && (!left || o.left));
    const rows = groups.map((name, g) => ({ name, all: ORDERS.filter((o) => of(o) === g).length, yes: ORDERS.filter((o, i) => of(o) === g && ok[i]).length }));
    return { ok, rows, total: ok.filter(Boolean).length };
  }, [paid, left, groups, of]);

  const most = Math.max(...rows.map((r) => r.yes)), best = rows.map((r, i) => (r.yes === most ? i : -1)).filter((i) => i >= 0);
  const what = paid && left ? "are paid and have left" : paid ? "are paid" : left ? "have left" : "came in";
  const open = rows.map((r, i) => ({ i, miss: r.all - r.yes, all: r.all })).sort((a, b) => b.miss / b.all - a.miss / a.all)[0];
  const second =
    by === "day" ? (best.length > 1 ? `${best.map((i) => DAYS[i]).join(" and ")} were the strongest days, with ${most} each.` : `${DAYS[best[0]]} was the strongest day, with ${most}.`)
    : by === "from" ? (open.miss / open.all > 0.5 ? `${PLACE[open.i]} stands out: ${open.miss} of its ${open.all} orders ${paid ? "are not paid yet" : "are still here"}.` : `Most of them came ${best.map((i) => THROUGH[i]).join(" and ")}: ${most}.`)
    : `${rows[1].yes} of them are from people who had ordered before.`;
  const first = total === ORDERS.length ? `${total} orders came in this week.` : `${total} of ${ORDERS.length} orders ${what}.`;

  /* the marbles */
  const desk = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const table = useRef<{ M: ReturnType<typeof makeMarbles>; lay: (jump?: boolean) => void; over: number } | null>(null);
  const state = useRef({ ok, groups, of });
  useLayoutEffect(() => {
    state.current = { ok, groups, of };
    table.current?.lay();
  }, [ok, groups, of]);

  useEffect(() => {
    const box = desk.current!, cv = canvas.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const M = makeMarbles(cv, ORDERS.length);
    let raf = 0, last = 0, seen = false, w = 1, h = 1;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
      last = now;
      M.all.forEach((m, i) => { m.lift += ((i === me.over ? 1 : 0) - m.lift) * Math.min(1, dt * 14); });
      M.move(still ? 0 : dt, 80);
      M.clear();
      M.paint();
      const rest = M.still() && M.all.every((m, i) => Math.abs((i === me.over ? 1 : 0) - m.lift) < 0.01);
      raf = seen && !rest ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const lay = (jump = false) => {
      const { ok, groups, of } = state.current, n = groups.length, slot = w / n;
      const most = Math.max(...groups.map((_, g) => ORDERS.filter((o) => of(o) === g).length)), room = h - 58;
      // as many marbles side by side as makes them largest; the same for every column, so heights can be compared
      let lanes = 1, r = 0;
      for (let k = 1; k <= 8; k++) {
        const q = Math.min(room / (Math.ceil(most / k) * 2.12), (slot * 0.86) / (k * 2.12), 26);
        if (q > r + 0.2) { r = q; lanes = k; }
      }
      const put = groups.map(() => 0);
      const order = ORDERS.map((_, i) => i).sort((a, b) => Number(ok[b]) - Number(ok[a]) || a - b);
      for (const i of order) {
        const g = of(ORDERS[i]), at = put[g]++;
        const x = slot * (g + 0.5) + ((at % lanes) - (lanes - 1) / 2) * r * 2.12, y = h - 6 - r - Math.floor(at / lanes) * r * 2.12;
        M.aim(i, x, y, r, ok[i] ? 1 : 0, ok[i] ? 1 : 0.8);
      }
      groups.forEach((_, g) => box.style.setProperty(`--top-${g}`, `${(h - 6 - Math.ceil(put[g] / lanes) * r * 2.12).toFixed(1)}px`));
      if (jump) M.move(0);
      wake();
    };
    const me = { M, lay, over: -1 };
    table.current = me;
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; M.size(w, h); lay(true); };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
    io.observe(cv);
    const theme = new MutationObserver(wake);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); theme.disconnect(); table.current = null; };
  }, []);

  const point = (e: React.PointerEvent) => {
    const t = table.current, r = canvas.current!.getBoundingClientRect();
    if (!t) return;
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let hit = -1, far = 1e9;
    t.M.all.forEach((m, i) => { const d = Math.hypot(m.to.x - x, m.to.y - y); if (d < Math.max(24, m.to.r * 1.6) && d < far) { far = d; hit = i; } });
    if (e.type === "pointerleave") hit = -1;
    if (hit === t.over) return;
    t.over = hit;
    t.lay();
    setNear(hit < 0 ? null : { i: hit, x: t.M.all[hit].to.x, y: t.M.all[hit].to.y - t.M.all[hit].to.r });
  };
  const o = near && ORDERS[near.i];

  return (
    <section id="try" data-calm aria-labelledby="try-title" className={styles.ask}>
      <div className="container-x">
        <SplitHeading as="h2" id="try-title" className="t-display max-w-[13ch]" text="Change the question." accent="The answer follows." />
        <div className={styles.board}>
        <div className={styles.side}>
        <div className={styles.controls}>
          <fieldset>
            <legend>Count orders that</legend>
            {([["are paid", paid, setPaid], ["have left", left, setLeft]] as const).map(([t, v, set]) => (
              <label key={t}><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} /><span>{t}</span></label>
            ))}
          </fieldset>
          <fieldset>
            <legend>and show them by</legend>
            {VIEWS.map((v) => (
              <label key={v.id}><input type="radio" name="ask-by" checked={by === v.id} onChange={() => { setBy(v.id); setNear(null); }} /><span>{v.name}</span></label>
            ))}
          </fieldset>
        </div>
        <p className={styles.answer} aria-live="polite"><b>{first}</b> {second}</p>
        </div>
        <div ref={desk} className={styles.desk} style={{ ["--n" as string]: groups.length }}>
          <canvas ref={canvas} role="img" aria-label={`${first} ${rows.map((r) => `${r.name}: ${r.yes} of ${r.all}`).join(". ")}.`} onPointerMove={point} onPointerDown={point} onPointerLeave={point} />
          <ul aria-hidden>
            {rows.map((r, g) => (
              <li key={r.name} style={{ ["--y" as string]: `var(--top-${g}, 100%)` }}><b>{r.yes}{r.yes < r.all && <i> of {r.all}</i>}</b><span>{groups.length === 7 ? <>{r.name.slice(0, 3)}<i>{r.name.slice(3)}</i></> : r.name}</span></li>
            ))}
          </ul>
          {o && near && (
            <p className={styles.tip} style={{ left: near.x, top: near.y }} aria-hidden>
              <b>{DAYS[o.day]}, {CHANNELS[o.from].toLowerCase()}</b>
              {o.again ? "Returning customer" : "New customer"}. {o.paid ? "Paid" : "Not paid yet"}, {o.left ? "has left" : "still here"}.
            </p>
          )}
        </div>
        </div>
        <div className={styles.foot}>
          <details>
            <summary>The same as a table</summary>
            <table>
              <thead><tr><th scope="col">{view.name}</th><th scope="col">Counted</th><th scope="col">All</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td>{r.yes}</td><td>{r.all}</td></tr>)}</tbody>
            </table>
          </details>
          <p className="demo-label">Illustrative. The shop and its week are made up.</p>
        </div>
      </div>
    </section>
  );
}
