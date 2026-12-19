import Link from "next/link";
import { site } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { Split } from "@/components/ui/Split";
import VelvetHaze from "@/components/ui/velvet-haze";
import { HAZE_CTA } from "@/lib/haze";

/** Closing call to action: a graphite slab lit by the ember Velvet Haze, close to the signal orange. */
export function FinalCta() {
  return (
    <VelvetHaze
      height="auto"
      preset="ember"
      params={HAZE_CTA}
      aria-label={undefined}
      aria-labelledby="cta-title"
      className="theme-dark"
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-25" aria-hidden />
      <div className="container-x pointer-events-auto on-haze relative py-28 md:py-40 lg:py-48">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <p className="dot-label">Start a conversation</p>
          <span className="label">[ 09 ]</span>
        </div>
        <div className="grid gap-14 pt-14 md:pt-24 lg:grid-cols-12 lg:gap-x-10">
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
        <div className="mt-16 grid gap-10 border-t border-line pt-10 md:mt-24 md:grid-cols-12 md:gap-x-10">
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
    </VelvetHaze>
  );
}
