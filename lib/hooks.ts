"use client";

import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";

function subscribeMedia(query: string) {
  return (cb: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  };
}

export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)");

let webglCache: boolean | null = null;
export function detectWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    webglCache = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** null while unknown (SSR / first paint), then true/false. */
export function useWebGL(): boolean | null {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability probe must run on the client
    setOk(detectWebGL());
  }, []);
  return ok;
}

/**
 * For a canvas that can lose its place to another one (lib/contexts.ts): the number is its key and is among what its
 * effect depends on, and the function sets it up anew.
 */
export function useTurn() {
  return useReducer((n: number) => n + 1, 0) as [number, () => void];
}

const watchWelcome = (cb: () => void) => {
  const watch = new MutationObserver(cb);
  watch.observe(document.documentElement, { attributeFilter: ["data-welcome", "data-welcome-lit"] });
  return () => watch.disconnect();
};
/** Setting up a 3D scene holds everything up for a moment: true once the welcome (Welcome.tsx) no longer moves, or is not there. */
export const useAfterWelcome = () => useSyncExternalStore(
  watchWelcome,
  () => { const d = document.documentElement.dataset; return !d.welcome || "welcomeLit" in d; },
  () => false,
);

/** Tracks whether an element is near the viewport (used to pause off-screen rendering). */
export function useInView<T extends Element>(rootMargin = "200px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, inView] as const;
}

/**
 * Scroll progress (0..1) of an element through the viewport, written into a ref so that
 * render loops can read it without React re-renders. Natural scrolling only.
 */
export function useScrollProgress<T extends HTMLElement>(mode: "through" | "pinned" = "pinned") {
  const ref = useRef<T | null>(null);
  const progress = useRef(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p =
        mode === "pinned"
          ? -r.top / Math.max(1, r.height - vh)
          : (vh - r.top) / Math.max(1, r.height + vh);
      progress.current = Math.min(1, Math.max(0, p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [mode]);
  return [ref, progress] as const;
}
