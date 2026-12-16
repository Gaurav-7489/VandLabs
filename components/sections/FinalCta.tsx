import Link from "next/link";
import { site } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { Split } from "@/components/ui/Split";

/** Closing call to action, back on black. */
export function FinalCta() {
  return (
    <section data-theme="night" aria-labelledby="cta-title" className="relative overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="container-x relative flex min-h-[60svh] flex-col justify-center py-16 md:py-20">
        <div className="flex items-start justify-between gap-10">
          <h2 id="cta-title" className="display text-[clamp(3.25rem,10vw,10rem)] leading-[0.86] tracking-[-0.065em]" data-reveal="split">
            <span className="block">
              <Split>Got a project?</Split>
            </span>
            <span className="block text-accent">
              <Split offset={3}>Let’s talk.</Split>
            </span>
          </h2>
          <div className="hidden w-[16%] shrink-0 lg:block" aria-hidden data-tilt>
            <LogoMark className="w-full animate-[float_6s_ease-in-out_infinite] text-accent" />
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-line pt-6">
          <Link href="/contact" className="btn btn-accent">
            Start a project
          </Link>
          <a href={`mailto:${site.email}`} className="link-underline text-[17px]">
            {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
