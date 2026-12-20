import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/content";
import { CopyEmail } from "@/components/ui/Toaster";
import { SplitHeading, Reveal } from "@/components/motion";

/** A cinematic, realistic handshake that blends into the contact section. */
export function Contact() {
  return (
    <section data-theme="contact" aria-labelledby="cta-title" className="relative overflow-hidden">
      <div className="container-x relative z-[1] pt-20 md:pt-28">
        <SplitHeading as="h2" id="cta-title" className="t-display max-w-[12ch]" text="Let’s build" accent="something together." />
        <Reveal as="p" delay={0.12} className="t-lead mt-7 max-w-[44ch] text-mute">
          Tell us what you’re trying to achieve. We’ll help you figure out the right way forward.
        </Reveal>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link href="/contact" className="btn btn-primary">
            Start a project
          </Link>
          <span className="flex items-center gap-2">
            <a href={`mailto:${site.email}`} className="text-link text-[17px]">
              {site.email}
            </a>
            <CopyEmail email={site.email} />
          </span>
        </div>
      </div>
      <div className="relative mt-8 h-[52svh] min-h-[300px] overflow-hidden md:-mt-4 md:h-[66svh]">
        <Image loading="eager"
          src="/images/handshake.webp"
          alt="Two people clasping hands in a dramatic, red-lit handshake"
          fill
          unoptimized
          sizes="100vw"
          className="object-cover object-center"
          data-zoom
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#000_0%,transparent_18%,transparent_80%,#000_100%)]" aria-hidden />
      </div>
    </section>
  );
}
