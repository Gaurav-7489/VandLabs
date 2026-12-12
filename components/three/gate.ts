"use client";

import { useEffect, useRef, useState } from "react";
import { useIsDesktop, useReducedMotion, useWebGL } from "@/lib/hooks";

/**
 * Decides whether a 3D scene should mount (WebGL available, near the viewport) and whether
 * it should render frames (visible). Once mounted a scene stays mounted while the page is
 * open; it simply stops rendering off-screen. Unmounting on navigation disposes GPU memory.
 */
export function useSceneGate<T extends HTMLElement>(rootMargin = "300px") {
  const ref = useRef<T | null>(null);
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const [seen, setSeen] = useState(false);
  const [visible, setVisible] = useState(false);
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
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin },
    );
    io.observe(el);
    const onVis = () => setVisible((v) => (document.hidden ? false : v));
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [rootMargin]);

  return [
    ref,
    {
    mount: webgl === true && seen,
    fallback: webgl === false,
    active: visible,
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
