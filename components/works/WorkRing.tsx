"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { projects, type Work } from "@/lib/content";
import { follow } from "@/lib/follow";
import { SharedCover } from "@/components/motion/PageTransition";
import { useOpenProject } from "@/components/works/ProjectSheet";
import styles from "./WorkRing.module.css";

/** Clockwise from the front. The front screen is the lead case study and has a layer of its own. */
const RING = ["sck-aviation", "money-machine", "asian-automobiles", "ai-hr", "mypharma", "vluce", "seatlock", "sales-buddy", "extrovert", "loading-systems", "valmont-realty", "luxe-motors", "best-education-abroad"]
  .map((s) => projects.find((p) => p.slug === s)!)
  .filter(Boolean);
const N = RING.length + 1;
const STEP = (Math.PI * 2) / N;
const PERSPECTIVE = 1500;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => v * v * (3 - 2 * v);

/**
 * The opening of the Work page: real screens standing in a ring around the title, near ones passing
 * in front of it and far ones behind. It turns slowly, can be spun by hand, and as the page scrolls it
 * walks up to the reader until the front screen is the whole view: the first case study.
 *
 * Every screen is placed with its own perspective transform and stacked by depth, so the title can
 * stand in the middle without a shared 3D context. Reduced motion shows the ring at rest and the case
 * study below it.
 */
export function WorkRing({ lead, children }: { lead: Work; children: ReactNode }) {
  const open = useOpenProject();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const moved = useRef(false);
  /** brings a screen to the front when it is reached with the keyboard */
  const aim = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const root = track.current!;
    const st = stage.current!;
    const lead0 = first.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vw = 0, vh = 0, w = 0, R = 0, full = 1, drop = 0;
    const measure = () => {
      vw = st.clientWidth;
      vh = st.clientHeight;
      const narrow = vw < 768;
      w = narrow ? Math.min(vw * 0.6, 300) : Math.min(vw * 0.27, vh * 0.52, 460);
      R = ((w * N) / (Math.PI * 2)) * 1.1;
      drop = vh * (narrow ? 0.27 : 0.3);
      // where the line of text reaches under the front screen, the screen stays above it
      const text = title.current!.querySelector("p")!, near = PERSPECTIVE / (PERSPECTIVE + R * 0.12);
      if (text.offsetTop > vh / 2 && text.offsetLeft + text.offsetWidth > vw / 2 - (w / 2) * near - 8)
        drop = Math.min(drop, (text.offsetTop - 14 - vh / 2) / near - w * 0.3125 - vh * 0.045);
      full = Math.max(vw / w, vh / (w * 0.625));
      st.style.setProperty("--w", `${w}px`);
      lead0.style.width = `${w * full}px`;
      lead0.style.height = `${w * 0.625 * full}px`;
    };

    let spin = 0; // turned by hand, and by the slow drift
    let speed = 0;
    let at = 0;
    const place = (el: HTMLElement, i: number, turn: number, near: number, base: number) => {
      const a = i * STEP + turn;
      const c = Math.cos(a);
      const s = Math.sin(a);
      // at rest the whole ring stands back; near = 1 brings the front screen to fill the view
      const back = (1 - near) * R * 0.12;
      const z = (c - 1) * R - back + near * PERSPECTIVE * (1 - 1 / full);
      const y = c * drop * (1 - near) + (1 - near) * vh * 0.045;
      const facing = c >= 0 ? a : a + Math.PI;
      const gone = z > PERSPECTIVE * 0.86;
      el.style.visibility = gone ? "hidden" : "visible";
      if (gone) return;
      el.style.transform = `translate(-50%,-50%) perspective(${PERSPECTIVE}px) translate3d(${s * R}px,${y}px,${z}px) rotateY(${facing}rad) scale(${base})`;
      el.style.zIndex = String(Math.round(100 + c * 90));
      el.style.setProperty("--far", (((1 - c) / 2) * 0.62).toFixed(3));
    };
    const draw = () => {
      const near = ease(clamp((at - 0.34) / 0.4));
      const settle = ease(clamp(at / 0.36));
      // whatever way it was turned, the lead comes round to the front by the shortest way
      const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
      const turn = spin + (home - spin) * settle;
      place(lead0, 0, turn, near, 1 / full);
      RING.forEach((_, i) => cards.current[i] && place(cards.current[i]!, i + 1, turn, near, 1));
      const out = ease(clamp((at - 0.26) / 0.2));
      title.current!.style.opacity = String(1 - out);
      title.current!.style.transform = `translate3d(0,${-out * vh * 0.12}px,0)`;
      const told = still ? 1 : ease(clamp((at - 0.74) / 0.12));
      story.current!.style.opacity = String(told);
      story.current!.style.visibility = told > 0 ? "visible" : "hidden";
      story.current!.style.transform = `translate3d(0,${(1 - told) * 40}px,0)`;
      st.dataset.full = at > 0.76 ? "1" : "0";
    };

    measure();
    let raf = 0;
    let last = 0;
    const target = () => {
      const r = root.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - vh));
    };
    at = still ? 0 : target();
    draw();
    st.dataset.ready = "1";

    let held = false;
    const frame = (now: number) => {
      if (!root.isConnected) return; // the reader has just left the page
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      at = follow(at, target(), dt, 6, 0.45);
      if (!held) {
        spin += speed * dt;
        speed += (-0.07 - speed) * Math.min(1, dt * 1.6);
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting && !still) raf = requestAnimationFrame(frame);
    });
    io.observe(root);

    const ro = new ResizeObserver(() => {
      if (!root.isConnected) return;
      measure();
      draw();
    });
    ro.observe(st);

    aim.current = (i) => {
      speed = 0;
      const to = -(i + 1) * STEP;
      spin = to + Math.round((spin - to) / (Math.PI * 2)) * Math.PI * 2;
      draw();
    };

    let x = 0;
    let t = 0;
    let from = 0;
    const down = (e: PointerEvent) => {
      if (at > 0.3 || (e.pointerType === "mouse" && e.button !== 0)) return;
      held = true;
      moved.current = false;
      x = from = e.clientX;
      t = e.timeStamp;
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const d = (e.clientX - x) / R;
      if (Math.abs(e.clientX - from) > 6) {
        moved.current = true;
        st.dataset.drag = "1";
      }
      spin += d;
      speed = speed * 0.6 + (d / Math.max(0.008, (e.timeStamp - t) / 1000)) * 0.4;
      x = e.clientX;
      t = e.timeStamp;
      if (still) draw();
    };
    const up = () => {
      held = false;
      speed = Math.max(-4, Math.min(4, speed));
      delete st.dataset.drag;
    };
    st.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      st.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const pick = (e: React.MouseEvent, slug?: string) => {
    // the end of a drag is not a choice
    if (moved.current) {
      e.preventDefault();
      moved.current = false;
    } else if (slug) open(slug);
  };

  return (
    <section ref={track} data-hero data-scene="ribbon" data-ambient="0.6" aria-label="Work" className={styles.track}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.floor} aria-hidden />
        <div ref={title} className={styles.title}>
          {children}
        </div>
        {RING.map((p, i) => {
          const card = {
            ref: (el: HTMLElement | null) => { cards.current[i] = el; },
            className: styles.card,
            "aria-label": `${p.name}. ${p.line}`,
            onFocus: (e: React.FocusEvent) => { if (e.currentTarget.matches(":focus-visible")) aim.current(i); },
          };
          const screen = <Image src={p.image} alt="" width={1600} height={1000} sizes="(min-width: 768px) 460px, 60vw" loading="eager" draggable={false} />;
          return p.href ? (
            <Link key={p.slug} {...card} href={p.href} onClick={(e) => pick(e)} draggable={false}>{screen}</Link>
          ) : (
            <button key={p.slug} {...card} type="button" onClick={(e) => pick(e, p.slug)}>{screen}</button>
          );
        })}
        <div ref={first} className={styles.first}>
          <Link href={`/works/${lead.slug}`} className={styles.cover} aria-label={`${lead.title} case study`} onClick={(e) => pick(e)} draggable={false}>
            {lead.cover ? (
              <SharedCover slug={lead.slug}>
                <Image src={lead.cover.src} alt={lead.cover.alt} fill priority sizes="(min-width: 768px) 100vw, 200vw" draggable={false} style={{ objectFit: "cover", objectPosition: lead.focus }} />
              </SharedCover>
            ) : null}
          </Link>
        </div>
        <div ref={story} className={styles.story}>
          <div className="container-x">
            <h2 className="t-display">{lead.title}</h2>
            <p className="t-lead mt-5 max-w-[36ch]">{lead.brief?.delivered ?? lead.summary}</p>
            <Link href={`/works/${lead.slug}`} className="text-link mt-6">
              Read the case study <span className="arrow" aria-hidden>↗</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
