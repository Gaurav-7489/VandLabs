import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { divisions, services, works, type Division } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { ServiceSchematic } from "@/components/ui/Schematics";
import { FinalCta } from "@/components/sections/FinalCta";
import { StudioScreen } from "@/components/scenes/StudioScreen";
import { IntegrationLab } from "@/components/scenes/IntegrationLab";
import { DesignCompare } from "@/components/scenes/DesignCompare";
import { WorkflowDiagram } from "@/components/scenes/WorkflowDiagram";

export function DivisionPage({ division }: { division: Division }) {
  const d = divisions[division];
  const other = division === "studio" ? divisions.intelligence : divisions.studio;
  const caps = services.filter((s) => s.division === division);
  const relatedWork = works.filter((w) => w.published && division === "studio");

  return (
    <>
      <PageHero label={d.name} title={d.line} intro={d.body} />

      <section aria-labelledby="disciplines" className="container-x grid gap-12 border-b border-line py-20 md:grid-cols-12 md:py-28">
        <h2 id="disciplines" className="label md:col-span-3">
          Disciplines
        </h2>
        <ol className="md:col-span-9">
          {d.disciplines.map((x, i) => (
            <li key={x} className="flex items-baseline justify-between border-t border-line py-6 text-[clamp(1.4rem,2.6vw,2.4rem)] font-medium tracking-tight" data-reveal>
              {x}
              <span className="font-mono text-[12px] font-normal text-dim">{String(i + 1).padStart(2, "0")}</span>
            </li>
          ))}
        </ol>
      </section>

      {division === "studio" && <><StudioScreen /><DesignCompare /></>}
      {division === "intelligence" && <IntegrationLab />}

      {division === "intelligence" && (
        <section aria-labelledby="flow-title" className="container-x py-20 md:py-28">
          <h2 id="flow-title" className="label mb-12">
            How information moves
          </h2>
          <WorkflowDiagram />
        </section>
      )}

      <section aria-labelledby="caps" className="container-x py-20 md:py-28">
        <h2 id="caps" className="label mb-12">
          Core capabilities
        </h2>
        <div className="grid gap-px bg-line md:grid-cols-2">
          {caps.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className="group flex flex-col bg-ink p-8 transition-colors hover:bg-ink-2 md:p-10">
              <div className="stage mb-10 aspect-[4/3]">
                <ServiceSchematic index={Number(s.index) - 1} className="absolute inset-0 h-full w-full" />
              </div>
              <p className="label mb-4">{s.index}</p>
              <h3 className="text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium tracking-tight">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-mute">{s.short}</p>
              <span className="mt-8 inline-flex items-center gap-2 text-[15px] link-underline self-start">
                Explore <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {relatedWork.length > 0 && (
        <section aria-labelledby="dw" className="container-x grid gap-12 border-t border-line py-20 md:grid-cols-12">
          <h2 id="dw" className="label md:col-span-3">
            Selected work
          </h2>
          <ul className="md:col-span-9">
            {relatedWork.map((w) => (
              <li key={w.slug}>
                <Link href={`/works/${w.slug}`} className="group flex items-center justify-between border-t border-line py-6 text-[clamp(1.3rem,2vw,1.8rem)]">
                  <span>
                    {w.title} <span className="label ml-3 align-middle">{w.industry}</span>
                  </span>
                  <ArrowUpRight className="size-5 text-mute group-hover:text-fg" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-x border-t border-line py-20">
        <p className="label mb-6">The other half of the system</p>
        <Link href={division === "studio" ? "/intelligence" : "/studio"} className="group flex items-end justify-between gap-6">
          <span>
            <span className="block text-[clamp(2rem,5vw,4.5rem)] font-medium leading-none tracking-tight transition-colors group-hover:text-cyan">
              {other.name}
            </span>
            <span className="mt-5 block max-w-lg text-[16px] text-mute">{other.line}</span>
          </span>
          <ArrowUpRight className="size-8 shrink-0 text-mute group-hover:text-fg" aria-hidden />
        </Link>
      </section>
      <FinalCta />
    </>
  );
}

