"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fade, heights, mix, playScene, span } from "@/lib/scene";
import { Hand } from "./Hand";
import { Board, Follow, OrderCard } from "./Tool";
import styles from "./OrderScene.module.css";

const SCREENS = 4.7;
const TIMES = ["once", "twice", "three times", "four times", "five times"];
const FACTS = ["Harper Café", "24 boxes", "Friday"];

type Pose = [x: number, y: number, scale: number, turn: number];
/* where each thing lies before the story starts, as shares of the view */
const PILE = {
  wide: [[0.735, 0.27, 0.95, -5], [0.875, 0.53, 0.9, 4], [0.635, 0.52, 0.86, -3], [0.665, 0.8, 0.86, -8], [0.86, 0.83, 0.66, 7]] as Pose[],
  tall: [[0.38, 0.265, 0.56, -5], [0.69, 0.385, 0.58, 4], [0.25, 0.44, 0.56, -4], [0.85, 0.245, 0.46, 8], [0.56, 0.465, 0.36, -3]] as Pose[],
};
/* how large each is while it is the one being looked at */
const NEAR = { wide: [1.2, 1.28, 1.36, 1.42, 1.06], tall: [0.76, 0.86, 1, 1.2, 0.86] };
/* and where they stand when the order is taken out of them, around the middle */
const RING: Pose[] = [[-0.92, -0.72, 0.56, -7], [0.88, -0.66, 0.56, 6], [-1, 0.42, 0.56, 4], [0.98, 0.34, 0.6, 8], [0.06, 1.02, 0.44, -3]];
const FROM = 0.8, EACH = 0.36;

const Fact = ({ f, children }: { f: number; children: ReactNode }) => <b data-fact={f} style={{ "--f": f } as CSSProperties}><span>{children}</span></b>;

/** One order, met in five places, where somebody typed it each time. Then it is one record, and a tool grows around it. */
export function OrderScene({ children }: { children: ReactNode }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = track.current, view = stage.current;
    if (!el || !view) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setStep(2));
      return () => window.clearTimeout(t);
    }
    const all = (q: string) => Array.from(view.querySelectorAll<HTMLElement>(q));
    const [intro] = all("[data-intro]"), things = all("[data-thing]"), chips = all("[data-chip]"), says = all("[data-say]"), words = all("[data-times]"), [record] = all("[data-record]"), [tool] = all("[data-tool]");
    const thread = view.querySelector<SVGPathElement>("[data-thread]")!;
    const parts = all("[data-column], [data-follow] > *"), [red] = all("[data-red]"), fields = Array.from(record.querySelectorAll<HTMLElement>("[data-field]"));
    /** The middle of a part, measured inside the thing it belongs to. */
    const spot = (n: HTMLElement, root: HTMLElement) => {
      let x = n.offsetWidth / 2, y = n.offsetHeight / 2;
      for (let p: HTMLElement | null = n; p && p !== root; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; }
      return [x, y];
    };
    let w = 1, h = 1, k = 1, wide = true, px = 0, py = 0, mx = 0, my = 0, was = 0;
    let lay: Pose[] = PILE.wide;
    let sizes: number[][] = [], facts: number[][][] = [], aims: number[][] = [], R = 1, C = [0, 0], T = [0, 0, 1], slot = [0, 0, 1];
    const look = (e: PointerEvent) => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; };
    if (window.matchMedia("(hover: hover)").matches) view.addEventListener("pointermove", look, { passive: true });
    const stop = playScene({
      track: el,
      view,
      measure: (width, height) => {
        w = width;
        h = height;
        wide = w > h;
        k = wide ? Math.min(w / 1440, h / 860) : Math.min(w / 390, h / 780, 1.7);
        sizes = things.map((t) => [t.offsetWidth, t.offsetHeight]);
        lay = wide ? PILE.wide : PILE.tall;
        const at = heights(view);
        if (!wide) {
          // the pile lies free between the breadcrumbs and the title
          const reach = lay.map(([, y, s], i) => [y * h - sizes[i][1] * s * k * 0.54, y * h + sizes[i][1] * s * k * 0.54]);
          const top = Math.min(...reach.map((r) => r[0])), end = Math.max(...reach.map((r) => r[1])), fit = Math.min(1, (at.title - at.crumbs - 12) / (end - top));
          lay = lay.map(([x, y, s, r]) => [x, ((at.title + at.crumbs) / 2 + (y * h - (top + end) / 2) * fit) / h, s * fit, r]);
        }
        facts = things.map((t) => Array.from(t.querySelectorAll<HTMLElement>("[data-fact]")).map((b) => spot(b, t)));
        R = (wide ? 400 : 270) * k;
        record.style.width = `${R}px`;
        aims = fields.map((f) => spot(f, record));
        C = wide ? [w * 0.67, h * 0.45] : [w * 0.5, h * 0.36];
        const tw = tool.offsetWidth, th = tool.offsetHeight, ts = Math.min(1, (wide ? h * 0.82 : Math.min(h * 0.6, at.each[2] - h * 0.07 - 14)) / th);
        T = wide ? [w * 0.955 - tw * ts, (h - th * ts) / 2, ts] : [(w - tw * ts) / 2, h * 0.07, ts];
        const [sx, sy] = spot(red, tool);
        slot = [T[0] + sx * ts, T[1] + sy * ts, (red.offsetWidth * ts) / R];
      },
      draw: (at, dt) => {
        const u = at * SCREENS;
        px += (mx - px) * Math.min(1, dt * 3);
        py += (my - py) * Math.min(1, dt * 3);
        const out = span(u, 0.14, 0.44);
        fade(intro, 1 - out);
        intro.style.transform = `translateY(${(-out * h * 0.08).toFixed(1)}px)`;

        // the five things: a pile, then beads on the red thread, then a ring that is emptied
        const road = span(u, 0.3, FROM), ring = span(u, FROM + 5 * EACH - 0.2, FROM + 5 * EACH + 0.18), gone = span(u, 2.95, 3.25);
        let p = 0;
        for (let i = 1; i < 5; i++) p += span(u, FROM + i * EACH - 0.2, FROM + i * EACH);
        const gap = w * (wide ? 0.42 : 0.98), near = wide ? NEAR.wide : NEAR.tall;
        const poses = things.map((n, i) => {
          const d = i - p, far = Math.min(1, Math.abs(d)), [ax, ay, as, ar] = lay[i], [rx, ry, rs, rr] = RING[i];
          const deep = 0.6 + (i % 3) * 0.45;
          let x = mix(w * ax - px * 26 * deep, w * (wide ? 0.68 : 0.5) + d * gap, road);
          let y = mix(h * ay - py * 20 * deep, h * (wide ? 0.42 : 0.355) + (i % 2 ? 1 : -1) * h * 0.06 * far, road);
          let s = mix(as * k, near[i] * k * mix(1, 0.7, far), road), r = mix(ar, (i % 2 ? 1.6 : -1.6) + d * 5, road);
          x = mix(x, C[0] + rx * (wide ? w * 0.245 : w * 0.34), ring);
          y = mix(y, C[1] + ry * h * (wide ? 0.33 : 0.25), ring);
          s = mix(s, rs * k * (wide ? 1 : 0.62), ring);
          r = mix(r, rr, ring);
          x += (x - C[0]) * gone * 0.3;
          y += (y - C[1]) * gone * 0.3;
          n.style.transform = `translate(${(x - sizes[i][0] / 2).toFixed(1)}px,${(y - sizes[i][1] / 2).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
          n.style.opacity = (1 - gone).toFixed(3);
          n.style.setProperty("--veil", (1 - mix(1, mix(1, 0.3, far), road * (1 - ring)) * mix(1, 0.7, ring)).toFixed(3)); // it steps back without letting the thread shine through
          n.style.setProperty("--lit", span(u, FROM + i * EACH - 0.07, FROM + i * EACH + 0.1).toFixed(3));
          return [x, y, s, (r * Math.PI) / 180];
        });
        const bead = poses.map(([x, y]) => [x, y]);
        bead.unshift([bead[0][0] - gap, bead[0][1] + h * 0.16]);
        thread.setAttribute("d", bead.reduce((d, [x, y], i) => (i ? `${d}C${(bead[i - 1][0] + gap * 0.5).toFixed(1)} ${bead[i - 1][1].toFixed(1)} ${(x - gap * 0.5).toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`), ""));
        thread.style.strokeDashoffset = (5 - span(u, FROM - 0.3, FROM - 0.04) - p).toFixed(3);
        thread.style.opacity = (1 - ring).toFixed(3);

        // the three facts leave all five of them and land on one card
        let landed = 0;
        const land = [0, 0, 0];
        chips.forEach((n, i) => {
          const o = Math.floor(i / 3), f = i % 3, a = 2.72 + o * 0.05 + f * 0.035, t = span(u, a, a + 0.3);
          const [x, y, s, r] = poses[o], lx = (facts[o][f][0] - sizes[o][0] / 2) * s, ly = (facts[o][f][1] - sizes[o][1] / 2) * s;
          const sx = x + lx * Math.cos(r) - ly * Math.sin(r), sy = y + lx * Math.sin(r) + ly * Math.cos(r);
          const ex = C[0] - R / 2 + aims[f][0], ey = C[1] - record.offsetHeight / 2 + aims[f][1];
          const up = Math.sin(t * Math.PI) * h * 0.07 * (o % 2 ? 1 : -1);
          n.style.transform = `translate(${mix(sx, ex, t).toFixed(1)}px,${(mix(sy, ey, t) + up).toFixed(1)}px) translate(-50%,-50%) scale(${mix(Math.max(0.6, s * 0.9), k * 1.05, t).toFixed(3)})`;
          n.style.opacity = (span(u, 2.6, 2.68) * (1 - span(t, 0.86, 1))).toFixed(3);
          landed += t / 15;
          land[f] = Math.max(land[f], span(t, 0.8, 1));
        });
        const born = span(u, 2.62, 2.82), g = span(u, 3.3, 3.72), here = u < 3.72;
        record.style.opacity = here ? born.toFixed(3) : "0";
        const rs = mix(mix(0.86, 1, landed), slot[2], g);
        record.style.transform = `translate(${(mix(C[0], slot[0], g) - R / 2).toFixed(1)}px,${(mix(C[1], slot[1], g) - record.offsetHeight / 2).toFixed(1)}px) scale(${rs.toFixed(4)})`;
        fields.forEach((f, i) => { f.style.opacity = land[i].toFixed(3); });

        // the tool
        tool.style.transform = `translate(${T[0].toFixed(1)}px,${T[1].toFixed(1)}px) scale(${T[2].toFixed(4)})`;
        tool.style.visibility = u > 3.25 ? "visible" : "hidden";
        red.style.opacity = here ? "0" : "1";
        parts.forEach((n, i) => {
          const a = 3.32 + i * 0.055, c = span(u, a, a + 0.3);
          n.style.opacity = c.toFixed(3);
          n.style.transform = `translateY(${((1 - c) * 44).toFixed(1)}px)`;
        });
        const want = u < 4.02 ? 0 : u < 4.3 ? 1 : 2;
        if (want !== was) setStep((was = want));

        // the words
        const at0 = [[FROM - 0.12, 2.5], [2.78, 3.24], [3.38, 9]];
        says.forEach((n, i) => {
          const come = span(u, at0[i][0], at0[i][0] + 0.16), go = span(u, at0[i][1], at0[i][1] + 0.14);
          fade(n, come * (1 - go));
          n.style.transform = `translateY(${((1 - come) * 34 - go * 26).toFixed(1)}px)`;
        });
        words.forEach((n, i) => {
          const d = i - p;
          n.style.transform = `translateY(${(d * 105).toFixed(1)}%)`;
          n.style.opacity = Math.max(0, 1 - Math.abs(d) * 1.6).toFixed(3);
        });
      },
      top: 0.22,
      watch: things,
    });
    return () => {
      stop();
      view.removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <section ref={track} data-hero data-calm data-pin="" aria-labelledby="page-title" className={styles.track} style={{ ["--screens" as string]: SCREENS }}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.things} aria-hidden>
          <svg className={styles.thread}><path data-thread strokeDasharray={5} pathLength={5} /></svg>
          <div data-thing className={`${styles.thing} ${styles.sheet}`}>
            <p>orders_final_v3</p>
            <div>
              {[["Mill Street Deli", "12", "Thu"], null, ["Corner Bar", "8", "Thu"], ["Rosa’s Kitchen", "40", "Wed"]].map((row, i) => (
                <div key={i}>
                  <i>{i + 14}</i>
                  {row ? row.map((c) => <span key={c}>{c}</span>) : <><span><Fact f={0}>Harper Café</Fact></span><span><Fact f={1}>24</Fact></span><span><Fact f={2}>Fri</Fact></span></>}
                </div>
              ))}
            </div>
          </div>
          <div data-thing className={`${styles.thing} ${styles.mail}`}>
            <p><u>S</u><span>Sam Reed, <Fact f={0}>Harper Café</Fact><small>to orders</small></span></p>
            <p>Hi, could we get <Fact f={1}>24 boxes</Fact> by <Fact f={2}>Friday</Fact>?<br />Thanks, Sam</p>
          </div>
          <div data-thing className={`${styles.thing} ${styles.chat}`}>
            <p><Fact f={0}>Harper Café</Fact> called again. <Fact f={1}>24 boxes</Fact>, for <Fact f={2}>Friday</Fact>.</p>
            <p>Which list is that on?</p>
          </div>
          <div data-thing className={`${styles.thing} ${styles.note}`}>
            <Fact f={0}><Hand word="harper" /></Fact>
            <Fact f={1}><Hand word="boxes" /></Fact>
            <Fact f={2}><Hand word="friday" /></Fact>
          </div>
          <div data-thing className={`${styles.thing} ${styles.form}`}>
            <h4>Delivery note</h4>
            <p><small>For</small><Fact f={0}><Hand word="harper" /></Fact></p>
            <p><small>Boxes</small><Fact f={1}><Hand word="n24" /></Fact></p>
            <p><small>Day</small><Fact f={2}><Hand word="fri" /></Fact></p>
            <p><small>Signed</small><Hand word="sam" className={styles.sign} /></p>
          </div>
          {[0, 1, 2, 3, 4].flatMap((o) => FACTS.map((t, f) => <i key={`${o}-${f}`} data-chip className={styles.chip}>{t}</i>))}
          <div data-record className={styles.record}><OrderCard /></div>
        </div>
        <div data-tool className={styles.tool} aria-hidden inert>
          <Board step={step} />
          <Follow step={step} quiet />
        </div>
        <div data-intro className={styles.intro}>{children}</div>
        <div className={styles.says}>
          <h2 data-say className="t-display">
            One order,{" "}<br />typed <span className="sr-only">five times.</span>
            <span className={styles.times} aria-hidden>{TIMES.map((t) => <i key={t} data-times>{t}.</i>)}</span>
          </h2>
          <h2 data-say className="t-display">Now it is <span className="text-accent">one record.</span></h2>
          <div data-say>
            <h2 className="t-display">Then the tool grows around it.</h2>
            <p className="t-lead mt-4 max-w-[26ch]">Everyone sees the same order, and nobody types it again.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
