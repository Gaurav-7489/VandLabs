import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/content";
import { CopyEmail } from "@/components/ui/Toaster";
import { SplitHeading, Reveal } from "@/components/motion";
import { HandsStage } from "@/components/sections/HandsStage";

/**
 * The end of every page. The background's particles run in from both sides, and in front of them two
 * streams of light meet as a handshake: the visitor and the studio.
 * `about` tells the contact page where the visitor was, such as "service=ai-automation" (lib/client-connect/context.ts).
 */
export function Contact({ about, ask = "Start a project" }: { about?: string; ask?: string }) {
  return (
    <section data-theme="contact" data-scene="meet" data-ambient="0.7" aria-labelledby="cta-title" className="relative overflow-hidden">
      <div className="container-x pointer-events-none relative z-[1] pt-28 md:pt-44 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <SplitHeading as="h2" id="cta-title" className="t-hero max-w-[9ch]" text="Let’s build" accent="something together." />
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal as="p" delay={0.12} className="t-lead max-w-[36ch] text-mute lg:col-span-5">
            Tell us what you’re trying to achieve. We’ll help you figure out the right way forward.
          </Reveal>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5 lg:col-span-7 lg:justify-end">
            <Link href={about ? `/contact?${about}` : "/contact"} className="btn btn-primary">
              {ask}
            </Link>
            <span className="flex items-center gap-2">
              <a href={`mailto:${site.email}`} className="text-link text-[18px]">
                {site.email}
              </a>
              <CopyEmail email={site.email} />
            </span>
          </div>
        </div>
      </div>
      <HandsStage
        className="relative h-[46svh] min-h-[320px] md:-mt-8 md:h-[82svh]"
        fallback={
          <Image loading="lazy" src="/images/handshake.webp" alt="Two people clasping hands" fill sizes="100vw" className="object-cover object-center" style={{ WebkitMaskImage: "radial-gradient(60% 70% at 50% 50%, #000 50%, transparent)", maskImage: "radial-gradient(60% 70% at 50% 50%, #000 50%, transparent)" }} />
        }
      />
    </section>
  );
}
