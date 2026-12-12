import Link from "next/link";
import { site } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { Split } from "@/components/ui/Split";

/** Closing call to action. The footer below carries navigation and the large wordmark. */
export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="pb-24 pt-12 md:pb-32">
      <div className="container-x">
        <div className="grid bg-ink-3 p-5 md:p-7 lg:grid-cols-2 lg:gap-7" data-reveal="clip">
          <div className="flex flex-col p-3 md:p-6 lg:min-h-[34rem]">
            <p className="dot-label">Start a conversation</p>
            <h2 id="cta-title" className="display mt-10 max-w-[14ch] text-[clamp(2.4rem,3.9vw,3.75rem)]" data-reveal="split">
              <Split>Your next advantage starts here.</Split>
            </h2>
            <p className="mt-10 max-w-[44ch] text-[17px] leading-[1.6] text-mute lg:mt-auto lg:pt-12">
              Whether you are launching something new or rebuilding how the business runs, we would like to hear what
              you are working on.
            </p>
            <div className="mt-8">
              <Link href="/contact" className="btn btn-accent">
                Start a conversation
              </Link>
            </div>
            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line-2 pt-5">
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
          </div>
          <div className="stage mt-6 grid min-h-[20rem] place-items-center lg:mt-0" aria-hidden data-spot>
            <div className="grid-bg absolute inset-0 opacity-60 [--color-line:rgba(255,255,255,0.06)]" />
            <div className="relative w-[38%]" data-tilt>
              <LogoMark className="w-full animate-[float_6s_ease-in-out_infinite] text-[#d9d9d6]" />
            </div>
            <span className="label absolute bottom-5 left-5 text-white/55">VandLabs — Studio &amp; Intelligence</span>
          </div>
        </div>
      </div>
    </section>
  );
}
