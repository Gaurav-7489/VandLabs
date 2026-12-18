import { methodology } from "@/lib/content";
import { rng } from "@/lib/mark";
import { Item, Reveal, SplitHeading, Stagger } from "@/components/motion";

/* The same twelve points in four states: scattered, set on a blueprint, connected, expanding. */
const r = rng(4);
const SCATTER = Array.from({ length: 12 }, () => [10 + r() * 180, 10 + r() * 100] as [number, number]);
const GRID = Array.from({ length: 12 }, (_, i) => [30 + (i % 4) * 46, 25 + Math.floor(i / 4) * 35] as [number, number]);
const LINKS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [0, 4], [4, 8], [1, 5], [2, 6], [6, 10], [3, 7], [7, 11],
];
const EXTRA = [
  [8, 10], [192, 14], [196, 112], [6, 114], [100, 4], [100, 118],
] as [number, number][];

function StateArt({ k }: { k: number }) {
  const pts = k === 0 ? SCATTER : GRID;
  return (
    <svg viewBox="0 0 200 125" className="h-auto w-full" aria-hidden>
      {k === 1 &&
        [0, 1, 2, 3].map((i) => <line key={`v${i}`} x1={30 + i * 46} y1="8" x2={30 + i * 46} y2="117" stroke="var(--color-accent)" strokeOpacity="0.35" strokeDasharray="2 4" />)}
      {k === 1 &&
        [0, 1, 2].map((i) => <line key={`h${i}`} x1="8" y1={25 + i * 35} x2="192" y2={25 + i * 35} stroke="var(--color-accent)" strokeOpacity="0.35" strokeDasharray="2 4" />)}
      {k >= 2 &&
        LINKS.map(([a, b], i) => (
          <line key={i} x1={GRID[a][0]} y1={GRID[a][1]} x2={GRID[b][0]} y2={GRID[b][1]} stroke="var(--color-accent)" strokeOpacity="0.7" className="proc-link" style={{ ["--d" as string]: i }} />
        ))}
      {k === 3 &&
        EXTRA.map(([x, y], i) => {
          const near = GRID.reduce((best, p) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? p : best), GRID[0]);
          return (
            <g key={i}>
              <line x1={near[0]} y1={near[1]} x2={x} y2={y} stroke="var(--color-accent)" strokeOpacity="0.4" strokeDasharray="3 3" />
              <circle cx={x} cy={y} r="3" fill="none" stroke="var(--color-accent)" />
            </g>
          );
        })}
      {pts.map(([x, y], i) => (
        <rect key={i} x={x - 3} y={y - 3} width="6" height="6" fill={k === 0 ? "var(--color-mute)" : "var(--color-fg)"} fillOpacity={k === 0 ? 0.6 : 1} />
      ))}
      {k === 3 ? <rect x={GRID[5][0] - 4} y={GRID[5][1] - 4} width="8" height="8" fill="var(--color-signal)" /> : null}
    </svg>
  );
}

/** Screen 6. Four stages; each picture is the same set of points one step further along. */
export function Process() {
  return (
    <section data-theme="night" aria-labelledby="process-title" className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal as="p" y={12} className="t-eyebrow">How we work</Reveal>
            <SplitHeading as="h2" id="process-title" className="t-section mt-4" text="From problem to product." />
          </div>
          <Reveal as="p" delay={0.12} className="t-lead text-mute lg:col-span-5 lg:col-start-8 lg:self-end">
            Four stages, with you involved in each. Nothing is built before the problem is understood.
          </Reveal>
        </div>
        <Stagger as="ol" gap={0.1} className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {methodology.map((m, i) => (
            <Item as="li" key={m.title} className="flex flex-col gap-6 bg-ink p-6 md:p-8">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[13px] text-accent">{m.index}</span>
                <span className="t-eyebrow">{m.state}</span>
              </div>
              <StateArt k={i} />
              <div>
                <h3 className="t-card">{m.title}</h3>
                <p className="t-body mt-3">{m.body}</p>
                <p className="mt-3 text-[15px] leading-[1.55] text-mute">{m.detail}</p>
              </div>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
