import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { divisions } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 04: Studio and Intelligence, two halves of one system. */
export function Divisions() {
  const items = [
    { key: "studio", href: "/studio", tag: "Experience layer", data: divisions.studio },
    { key: "intelligence", href: "/intelligence", tag: "Operations layer", data: divisions.intelligence },
  ] as const;
  return (
    <section aria-labelledby="divisions-title" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <SectionHead index="04" label="Divisions" id="divisions-title" title="Two capabilities. One vision.">
          Studio shapes how a business presents itself and interacts with customers. Intelligence improves how it
          operates, understands data and automates decisions. Each makes the other stronger.
        </SectionHead>

        <div className="relative mt-20 grid border border-line md:grid-cols-2">
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 md:block" aria-hidden>
            <div className="flex size-24 items-center justify-center rounded-full border border-line-2 bg-ink">
              <span className="label text-center leading-tight text-fg">One<br />system</span>
            </div>
          </div>
          {items.map((d, i) => (
            <article
              key={d.key}
              className={`group relative flex flex-col p-8 md:p-12 ${i === 0 ? "border-b border-line md:border-b-0 md:border-r" : ""}`}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
            >
              <p className="label mb-10 flex items-center justify-between">
                <span>{d.tag}</span>
                <span className={i === 0 ? "text-blue" : "text-cyan"}>{i === 0 ? "A" : "B"}</span>
              </p>
              <h3 className="display text-[clamp(2rem,3.6vw,3.5rem)]">{d.data.name.replace("VandLabs ", "")}</h3>
              <p className="mt-4 text-[17px] text-fg/85">{d.data.line}</p>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-mute">{d.data.body}</p>
              <ul className="mt-10 divide-y divide-line border-y border-line">
                {d.data.disciplines.map((x, j) => (
                  <li key={x} className="flex items-center justify-between py-3.5 text-[15px]">
                    <span>{x}</span>
                    <span className="font-mono text-[11px] text-dim">{String(j + 1).padStart(2, "0")}</span>
                  </li>
                ))}
              </ul>
              <Link href={d.href} className="mt-10 inline-flex items-center gap-2 self-start text-[15px] link-underline">
                Explore {d.data.name} <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
