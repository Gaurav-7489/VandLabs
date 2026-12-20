"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type PreviewItem = { href: string; title: string; meta: string; image: { src: string; alt: string } };

/**
 * A list of links where, under a fine pointer, a picture of the hovered row floats beside the
 * cursor, following it with a little lag and tilting with its speed. Touch and keyboard use get
 * the plain list.
 */
export function PreviewList({ items, className = "" }: { items: PreviewItem[]; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = box.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let raf = 0;
    const loop = () => {
      const vx = target.x - at.x;
      at.x += vx * 0.14;
      at.y += (target.y - at.y) * 0.14;
      if (card.current) card.current.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${Math.max(-10, Math.min(10, vx * 0.04)).toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      if (!raf) { at.x = target.x; at.y = target.y; raf = requestAnimationFrame(loop); }
    };
    const onLeave = () => { cancelAnimationFrame(raf); raf = 0; setActive(-1); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={box} className={`preview-list relative ${className}`}>
    <ul className="border-t border-line">
      {items.map((it, i) => (
        <li key={it.href} className="border-b border-line" onPointerEnter={() => setActive(i)}>
          <Link href={it.href} data-cursor="View" className="group grid items-center gap-4 py-6 transition-[padding] duration-500 ease-[var(--ease-out)] sm:grid-cols-[1fr_auto_auto] sm:hover:px-4">
            <span className="t-card group-hover:text-accent">{it.title}</span>
            <span className="text-[15px] text-mute">{it.meta}</span>
            <span className="text-[20px] transition-transform duration-500 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>↗</span>
          </Link>
        </li>
      ))}
    </ul>
      <div ref={card} className={`preview-list__card ${active >= 0 ? "is-on" : ""}`} aria-hidden>
        {items.map((it, i) => (
          <Image
            key={it.href}
            src={it.image.src}
            alt=""
            fill
            sizes="320px"
            className={`object-cover transition-[opacity,transform] duration-500 ease-[var(--ease-out)] ${i === active ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
          />
        ))}
      </div>
    </div>
  );
}
