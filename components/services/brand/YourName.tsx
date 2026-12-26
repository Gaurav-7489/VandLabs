"use client";

import { useEffect, useRef, useState } from "react";
import { SplitHeading } from "@/components/motion";
import { COLORS, MARKS, PIP, TYPES, readable, type Look } from "./prints";
import { classic, soft } from "./fonts";
import { makeRoom, type Frame, type Room, type Show } from "./room";
import styles from "./YourName.module.css";

const FACE = { plain: "var(--font-display)", classic: classic.style.fontFamily, soft: soft.style.fontFamily, precise: "var(--font-code)" };
const START: Look = { ...PIP, name: "", color: COLORS[1].hex, mark: "flower", type: "classic" };
const ON: Show = { hurried: () => 0, color: () => 1, mark: () => 1, type: () => 1 };

/** The same table, with the visitor's name on everything. */
export function YourName() {
  const [look, setLook] = useState<Look>(START);
  const [flat, setFlat] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room | null>(null);
  const latest = useRef(look);
  const wake = useRef(() => {});
  const stamp = useRef(1);

  useEffect(() => {
    const marked = latest.current.mark !== look.mark;
    latest.current = look;
    const id = window.setTimeout(() => {
      room.current?.wear(look).then(() => { if (marked) stamp.current = 0; wake.current(); });
    }, 40);
    return () => window.clearTimeout(id);
  }, [look]);

  useEffect(() => {
    const cv = canvas.current!, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const night = () => !document.documentElement.classList.contains("light");
    let raf = 0, last = 0, off = false, asked = false, seen = false;
    const frame = (now: number) => {
      raf = 0;
      const r = room.current;
      if (!r) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const moving = r.settle(still ? 9 : dt);
      stamp.current = still ? 1 : Math.min(1, stamp.current + dt * 2.4);
      const s = stamp.current;
      r.draw({ ...ON, mark: () => s }, FRAME[r.view]);
      if (seen && (moving || s < 1)) raf = requestAnimationFrame(frame);
    };
    wake.current = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const size = () => { room.current?.size(cv.clientWidth, cv.clientHeight); wake.current(); };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) return;
      if (asked) return wake.current();
      asked = true;
      makeRoom(cv, window.innerWidth > window.innerHeight ? "wide" : "tall", night(), latest.current, false).then((r) => {
        if (off) return r?.free();
        if (!r) return setFlat(true);
        room.current = r;
        r.wear(latest.current, true);
        size();
        cv.dataset.on = "1";
      }).catch(() => setFlat(true));
    }, { rootMargin: "60% 0px" });
    io.observe(cv);
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const theme = new MutationObserver(() => { room.current?.theme(night()).then(() => wake.current()); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { off = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); theme.disconnect(); room.current?.free(); room.current = null; };
  }, []);

  const keep = () => {
    const r = room.current;
    if (!r) return;
    r.settle(9);
    r.draw(ON, { ...FRAME[r.view], edge: [0, 0, 0, 0] });
    canvas.current!.toBlob((b) => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `${(look.name.trim() || "Pip").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}-table.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    wake.current();
  };

  const set = (v: Partial<Look>) => setLook((l) => ({ ...l, ...v }));
  const color = COLORS.find((c) => c.hex === look.color)!, over = readable(look.color), name = look.name.trim() || "Pip";
  return (
    <section id="try" data-calm aria-labelledby="try-title" className={styles.yours}>
      <div className={`container-x ${styles.head}`}>
        <SplitHeading as="h2" id="try-title" className="t-display max-w-[11ch]" text="Now put your" accent="name on it." />
      </div>
      <div className={styles.table}>
        <canvas ref={canvas} role="img" aria-label={`A shop table with a sign, a poster, a bag, a box, a phone, a letter and cards, all printed for ${name}.`} hidden={flat} />
        {flat && <div className={styles.flat} role="img" aria-label="A shop table where every piece shares one mark, one color and one typeface." />}
      </div>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <label className={styles.name}>
          <span>Your business</span>
          <input style={{ ["--n" as string]: Math.max(8, look.name.length) }} value={look.name} maxLength={18} placeholder="Pip" autoComplete="organization" spellCheck={false} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <fieldset className={styles.colors}>
          <legend>Color</legend>
          {COLORS.map((c) => (
            <label key={c.id}><input type="radio" name="brand-color" checked={c.hex === look.color} onChange={() => set({ color: c.hex })} /><span style={{ background: c.hex }} /><em className="sr-only">{c.name}</em></label>
          ))}
        </fieldset>
        <fieldset className={styles.marks}>
          <legend>Mark</legend>
          {MARKS.map((m) => (
            <label key={m.id}>
              <input type="radio" name="brand-mark" checked={m.id === look.mark} onChange={() => set({ mark: m.id })} />
              <span>
                <svg viewBox="-54 -54 108 108" aria-hidden>{m.d ? <path d={m.d} fillRule="evenodd" /> : <><circle r="50" /><text y="23" textAnchor="middle" style={{ fontFamily: FACE[look.type] }}>{name[0].toUpperCase()}</text></>}</svg>
              </span>
              <em className="sr-only">{m.name}</em>
            </label>
          ))}
        </fieldset>
        <fieldset className={styles.types}>
          <legend>Type</legend>
          {TYPES.map((t) => (
            <label key={t.id}><input type="radio" name="brand-type" checked={t.id === look.type} onChange={() => set({ type: t.id })} /><span style={{ fontFamily: FACE[t.id], fontWeight: t.weight, letterSpacing: `${t.spacing}em` }}>{t.name}</span></label>
          ))}
        </fieldset>
        <div className={styles.end}>
          <p aria-live="polite">{over.name} on this {color.name === "Black" ? "black" : color.name.toLowerCase()} is easy to read: a contrast of {over.ratio.toFixed(1)} to 1, where 4.5 is the least we accept.</p>
          <button type="button" className="btn btn-ghost btn-down" onClick={keep} disabled={flat}>Keep the picture</button>
        </div>
      </form>
    </section>
  );
}

const FRAME: Record<Room["view"], Frame> = {
  wide: { box: [0.12, 0.08, 0.96, 0.9], edge: [0.3, 0.16, 0, 0.16] },
  tall: { box: [0.03, 0.05, 0.97, 0.95], edge: [0, 0.07, 0, 0.1] },
};
