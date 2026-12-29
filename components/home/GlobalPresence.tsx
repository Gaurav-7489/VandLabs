"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";
import { loadPicture, nextFrame, sizeOf } from "@/lib/pictures";
import { mix, span } from "@/lib/scene";
import styles from "./GlobalPresence.module.css";

const PLACES = [
  { place: "Newark, Delaware", city: "Newark", zone: "America/New_York", note: "Our studio" },
  { place: "Dubai", city: "Dubai", zone: "Asia/Dubai", note: "United Arab Emirates" },
];
/**
 * The light of an hour. Night lies under everything; over it comes one picture of the street after the other: the hour
 * at which it begins to show, at which it is all there, at which it begins to go, and at which it is gone. One that
 * lies under the next one can go at once.
 */
const LIGHTS: [name: string, from: number, full: number, until: number, gone: number][] = [
  ["dawn", 4.8, 6.4, 8.8, 8.8],
  ["morning", 6.4, 8.8, 12, 12],
  ["noon", 8.8, 12, 18.4, 18.4],
  ["dusk", 15.8, 18.4, 18.4, 20.4],
];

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
    const canvases = strips.map((s) => s.querySelector("canvas")!), pens = canvases.map((c) => c.getContext("2d", { alpha: false }));
    const digits = Array.from(el.querySelectorAll<HTMLElement>("[data-time]"));
    const scales = Array.from(el.querySelectorAll<HTMLElement>("[data-hours]"));
    const offs = PLACES.map((p) => ahead(p.zone, new Date()));
    /** The street at night and in every light, cut and scaled for the strips. */
    let cut: HTMLCanvasElement[] = [];
    let near = false, seen = false, over = false, raf = 0, last = 0, wide = 1, turn = 0, later = 0;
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
      // while the window is being resized, what is there is stretched
      window.clearTimeout(later);
      later = window.setTimeout(cutAll, cut.length ? 250 : 0);
    };
    /** Cuts the pictures, one to a frame, so that afterwards a frame only has to lay them down. The large ones are not kept. */
    const cutAll = async () => {
      const mine = ++turn, { width: w, height: h } = canvases[0], next: HTMLCanvasElement[] = [];
      if (!near || !w || !h || (cut[0]?.width === w && cut[0].height === h)) return;
      const pictures = await Promise.all(["night", ...LIGHTS.map(([name]) => name)].map((name) => loadPicture(`/images/day/${name}.webp`))).catch(() => []);
      for (const p of pictures) {
        if (over || mine !== turn) return;
        const { w: pw, h: ph } = sizeOf(p), k = Math.max(w / pw, h / ph), c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        if (g) g.imageSmoothingQuality = "high"; // on a phone it is a fifth of its size
        g?.drawImage(p, (pw - w / k) / 2, (ph - h / k) * 0.62, w / k, h / k, 0, 0, w, h);
        if ("close" in p) p.close();
        next.push(c);
        await nextFrame();
      }
      if (!next.length || over || mine !== turn) return;
      cut = next;
      key = "";
      el.dataset.ready = "";
      ask();
    };
    const hours = () => {
      const now = Date.now() / 3600000;
      return offs.map((o) => now + o + shift);
    };
    // night is laid down first, and over it the lights of the day, each only where it shows
    const layer = document.createElement("canvas"), brush = layer.getContext("2d");
    const paint = (i: number, hour: number) => {
      const pen = pens[i], { width: w, height: h } = canvases[i], from = wrap(hour) - 12;
      if (!pen || !brush || !cut.length) return;
      if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; }
      const x = (at: number) => ((at - from) / 24) * w, { width: cw, height: ch } = cut[0];
      pen.drawImage(cut[0], 0, 0, w, h);
      LIGHTS.forEach(([, start, full, until, gone], n) => {
        for (const day of [-24, 0, 24]) {
          const l = Math.max(0, Math.floor(x(start + day))), r = Math.min(w, Math.ceil(x(gone + day)));
          if (r <= l) continue;
          const fade = brush.createLinearGradient(x(start + day), 0, x(gone + day), 0), at = (v: number) => (v - start) / (gone - start);
          fade.addColorStop(0, "#0000");
          fade.addColorStop(at(full), "#000");
          fade.addColorStop(at(until), "#000");
          fade.addColorStop(1, until < gone ? "#0000" : "#000");
          brush.globalCompositeOperation = "source-over";
          brush.clearRect(l, 0, r - l, h);
          brush.fillStyle = fade;
          brush.fillRect(l, 0, r - l, h);
          // the picture, as strong as what it is laid on
          brush.globalCompositeOperation = "source-atop";
          brush.drawImage(cut[n + 1], (l / w) * cw, 0, ((r - l) / w) * cw, ch, l, 0, r - l, h);
          pen.drawImage(layer, l, 0, r - l, h, l, 0, r - l, h);
        }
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

    const early = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      early.disconnect();
      near = true;
      cutAll();
    }, { rootMargin: "900px" });
    early.observe(el);
    const here = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) ask(); }, { rootMargin: "60px" });
    here.observe(el);
    const size = new ResizeObserver(fit);
    size.observe(el);
    const roll = () => { if (seen) ask(); };
    window.addEventListener("scroll", roll, { passive: true });
    const tick = window.setInterval(ask, 10_000);
    fit();
    return () => {
      over = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(later);
      window.clearInterval(tick);
      early.disconnect();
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
          aria-valuetext={times[0] ? `${times[0]} in ${PLACES[0].city}, ${times[1]} in ${PLACES[1].city}` : undefined}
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
