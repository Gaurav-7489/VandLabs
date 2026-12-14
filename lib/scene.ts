/**
 * Shared state for the fixed connection field (components/experience/Connection.tsx). Pages pick
 * a chapter of the VandLabs story; the field moves into it. Kept outside React so that scroll
 * handlers can change it without renders.
 *
 *   connect    two independent points that converge (home, studio)
 *   network    connected nodes and structured pathways (automotive intelligence)
 *   compose    separate particles gathering into a structure (work)
 *   approach   two points drifting towards each other (contact)
 *   signature  the connection held as the VandLabs mark (intro)
 */

export const SHAPES = ["connect", "network", "compose", "approach", "signature"] as const;
/** Earlier shape names, still accepted so older markup keeps working. */
const LEGACY: Record<string, Shape> = { cloud: "connect", core: "network", rings: "compose", terrain: "compose", mark: "signature" };
export type Shape = (typeof SHAPES)[number];

export type Palette = "brand" | "studio" | "intel" | "split";

export type SceneTarget = {
  shape: Shape;
  palette?: Palette;
  /** Horizontal offset in world units on wide screens (lets text sit beside the shape). */
  x?: number;
  y?: number;
  /** Overall particle brightness, 0..1 (dim behind dense text). */
  alpha?: number;
  scale?: number;
  /** Optional y offset and scale used on narrow screens instead of the derived ones. */
  my?: number;
  ms?: number;
};

type Listener = (t: Required<SceneTarget>, opts: { duration: number }) => void;

const defaults: Required<SceneTarget> = { shape: "connect", palette: "brand", x: 0, y: 0, alpha: 1, scale: 1, my: NaN, ms: NaN };

let current: Required<SceneTarget> = { ...defaults };
const listeners = new Set<Listener>();

export const scene = {
  get: () => current,
  set(target: SceneTarget, duration = 1.8) {
    const next = { ...defaults, ...target };
    if ((Object.keys(next) as (keyof SceneTarget)[]).every((k) => Object.is(next[k], current[k]))) return;
    current = next;
    listeners.forEach((l) => l(current, { duration }));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

/** Parses `data-scene="terrain intel x=2 alpha=0.6"` into a target. */
export function parseScene(value: string): SceneTarget {
  const parts = value.trim().split(/\s+/);
  const t: SceneTarget = { shape: "connect" };
  for (const p of parts) {
    if ((SHAPES as readonly string[]).includes(p)) t.shape = p as Shape;
    else if (p in LEGACY) t.shape = LEGACY[p];
    else if (p === "brand" || p === "studio" || p === "intel" || p === "split") t.palette = p;
    else if (p.includes("=")) {
      const [k, v] = p.split("=");
      const n = parseFloat(v);
      if (k === "x") t.x = n;
      if (k === "y") t.y = n;
      if (k === "alpha") t.alpha = n;
      if (k === "scale") t.scale = n;
      if (k === "my") t.my = n;
      if (k === "ms") t.ms = n;
    }
  }
  return t;
}
