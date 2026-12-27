"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Room } from "@/lib/content";
import { Shot } from "@/components/products/Shot";
import styles from "./Walk.module.css";

const Go = createContext<(i: number) => void>(() => {});
const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const windowOf = (id: string) => document.querySelector<HTMLElement>(`[data-room="${id}"]`);

/** Walking into a room: the small picture grows into the whole view, and shrinks back where it came from. */
export function Walk({ rooms, single = false, onRoom, children }: { rooms: Room[]; single?: boolean; /** where the reader is now */ onRoom?: (i: number) => void; children: ReactNode }) {
  const [i, setI] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  const shot = useRef<HTMLDivElement>(null);
  const way = useRef<"in" | 1 | -1>("in");
  const room = rooms[i];

  /** how the big picture has to be moved to lie exactly on the small one */
  const onto = (id: string) => {
    const a = windowOf(id)?.getBoundingClientRect();
    const b = shot.current?.getBoundingClientRect();
    if (!a || !b || a.bottom < 0 || a.top > window.innerHeight) return null;
    return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
  };

  const open = useCallback((n: number) => {
    way.current = "in";
    setI(n);
  }, []);
  const step = useCallback((by: 1 | -1) => {
    const to = (i + by + rooms.length) % rooms.length;
    way.current = by;
    setI(to);
    onRoom?.(to);
  }, [i, rooms.length, onRoom]);

  useLayoutEffect(() => {
    const d = dialog.current;
    if (!d || !room) return;
    if (!d.open) d.showModal();
    lenis()?.stop();
    shot.current!.scrollLeft = 0;
    // the picture in the window is already here; it stands in until the large one arrives
    const small = Array.from(windowOf(room.id)?.querySelectorAll("img") ?? []).find((m) => m.getClientRects().length && m.currentSrc);
    shot.current!.style.backgroundImage = small ? `url("${small.currentSrc}")` : "";
    if (calm()) return;
    const from = way.current === "in" ? onto(room.id) : null;
    shot.current!.animate(
      from ? [{ transform: from }, { transform: "none" }] : [{ transform: `translateX(${way.current === -1 ? -5 : 5}%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: from ? 850 : 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }, [room]);
  useEffect(() => () => lenis()?.start(), []);

  const close = () => {
    const d = dialog.current!;
    const to = room && !calm() ? onto(room.id) : null;
    if (!to) return d.close();
    d.dataset.leaving = "";
    shot.current!.animate([{ transform: "none" }, { transform: to }], { duration: 480, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" }).finished.then((a) => {
      d.close();
      a.cancel();
    });
  };
  const closed = () => {
    delete dialog.current!.dataset.leaving;
    const id = room?.id;
    setI(-1);
    lenis()?.start();
    if (id) windowOf(id)?.closest("button")?.focus({ preventScroll: true });
  };

  return (
    <Go.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className={styles.walk}
        aria-labelledby="walk-name"
        onClose={closed}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
      >
        {room ? (
          <div className={styles.in}>
            <button type="button" className={styles.close} onClick={close}>Step back out</button>
            <div ref={shot} className={styles.shot} data-lenis-prevent>
              <Shot key={room.id} piece={room.picture} single={single} sizes="(min-width: 900px) 92vw, 170vw" />
            </div>
            <div className={styles.foot}>
              <div>
                <h2 id="walk-name" className="t-h2">{room.name}</h2>
                <p>{room.line}</p>
              </div>
              <div className={styles.steps}>
                <button type="button" className="text-link" onClick={() => step(-1)}>{rooms[(i - 1 + rooms.length) % rooms.length].name}</button>
                <button type="button" className="text-link" onClick={() => step(1)}>{rooms[(i + 1) % rooms.length].name}</button>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </Go.Provider>
  );
}

/** A picture that can be walked into. `label` is for a button that holds nothing but the picture. */
export function RoomButton({ index, className, children, label }: { index: number; className?: string; children: ReactNode; label?: string }) {
  const go = useContext(Go);
  return (
    <button type="button" className={className} aria-label={label} onClick={() => go(index)}>
      {children}
    </button>
  );
}
