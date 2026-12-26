import Link from "next/link";
import { divisions } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Studio: construction geometry — grid, circle, square and a type specimen resolving into a mark. */
function StudioComposition() {
  return (
    <svg viewBox="0 0 600 440" className="h-full w-full" aria-hidden>
      <g stroke="#f4f7ff" strokeOpacity=".12">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="440" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 55} x2="600" y2={i * 55} />
        ))}
      </g>
      <g fill="none" stroke="#f4f7ff" strokeWidth="1.2">
        <circle className="draw" style={{ ["--len" as string]: 1100 }} cx="300" cy="220" r="170" />
        <rect className="draw" style={{ ["--len" as string]: 1000, ["--d" as string]: "200ms" }} x="180" y="100" width="240" height="240" />
        <line className="draw" style={{ ["--len" as string]: 500, ["--d" as string]: "350ms" }} x1="130" y1="390" x2="470" y2="50" />
        <line className="draw" style={{ ["--len" as string]: 500, ["--d" as string]: "450ms" }} x1="130" y1="50" x2="470" y2="390" />
        <circle className="draw" style={{ ["--len" as string]: 400, ["--d" as string]: "600ms" }} cx="300" cy="220" r="60" />
      </g>
      <g className="spin-slow">
        <circle cx="300" cy="220" r="205" fill="none" stroke="var(--color-accent)" strokeWidth="1" strokeDasharray="2 10" />
      </g>
      <rect x="292" y="212" width="16" height="16" fill="var(--color-accent)" />
      <text x="24" y="412" fontFamily="var(--font-display)" fontWeight="600" fontSize="72" letterSpacing="-4" fill="#f4f7ff">
        Aa
      </text>
      <g fontFamily="var(--font-code)" fontSize="10" letterSpacing="1" fill="#686864">
        <text x="24" y="30">GRID 12 × 8</text>
        <text x="476" y="30">R 170 / 60</text>
        <text x="476" y="412">IDENTITY</text>
      </g>
    </svg>
  );
}

/** Intelligence: a data structure — nodes on a lattice, live signals travelling between them. */
function IntelligenceComposition() {
  const nodes = [
    [80, 90], [220, 60], [380, 110], [520, 70],
    [130, 220], [300, 220], [470, 230],
    [70, 350], [230, 370], [390, 340], [540, 360],
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 5], [5, 6], [4, 7], [4, 8], [5, 8], [5, 9], [6, 9], [6, 10], [8, 9], [9, 10], [7, 8],
  ];
  return (
    <svg viewBox="0 0 600 440" className="h-full w-full" aria-hidden>
      <g stroke="#f4f2ed" strokeOpacity=".08">
        {Array.from({ length: 30 }, (_, i) => (
          <line key={i} x1={i * 20} y1="0" x2={i * 20} y2="440" />
        ))}
      </g>
      <g stroke="#f4f2ed" strokeOpacity=".35" strokeWidth="1">
        {edges.map(([a, b], i) => (
          <line
            key={i}
            className="draw"
            style={{ ["--len" as string]: 260, ["--d" as string]: `${i * 50}ms` }}
            x1={nodes[a][0]}
            y1={nodes[a][1]}
            x2={nodes[b][0]}
            y2={nodes[b][1]}
          />
        ))}
      </g>
      <g stroke="var(--color-accent)" strokeWidth="1.5" fill="none">
        <polyline className="flow" points="80,90 130,220 300,220 390,340 540,360" />
        <polyline className="flow" points="520,70 470,230 300,220 230,370" style={{ animationDelay: "-0.8s" }} />
      </g>
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 5} y={y - 5} width="10" height="10" fill={i === 5 ? "var(--color-accent)" : "#070d1c"} stroke="#f4f2ed" strokeOpacity=".7" />
          <rect className="blink" style={{ ["--d" as string]: `${i * 230}ms` }} x={x + 9} y={y - 2} width={14 + (i % 4) * 6} height="4" fill="#f4f2ed" fillOpacity=".5" />
        </g>
      ))}
      <g fontFamily="var(--font-code)" fontSize="10" letterSpacing="1" fill="#a3a19b">
        <text x="24" y="30">NODES 11 / EDGES 18</text>
        <text x="450" y="412">AUTOMATION</text>
      </g>
    </svg>
  );
}

/** Chapter 06: Studio and Intelligence as two complementary compositions. */
export function Divisions() {
  const items = [
    { key: "studio", href: "/studio", n: "1.0", tag: "Experience layer", data: divisions.studio },
    { key: "intelligence", href: "/intelligence", n: "2.0", tag: "Operations layer", data: divisions.intelligence },
  ] as const;
  return (
    <section aria-labelledby="divisions-title" className="py-20 md:py-32">
      <div className="container-x">
        <SectionHead
          index="06"
          label="Divisions"
          id="divisions-title"
          title="Two capabilities."
          sub="One vision."
          aside="Studio shapes how a business presents itself and interacts with customers. Intelligence improves how it operates, understands data and automates decisions. Each makes the other stronger."
        >
          VandLabs Studio and VandLabs Intelligence work as one team, on one system.
        </SectionHead>

        <div className="mt-14 grid md:mt-20 lg:grid-cols-2">
          {items.map((d, i) => {
            const dark = i === 1;
            return (
              <Link
                key={d.key}
                href={d.href}
                className={`group relative flex flex-col border border-line ${dark ? "surface-intelligence lg:-ml-px" : "surface-studio"}`}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
              >
                <span className={`flex items-center justify-between border-b border-line p-4 md:p-5 ${dark ? "order-1" : ""}`}>
                  <span className="font-mono text-[13px] text-accent">{d.n}</span>
                  <span className="label">{d.tag}</span>
                </span>
                <span className={`relative block aspect-[600/440] overflow-hidden border-line ${dark ? "order-3 border-t" : "border-b"}`}>
                  <span className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]">
                    {dark ? <IntelligenceComposition /> : <StudioComposition />}
                  </span>
                </span>
                <span className={`block p-4 md:p-6 ${dark ? "order-2" : ""}`}>
                  <span className="display block text-[clamp(2.1rem,3.8vw,3.5rem)] leading-[0.95] tracking-[-0.05em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                    {d.data.name}
                  </span>
                  <span className="mt-4 block max-w-md text-[16px] leading-[1.55] text-mute">{d.data.line}</span>
                  <span className="mt-6 grid grid-cols-1 border-t border-line sm:grid-cols-2">
                    {d.data.disciplines.map((x, j) => (
                      <span key={x} className="label flex gap-3 border-b border-line py-2.5">
                        <span className="text-accent">{String(j + 1).padStart(2, "0")}</span>
                        {x}
                      </span>
                    ))}
                  </span>
                  <span className="mt-6 inline-flex items-center gap-3 text-[15px] font-medium">
                    <span className="relative size-3" aria-hidden>
                      <span className="absolute inset-x-0 top-1/2 h-[1.5px] bg-fg" />
                      <span className="absolute inset-y-0 left-1/2 w-[1.5px] bg-fg transition-transform duration-500 group-hover:rotate-90" />
                    </span>
                    Explore {d.data.name}
                  </span>
                </span>
                <span className="gline" aria-hidden />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
