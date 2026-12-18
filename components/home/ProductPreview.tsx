/**
 * An illustrative Automotive Intelligence dashboard built in HTML. Every figure is demonstration
 * data and is labelled as such; it is not a screenshot of a deployed system.
 */
const KPIS = [
  { k: "Vehicles in stock", v: "48" },
  { k: "Open enquiries", v: "17" },
  { k: "Follow-ups due today", v: "6" },
  { k: "Average days in stock", v: "31" },
];

const PIPE = [
  { stage: "New", n: 7, items: ["2021 Hatchback · Website", "2019 SUV · Phone"] },
  { stage: "Contacted", n: 5, items: ["2022 Sedan · Manual enquiry"] },
  { stage: "Test drive", n: 3, items: ["2020 SUV · Walk-in"] },
  { stage: "Negotiation", n: 2, items: ["2023 Compact · Website"] },
];

export function ProductPreview({ compact = false }: { compact?: boolean }) {
  return (
    <div className="font-sans text-fg" aria-label="Illustrative dashboard with demonstration data" role="img">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 bg-accent" aria-hidden />
          <span className="text-[14px] font-medium">Dealership overview</span>
        </div>
        <span className="demo-label">Demo data</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-px bg-line md:grid-cols-4">
        {KPIS.map((m) => (
          <div key={m.k} className="bg-ink-2 p-3">
            <p className="text-[13px] leading-tight text-mute">{m.k}</p>
            <p className="mt-2 font-mono text-[22px] font-medium tabular-nums">{m.v}</p>
          </div>
        ))}
      </div>
      {!compact ? (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {PIPE.map((col) => (
            <div key={col.stage} className="border border-line bg-ink p-2.5">
              <p className="flex items-center justify-between text-[13px] font-medium">
                {col.stage} <span className="font-mono text-mute">{col.n}</span>
              </p>
              <ul className="mt-2 space-y-1.5">
                {col.items.map((it) => (
                  <li key={it} className="border-l-2 border-accent bg-ink-3 px-2 py-1.5 text-[12.5px] leading-snug text-mute">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
