import { H, W, creases } from "@/components/paper/folds";

/* The sheet was a plane before, and paper remembers: every face lies a little differently, and the folds stay visible. */
const FACES = creases().map((f, i) => ({ d: `${f.points.map(([x, y], k) => `${k ? "L" : "M"}${(x + W / 2).toFixed(3)} ${(H / 2 - y).toFixed(3)}`).join("")}Z`, tone: [0, 0.022, 0.01, 0.034][(i * 7) % 4] }));
/* the folds in the order in which the sheet will be folded: both corners, both sides, the middle */
const FOLDS = [`M${W / 2} 0L0 ${W / 2}`, `M${W / 2} 0L${W} ${W / 2}`, `M${W / 2} 0L0 10.26`, `M${W / 2} 0L${W} 10.26`, `M${W / 2} 0V${H}`];

/** done: how many of the five things that we need are filled in. Each of them prepares a fold. */
export function Creases({ done, className }: { done: number; className: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className} aria-hidden>
      {FACES.map((f, i) => <path key={i} d={f.d} fillOpacity={f.tone} />)}
      {FOLDS.map((d, i) => <path key={d} d={d} pathLength={1} data-fold={i < done ? "on" : ""} />)}
    </svg>
  );
}
