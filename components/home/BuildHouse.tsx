"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { detectWebGL, useIsLight } from "@/lib/hooks";
import { loadHouse, type House } from "@/lib/house";
import { clamp, mix, playScene, span } from "@/lib/scene";
import styles from "./BuildHouse.module.css";

/**
 * The house from Bhoomi Builders' homepage is drawn as it scrolls in, and then built: ground, walls,
 * roofs, garden, evening light. It holds still for a short while only. Without WebGL, and until it has
 * loaded, it is the finished picture.
 */
export function BuildHouse({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const house = useRef<House | null>(null);
  const redraw = useRef<() => void>(() => {});
  const [state, setState] = useState<"waiting" | "ready" | "plain">("waiting");
  const light = useIsLight();

  useEffect(() => {
    const el = track.current, view = stage.current, cv = canvas.current;
    if (!el || !view || !cv) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let live = true;
    let stop = () => {};

    const begin = (h: House) => {
      house.current = h;
      let w = 1, vh = 1, come = 0;
      const paint = (at: number) => {
        const wide = w > vh;
        const k = Math.max(w / 2000, (vh * (wide ? 0.8 : 0.66)) / 1044);
        // a phone cannot show the whole house, so it walks along it
        const x = wide ? 1000 : mix(1240, 838, span(come * 0.5 + at * 0.5, 0.3, 0.95));
        const y = (wide ? 6 : 0) + mix(26, 0, come);
        h.draw({
          rect: [x - w / 2 / k, y, x + w / 2 / k, y + vh / k],
          drawn: still ? 1 : clamp(come * 1.05 - 0.12 + at * 0.4),
          built: still ? 1 : clamp((come - 0.62) * 0.7 + at * 0.8),
          light: still ? 1 : span(at, 0.62, 0.98),
          hem: [800, 1010],
        });
      };
      stop = playScene({
        track: el,
        view,
        measure: (width, height) => {
          w = width;
          vh = height;
          h.size(w, vh);
        },
        draw: (at, dt) => {
          const target = clamp(1 - el.getBoundingClientRect().top / vh);
          come = dt && Math.abs(target - come) < 0.7 ? come + (target - come) * (1 - Math.exp(-dt * 6)) : target;
          redraw.current = () => paint(at);
          paint(at);
        },
        top: 0.55,
      });
      setState("ready");
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (!detectWebGL()) return setState("plain");
        loadHouse(cv)
          .then((h) => {
            if (!live) h?.free();
            else if (h) begin(h);
            else setState("plain");
          })
          .catch(() => live && setState("plain"));
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => {
      live = false;
      io.disconnect();
      stop();
      house.current?.free();
      house.current = null;
    };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      house.current?.colours();
      redraw.current();
    });
    return () => cancelAnimationFrame(id);
  }, [light]);

  return (
    <div ref={track} data-pin="quiet" data-state={state} className={styles.track}>
      <div ref={stage} className={styles.stage}>
        {state === "plain" ? (
          <Image src="/images/work/bhoomi/house.webp" alt="A two-storey house with a glazed gable entrance and clay-tile roofs" width={2000} height={1044} sizes="100vw" loading="lazy" className={styles.plain} />
        ) : (
          <canvas ref={canvas} className={styles.canvas} role="img" aria-label="A two-storey house with a glazed gable entrance and clay-tile roofs, drawn in lines and then built" />
        )}
        <div className={styles.words}>{children}</div>
      </div>
    </div>
  );
}
