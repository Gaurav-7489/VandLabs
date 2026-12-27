"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";
import { mix, span } from "@/lib/scene";
import styles from "./GlobalPresence.module.css";

const PLACES = [
  { place: "Newark, Delaware", city: "Newark", zone: "America/New_York", note: "Our studio" },
  { place: "Kerala, India", city: "Kerala", zone: "Asia/Kolkata", note: "Our clients" },
];
const LIGHTS = ["night", "dawn", "morning", "noon", "dusk"] as const;
/** The light of an hour: the five pictures of the street, and the hours at which each stands alone. */
const DAY: [hour: number, light: number][] = [[0, 0], [4.8, 0], [6.4, 1], [8.8, 2], [12, 3], [15.8, 3], [18.4, 4], [20.4, 0], [24, 0]];

const wrap = (h: number) => ((h % 24) + 24) % 24;
const clock = (h: number) => {
  const m = Math.round(wrap(h) * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const awake = (h: number) => wrap(h) >= 7 && wrap(h) < 22;

/** How far a zone is ahead of UTC at this moment, in hours. */
function ahead(zone: string, now: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(now).map((x) => [x.type, Number(x.value)]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(now.getTime() / 60000) * 60000) / 60000) / 60;
}

function say(a: number, b: number) {
  if (awake(a) && awake(b)) return "Both places are awake.";
  if (!awake(a) && !awake(b)) return "Both places are asleep.";
  return `${PLACES[awake(a) ? 1 : 0].city} is asleep.`;
}

/**
 * One street, twice, with a whole day lying across it: every upright line of the picture has the light of
 * its own hour, and the red one in the middle is now. Dragging pulls the day through both places at once.
 */
function useDays(root: React.RefObject<HTMLDivElement | null>, still: boolean) {
  const [state, setState] = useState<{ moved: boolean; words: string; times: string[] }>({ moved: false, words: "", times: ["", ""] });
  const act = useRef<{ to: (shift: number) => void; by: (hours: number) => void }>({ to: () => {}, by: () => {} });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const strips = Array.from(el.querySelectorAll<HTMLElement>("[data-strip]"));
    const canvases = strips.map((s) => s.querySelector("canvas")!), pens = canvases.map((c) => c.getContext("2d"));
    const digits = Array.from(el.querySelectorAll<HTMLElement>("[data-time]"));
    const scales = Array.from(el.querySelectorAll<HTMLElement>("[data-hours]"));
    const offs = PLACES.map((p) => ahead(p.zone, new Date()));
    const pictures: HTMLImageElement[] = [];
    let ready = false, seen = false, raf = 0, last = 0, wide = 1;
    // shift: how far the shown hour is from the real one. Until somebody moves it, the scroll brings the day in
    let shift = still ? 0 : -9, want = shift, held = false, touched = false, key = "";

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      wide = el.clientWidth;
      canvases.forEach((c, i) => {
        c.width = Math.round(strips[i].clientWidth * dpr);
        c.height = Math.round(strips[i].clientHeight * dpr);
      });
      key = "";
      ask();
    };
    const hours = () => {
      const now = Date.now() / 3600000;
      return offs.map((o) => now + o + shift);
    };
    // each picture is laid down with the strength it has at every hour; together they always make one whole
    const layer = document.createElement("canvas"), brush = layer.getContext("2d");
    const paint = (i: number, hour: number) => {
      const pen = pens[i], { width: w, height: h } = canvases[i], pic = pictures[0];
      if (!pen || !brush || !ready || !w) return;
      if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
      const k = Math.max(w / pic.naturalWidth, h / pic.naturalHeight), sw = w / k, sh = h / k;
      const from = wrap(hour) - 12;
      pen.globalCompositeOperation = "copy";
      pictures.forEach((p, light) => {
        const g = brush.createLinearGradient(0, 0, w, 0);
        const mark = (x: number, a: number) => g.addColorStop(x, `rgba(0,0,0,${a.toFixed(3)})`);
        let x0 = -9, a0 = 0;
        for (let day = -24; day <= 24; day += 24) for (const [at, l] of DAY) {
          const x = (at + day - from) / 24, a = l === light ? 1 : 0;
          if (x0 < 0 && x > 0) mark(0, mix(a0, a, -x0 / (x - x0)));
          if (x >= 0 && x <= 1) mark(x, a);
          if (x0 < 1 && x > 1) mark(1, mix(a0, a, (1 - x0) / (x - x0)));
          x0 = x;
          a0 = a;
        }
        brush.globalCompositeOperation = "copy";
        brush.fillStyle = g;
        brush.fillRect(0, 0, w, h);
        brush.globalCompositeOperation = "source-in";
        brush.drawImage(p, (p.naturalWidth - sw) / 2, (p.naturalHeight - sh) * 0.62, sw, sh, 0, 0, w, h);
        pen.drawImage(layer, 0, 0);
        pen.globalCompositeOperation = "lighter";
      });
    };
    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!touched && !still) {
        const r = el.getBoundingClientRect(), come = span(window.innerHeight - r.top, window.innerHeight * 0.15, Math.min(window.innerHeight, r.height) * 1.02);
        want = mix(-9, 0, 1 - (1 - come) ** 2);
      }
      shift = held || still ? want : shift + (want - shift) * (1 - Math.exp(-dt * 5));
      if (Math.abs(want - shift) < 0.004) shift = want;
      const at = hours(), sign = at.map((h) => Math.round(wrap(h) * 60)).join();
      if (sign !== key) {
        key = sign;
        at.forEach((h, i) => {
          paint(i, h);
          digits[i].textContent = clock(h);
          // three days of figures lie on the scale, so there is always one under either edge
          scales[i].style.transform = `translate3d(${(wide * (0.5 - (24 + wrap(h)) / 24)).toFixed(1)}px,0,0)`;
        });
      }
      const next = { moved: touched && Math.abs(want) > 0.04, words: say(at[0], at[1]), times: at.map(clock) };
      setState((s) => (s.moved === next.moved && s.words === next.words && (held || shift !== want || s.times.join() === next.times.join()) ? s : next));
      if (seen && (held || shift !== want)) ask();
    };
    function ask() { if (!raf) raf = requestAnimationFrame(draw); }

    act.current = {
      to: (s) => { touched = true; shift = shift > 12 ? shift - 24 : shift < -12 ? shift + 24 : shift; want = s; ask(); },
      by: (h) => { touched = true; want += h; ask(); },
    };

    let from = 0, base = 0;
    const down = (e: PointerEvent) => {
      if (e.button || (e.target as HTMLElement).closest("button")) return;
      touched = held = true;
      from = e.clientX;
      base = want = shift;
      el.setPointerCapture(e.pointerId);
      el.dataset.held = "";
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      // in steps of five minutes, so that the figures can be read
      want = Math.round((base - ((e.clientX - from) / wide) * 24) * 12) / 12;
      ask();
    };
    const up = () => { held = false; delete el.dataset.held; ask(); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const load = () => {
      if (pictures.length) return;
      LIGHTS.forEach((l) => { const p = new window.Image(); p.src = `/images/day/${l}.webp`; pictures.push(p); });
      Promise.all(pictures.map((p) => p.decode())).then(() => { ready = true; key = ""; el.dataset.ready = ""; ask(); }, () => {});
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: "900px" });
    near.observe(el);
    const here = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) ask(); }, { rootMargin: "60px" });
    here.observe(el);
    const size = new ResizeObserver(fit);
    size.observe(el);
    const roll = () => { if (seen) ask(); };
    window.addEventListener("scroll", roll, { passive: true });
    const tick = window.setInterval(ask, 10_000);
    fit();
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(tick);
      near.disconnect();
      here.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", roll);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [root, still]);

  return [state, act] as const;
}

/**
 * Follows the globe flight: the human side of working across time zones. The two places lie one over the
 * other with the same hour in the middle, and beside them, who you actually talk to.
 */
export function GlobalPresence() {
  const reduced = useReducedMotion();
  const days = useRef<HTMLDivElement>(null);
  const [{ moved, words, times }, act] = useDays(days, reduced);

  return (
    <section data-scene="wave" data-ambient="0.8" aria-labelledby="presence-title" className="pt-24 md:pt-36">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-6">
        <div className="lg:col-span-6">
          <h2 id="presence-title" className="t-section" data-reveal>
            One team, two time zones.
          </h2>
          <p className="t-lead mt-6 max-w-[42ch] text-mute" data-reveal>
            The studio is in Newark, Delaware; our clients so far are in Kerala, India. Projects run on shared documents, regular calls and a working overlap
            each day.
          </p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8" data-reveal>
          <p className="text-[20px] font-medium leading-snug tracking-[-0.02em]">You work directly with the people designing and building your project.</p>
          <p className="mt-2 text-[17px] leading-[1.5] text-mute">
            The team you speak to in the first conversation is the team that designs, builds and launches the work.
          </p>
        </div>
      </div>

      <div ref={days} className={styles.days}>
        <input
          type="range"
          className={styles.range}
          min={-12}
          max={12}
          step={0.25}
          value={0}
          aria-label="Move the time in both places"
          aria-valuetext={times[0] ? `${times[0]} in Newark, ${times[1]} in Kerala` : undefined}
          // it always stands in the middle: a screen reader on a phone moves it by steps, and the time follows
          onChange={(e) => act.current.by(Number(e.target.value))}
          onKeyDown={(e) => {
            const by = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageUp: 3, PageDown: -3 }[e.key];
            if (by) act.current.by(by);
            else if (e.key === "Home") act.current.to(0);
            else return;
            e.preventDefault();
          }}
        />
        {PLACES.map((p, i) => (
          <div key={p.zone} data-strip className={styles.strip}>
            <Image src={`/images/day/${i ? "night" : "noon"}.webp`} alt="" fill sizes="100vw" loading="lazy" draggable={false} className={styles.street} />
            <canvas data-flat aria-hidden />
          </div>
        ))}
        <div className={styles.between}>
          {PLACES.map((p) => (
            <div key={p.zone} className={styles.now}>
              <p>{p.place}</p>
              <time data-time className={styles.time} suppressHydrationWarning>--:--</time>
              <p className={styles.note}>{p.note}, local time</p>
            </div>
          ))}
          {PLACES.map((p) => (
            <div key={p.city} className={styles.scale} aria-hidden>
              <div data-hours>{Array.from({ length: 25 }, (_, i) => <span key={i} style={{ left: `${(i / 24) * 100}%` }}>{(i * 3) % 24}</span>)}</div>
            </div>
          ))}
        </div>
        <span className={styles.line} aria-hidden />
      </div>

      <div className={`container-x ${styles.below}`}>
        <p aria-live="polite">{words}</p>
        <p className="text-soft">One illustrated street, with a whole day lying across it. Drag it to move the time.</p>
        <button type="button" className={styles.back} data-shown={moved ? "" : undefined} tabIndex={moved ? 0 : -1} aria-hidden={moved ? undefined : true} onClick={() => act.current.to(0)}>Back to now</button>
      </div>
    </section>
  );
}
