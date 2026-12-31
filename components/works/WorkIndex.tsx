"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project, ProjectKind } from "@/lib/content";
import { useOpenProject } from "@/components/works/ProjectSheet";
import styles from "./WorkIndex.module.css";

const KINDS: ("All" | ProjectKind)[] = ["All", "Websites", "Products", "Showrooms", "Lab"];
const NOTE: Record<(typeof KINDS)[number], string> = {
  All: "Websites, products, showrooms and experiments, in one list.",
  Websites: "Sites for businesses, from first builds to full redesigns.",
  Products: "Software people sign in to: our own, and tools made for one business.",
  Showrooms: "Dealership sites and templates that connect to our automotive platform. Cars and leads are samples.",
  Lab: "Hackathon entries, college projects, prototypes and small tools. Where we try things first.",
};

/** how many rows there are at first, and how many more each time */
const ROWS = 8;

type Entry = Pick<Project, "slug" | "name" | "kind" | "line" | "state" | "image" | "href">;

function Row({ p }: { p: Entry }) {
  return (
    <>
      <span className={styles.name}>{p.name}</span>{" "}
      <span className={styles.line}>{p.line}</span>{" "}
      <span className={styles.state}>{p.state}</span>
      <Image src={p.image} alt="" width={1600} height={1000} sizes="110px" loading="lazy" className={styles.thumb} />
    </>
  );
}

/** Every project as a line of type. With a mouse, its screen follows the pointer; on touch it sits in the row. */
export function WorkIndex({ projects }: { projects: Entry[] }) {
  const open = useOpenProject();
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const [shown, setShown] = useState(ROWS);
  const [over, setOver] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const all = projects.filter((p) => kind === "All" || p.kind === kind);
  const rows = all.slice(0, shown), left = all.length - rows.length;
  const more = () => {
    setShown(shown + ROWS);
    // whoever pressed the button goes on reading where the new ones begin
    window.setTimeout(() => list.current?.querySelectorAll<HTMLElement>("li > a, li > button")[shown]?.focus({ preventScroll: true }), 30);
  };

  useEffect(() => {
    const el = list.current!;
    const f = float.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0, fresh = true;
    const step = () => {
      const k = still || fresh ? 1 : 0.14;
      fresh = false;
      const dx = tx - x;
      x += dx * k;
      y += (ty - y) * k;
      f.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${still ? 0 : Math.max(-5, Math.min(5, dx * 0.03))}deg)`;
      raf = Math.abs(dx) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      const w = f.offsetWidth / 2 + 16;
      tx = Math.min(window.innerWidth - w, Math.max(w, e.clientX + w * 0.72));
      // below the line being read, or above it near the foot of the screen
      const h = f.offsetHeight / 2 + 44;
      ty = e.clientY + h * 2 < window.innerHeight ? e.clientY + h : e.clientY - h;
      if (!raf) raf = requestAnimationFrame(step);
    };
    const enter = () => {
      fresh = true;
    };
    const leave = () => setOver(null);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div>
      <div className={styles.filters} role="group" aria-label="Show">
        {KINDS.map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setShown(ROWS); }}>
            {k}
          </button>
        ))}
      </div>
      <p className="mt-5 max-w-[52ch] text-[18px] text-mute" aria-live="polite">
        {NOTE[kind]}
      </p>
      <div ref={list} className={styles.list}>
        <ul>
          {rows.map((p) => (
            <li key={p.slug} className={styles.li}>
              {p.href ? (
                <Link href={p.href} className={styles.row} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(p.slug)}>
                  <Row p={p} />
                </Link>
              ) : (
                <button type="button" className={styles.row} onClick={() => open(p.slug)} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(p.slug)}>
                  <Row p={p} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      {left > 0 ? <button type="button" className="btn btn-ghost mt-8" onClick={more}>Show {Math.min(left, ROWS)} more</button> : null}
      <div ref={float} className={styles.float} data-on={over ? "1" : undefined} aria-hidden>
        {rows.map((p) => (
          <Image key={p.slug} src={p.image} alt="" width={1600} height={1000} sizes="420px" loading="lazy" data-on={over === p.slug ? "1" : undefined} />
        ))}
      </div>
    </div>
  );
}
