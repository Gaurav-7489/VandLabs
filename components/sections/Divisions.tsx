import Link from "next/link";
import { divisions } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 05: Studio and Intelligence, two halves of one system. */
export function Divisions() {
  const items = [
    { key: "studio", href: "/studio", n: "1.0", tag: "Experience layer", data: divisions.studio },
    { key: "intelligence", href: "/intelligence", n: "2.0", tag: "Operations layer", data: divisions.intelligence },
  ] as const;
  return (
    <section aria-labelledby="divisions-title" className="py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          label="Divisions"
          id="divisions-title"
          title="Two capabilities."
          sub="One vision."
          aside="Studio shapes how a business presents itself and interacts with customers. Intelligence improves how it operates, understands data and automates decisions. Each makes the other stronger."
        >
          VandLabs Studio and VandLabs Intelligence work as one team, on one system.
        </SectionHead>

        <div className="mt-16 grid border-l border-t border-line md:mt-20 md:grid-cols-2">
          {items.map((d, i) => (
            <Link
              key={d.key}
              href={d.href}
              className="group tick cross relative flex min-h-[30rem] flex-col border-b border-r border-line p-5 md:p-6"
              data-spot
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}
            >
              <span className="font-mono text-[13px] text-accent">{d.n}</span>
              <span className="label mt-2">{d.tag}</span>
              <span className="mt-auto block pt-16">
                <span className="block text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] tracking-[-0.04em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">{d.data.name}</span>
                <span className="mt-3 block max-w-md text-[16px] leading-[1.55] text-mute">{d.data.line}</span>
                <span className="mt-8 flex flex-wrap gap-x-5 gap-y-1.5">
                  {d.data.disciplines.map((x) => (
                    <span key={x} className="label">
                      {x}
                    </span>
                  ))}
                </span>
                <span className="mt-8 inline-flex items-center gap-3 text-[15px] font-medium">
                  <span className="relative size-3" aria-hidden>
                    <span className="absolute inset-x-0 top-1/2 h-px bg-fg" />
                    <span className="absolute inset-y-0 left-1/2 w-px bg-fg transition-transform duration-500 group-hover:rotate-90" />
                  </span>
                  Explore {d.data.name}
                </span>
              </span>
              <span className="gline" aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
