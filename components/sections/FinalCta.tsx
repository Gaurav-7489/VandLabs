import Link from "next/link";
import { site } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { Split } from "@/components/ui/Split";

/** Closing call to action: a high-contrast graphite slab. */
export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="theme-dark relative overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="container-x relative py-20 md:py-28">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <p className="dot-label">Start a conversation</p>
          <span className="label">[ 09 ]</span>
        </div>
        <div className="grid gap-12 pt-12 md:pt-16 lg:grid-cols-12 lg:gap-6">
          <h2
            id="cta-title"
            className="display text-[clamp(3rem,8.6vw,8.5rem)] leading-[0.88] tracking-[-0.06em] lg:col-span-9"
            data-reveal="split"
          >
            <Split>Your next advantage starts here.</Split>
          </h2>
          <div className="relative hidden lg:col-span-3 lg:flex lg:items-start lg:justify-end" aria-hidden>
            <div className="w-[70%]" data-tilt>
              <LogoMark className="w-full animate-[float_6s_ease-in-out_infinite] text-accent" />
            </div>
          </div>
        </div>
        <div className="mt-12 grid gap-8 border-t border-line pt-6 md:mt-16 md:grid-cols-12 md:gap-6">
          <p className="max-w-[44ch] text-[17px] leading-[1.6] text-mute md:col-span-5">
            Whether you are launching something new or rebuilding how the business runs, we would like to hear what you
            are working on.
          </p>
          <dl className="grid grid-cols-2 gap-6 md:col-span-4">
            <div>
              <dt className="label">Email</dt>
              <dd className="mono-copy mt-1.5 normal-case">
                <a href={`mailto:${site.email}`} className="link-underline">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label">Studio</dt>
              <dd className="mono-copy mt-1.5">{site.location}</dd>
            </div>
          </dl>
          <div className="md:col-span-3 md:justify-self-end">
            <Link href="/contact" className="btn btn-accent">
              Start a conversation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
