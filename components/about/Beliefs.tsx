"use client";

import { useEffect, useRef } from "react";
import { principles } from "@/lib/content";
import { clamp, onWay, span } from "@/lib/scene";
import styles from "./Beliefs.module.css";

/** the two sentences of a belief */
const halves = (t: string) => { const i = t.indexOf(". ") + 1; return i ? [t.slice(0, i), t.slice(i + 1)] : [t, ""]; };
const FACES = 6;

/** A line that hears the reader: it moves with the pointer and with the scroll, and gets quiet again. */
function Ear() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current!, g = cv.getContext("2d")!, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, loud = 0.25, at = 0.5, aim = 0.5, last = 0, y = window.scrollY;
    const draw = (t: number) => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = getComputedStyle(cv).color;
      g.lineWidth = Math.max(3, w * 0.003);
      g.lineJoin = "round";
      g.beginPath();
      for (let x = -4; x <= w + 4; x += 3) {
        const s = x / w, near = Math.exp(-(((s - at) * 3.4) ** 2)), a = (0.05 + near * loud) * h * 0.46;
        g.lineTo(x, h / 2 + a * (Math.sin(s * 74 - t * 7) * 0.6 + Math.sin(s * 121 + t * 9) * 0.4) * Math.sin(s * 17 + t * 1.7));
      }
      g.stroke();
    };
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; const d = Math.min(window.devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; draw(0.6); };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016), v = Math.abs(window.scrollY - y);
      last = now;
      y = window.scrollY;
      loud = clamp(loud * Math.exp(-dt * 1.5) + v * 0.004, 0.16, 1);
      at += (aim - at) * Math.min(1, dt * 4);
      draw(now / 1000);
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => { aim = e.clientX / window.innerWidth; loud = Math.min(1, loud + Math.hypot(e.movementX, e.movementY) * 0.006); };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const theme = new MutationObserver(() => draw(0.6));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting && !still) raf = requestAnimationFrame(frame); });
    io.observe(cv);
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); theme.disconnect(); window.removeEventListener("pointermove", move); };
  }, []);
  return <canvas ref={canvas} className={styles.ear} aria-hidden />;
}

/** Five beliefs, set large, and each does what it says. */
export function Beliefs() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const all = Array.from(list.current!.children) as HTMLElement[], words = Array.from(all[1].querySelectorAll<HTMLElement>("[data-word]"));
    /* the second one shows its real measures */
    const size = () => words.forEach((n) => { n.dataset.size = `${Math.round(n.offsetWidth)} × ${Math.round(n.offsetHeight)}`; });
    size();
    const ro = new ResizeObserver(size);
    ro.observe(all[1]);
    const stop = onWay(all, (li, at, i) => {
      if (i === 0) li.style.setProperty("--k", span(at, 0.42, 0.66).toFixed(3));
      if (i === 1) words.forEach((n, k) => { const o = (k / words.length) * 0.12; n.style.setProperty("--k", (span(at, 0.24 + o, 0.34 + o) * (1 - span(at, 0.56 + o, 0.68 + o))).toFixed(3)); });
      if (i === 2) { li.style.setProperty("--rush", span(at, 0.16, 0.34).toFixed(3)); li.style.setProperty("--k", span(at, 0.3, 0.62).toFixed(3)); }
      if (i === 3) li.toggleAttribute("data-clear", at > 0.46);
    });
    /* the first sentence of the last one changes its clothes all the time */
    let turn = 0, timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = window.setInterval(() => { turn = (turn + 1) % FACES; all[4].dataset.face = String(turn); }, 620);
    }, { threshold: 0.3 });
    io.observe(all[4]);
    return () => { stop(); ro.disconnect(); io.disconnect(); window.clearInterval(timer); };
  }, []);

  const [listen, small, right, clear, change] = principles, [a, b] = halves(listen), [c, d] = halves(right), [e, f] = halves(change), cut = e.indexOf(" ");
  return (
    <section id="believe" aria-labelledby="believe-title" className={styles.beliefs}>
      <h2 id="believe-title" className="t-section container-x">What we believe</h2>
      <ol ref={list}>
        <li className={styles.listen}>
          <p className="container-x">{a}</p>
          <Ear />
          <p className="container-x"><span className={styles.screen}>{b}</span></p>
        </li>
        <li className={styles.small}>
          <div className="container-x"><p>{small.split(" ").map((w, i) => <span key={i}><span data-word>{w}</span> </span>)}</p></div>
        </li>
        <li className={styles.right}>
          <div className="container-x"><p className={styles.fast}>{c}</p><p className={styles.slow}><span>{d}</span></p></div>
        </li>
        <li className={styles.clear}>
          <div className="container-x"><p><span>{clear.replace(/instantly\.$/, "")}</span><b>instantly.</b></p></div>
        </li>
        <li className={styles.change}>
          <p className="container-x"><span className={styles.faces}>{e.slice(0, cut + 1)}<br />{e.slice(cut + 1)}</span> <span className={styles.same}>{f}</span></p>
        </li>
      </ol>
    </section>
  );
}
