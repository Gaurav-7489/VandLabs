"use client";

import { useEffect, useRef, useState } from "react";
import { useIsDesktop, useReducedMotion, useWebGL } from "@/lib/hooks";

/**
 * Decides when a 3D scene mounts and when it renders frames.
 * - mount: WebGL is available and the scene has come near the viewport at least once (so scenes
 *   further down the page cost nothing at load). Once mounted it stays mounted on the page.
 *   mountMargin prepares a scene earlier than it draws, so it is ready the moment it is reached.
 * - active: the scene is near the viewport and the tab is visible. Rendering stops otherwise and
 *   resumes when the visitor scrolls back or returns to the tab.
 */
export function useSceneGate<T extends HTMLElement>(rootMargin = "300px", mountMargin = rootMargin) {
  const ref = useRef<T | null>(null);
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [weak, setWeak] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hardware probe is client-only
    setWeak((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin },
    );
    io.observe(el);
    // a scene can be prepared well before it is close enough to be worth drawing
    const early = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: mountMargin });
    early.observe(el);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      early.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [rootMargin, mountMargin]);

  return [
    ref,
    {
      mount: webgl === true && seen,
      fallback: webgl === false,
      active: near && !hidden,
      reduced,
      low: !desktop || weak,
    },
  ] as const;
}

/** Normalised pointer position (-1..1), written to a ref (no re-renders). */
export function usePointer() {
  const ref = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      ref.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      ref.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return ref;
}
