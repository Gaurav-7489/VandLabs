import { BrainCircuit, ChartColumn, Database, Network, Workflow, type LucideIcon } from "lucide-react";

/** The five core technology capabilities. Wording describes what VandLabs does, without superlatives or outcome claims. */
export const coreCapabilities: { title: string; icon: LucideIcon; body: string }[] = [
  {
    title: "Artificial Intelligence",
    icon: BrainCircuit,
    body: "AI-powered applications, intelligent systems and AI integrations designed around how your business actually operates.",
  },
  {
    title: "Business Intelligence",
    icon: ChartColumn,
    body: "Business data turned into clear reporting, analytics and dashboards that support informed decisions.",
  },
  {
    title: "Intelligent Automation",
    icon: Workflow,
    body: "Workflow automation, process optimisation and system integrations that reduce repetitive manual work.",
  },
  {
    title: "Data Infrastructure",
    icon: Database,
    body: "Data management, databases, backend architecture and scalable infrastructure that stay reliable as the business grows.",
  },
  {
    title: "Connected Enterprise Systems",
    icon: Network,
    body: "Business applications and enterprise integrations that share data and run unified workflows, so your systems work together.",
  },
];

/** Five core capabilities presented as one connected technology ecosystem. */
export function CoreCapabilities() {
  return (
    <section aria-labelledby="core-capabilities-title" className="container-x py-20 md:py-28">
      <header>
        <p className="eyebrow mb-6">Core capabilities</p>
        <h2 id="core-capabilities-title" className="t-h2 max-w-[22ch]">
          Five capabilities. <span className="text-mute">One connected ecosystem.</span>
        </h2>
        <p className="mt-6 max-w-[60ch] text-[17px] leading-relaxed text-mute">
          VandLabs provides more than isolated development services. Each capability connects to the others, so intelligence, data and
          operations work as one system.
        </p>
      </header>

      <ol className="mt-14 border-t border-line md:mt-20" aria-label="Core capability categories">
        {coreCapabilities.map((c, i) => {
          const Icon = c.icon;
          return (
            <li
              key={c.title}
              className="group grid gap-5 border-b border-line py-8 md:grid-cols-12 md:items-center md:gap-8 md:py-10"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
            >
              <span className="font-mono text-[12px] text-accent md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex items-center gap-4 md:col-span-5">
                <span className="grid size-11 shrink-0 place-items-center border border-line-2 text-fg transition-colors duration-500 group-hover:border-accent group-hover:text-accent">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <h3 className="text-[clamp(1.5rem,2.8vw,2.25rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-fg">{c.title}</h3>
              </div>
              <p className="text-[16px] leading-relaxed text-mute md:col-span-6">{c.body}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
