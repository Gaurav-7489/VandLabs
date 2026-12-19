import Link from "next/link";
import { nav, services, site } from "@/lib/content";
import { LiveWordmark } from "@/components/ui/LiveWordmark";
import { LiveClock } from "@/components/ui/LiveClock";
import VelvetHaze from "@/components/ui/velvet-haze";
import { HAZE_QUIET } from "@/lib/haze";

/** Architectural footer: a ruled plan on quiet chrome Velvet Haze, with the wordmark set as its foundation. */
export function Footer() {
  const menu = nav.filter((n) => n.href !== "/");
  return (
    <footer className="theme-dark relative overflow-hidden border-t border-line" aria-labelledby="footer-heading">
      <VelvetHaze height="auto" preset="chrome" params={HAZE_QUIET} aria-label={undefined}>
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="pointer-events-auto">

      <div className="container-x">
        <div className="grid border-b border-line md:grid-cols-12">
          <div className="border-b border-line py-14 md:col-span-5 md:border-b-0 md:border-r md:py-24 md:pr-12">
            <p className="dot-label">VandLabs — Studio &amp; Intelligence</p>
            <p className="mt-8 max-w-[22ch] text-[clamp(1.75rem,2.8vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              Building systems that think, adapt and move businesses forward.
            </p>
          </div>

          <nav aria-label="Footer" className="py-14 md:col-span-4 md:border-r md:border-line md:px-12 md:py-24">
            <p className="label">Menu</p>
            <ul className="mt-6">
              {menu.map((n, i) => (
                <li key={n.href} className="border-b border-line first:border-t">
                  <Link href={n.href} className="group flex items-center gap-4 py-2.5 text-[17px] font-medium tracking-[-0.02em]">
                    <span className="label w-6 text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5">{n.label}</span>
                    <span className="relative size-3" aria-hidden>
                      <span className="absolute inset-x-0 top-1/2 h-[1.5px] bg-fg" />
                      <span className="absolute inset-y-0 left-1/2 w-[1.5px] bg-fg transition-transform duration-500 group-hover:rotate-90" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-10 py-14 md:col-span-3 md:py-24 md:pl-12">
            <div>
              <p className="label">Email</p>
              <a href={`mailto:${site.email}`} className="link-underline mt-1.5 inline-block break-all text-[16px]">
                {site.email}
              </a>
            </div>
            <div>
              <p className="label">Location</p>
              <p className="mt-1.5 text-[16px]">{site.location}</p>
            </div>
            <div>
              <p className="label">Divisions</p>
              <p className="mt-1.5 text-[16px]">
                <Link href="/studio" className="link-underline">
                  Studio
                </Link>{" "}
                &amp;{" "}
                <Link href="/intelligence" className="link-underline">
                  Intelligence
                </Link>
              </p>
            </div>
            <LiveClock className="text-mute" />
          </div>
        </div>

        <ul className="grid grid-cols-2 border-b border-line md:grid-cols-4" aria-label="Capabilities">
          {services.map((s, i) => (
            <li key={s.slug} className="border-line [&:not(:last-child)]:border-r max-md:[&:nth-child(2)]:border-r-0 max-md:[&:nth-child(-n+2)]:border-b">
              <Link
                href={`/services/${s.slug}`}
                className="group row-fill flex h-full items-center gap-3 px-3 py-5 font-mono text-[12px] uppercase tracking-[0.04em] md:px-6 md:py-6"
              >
                <span className="text-accent">{i + 1}.0</span>
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="container-x pt-12 md:pt-16">
        <LiveWordmark className="block w-full text-fg" peak={760} />
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-4 border-t border-line py-7 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-6">
            <Link href="/privacy" className="label hover:text-fg">
              Privacy policy
            </Link>
            <Link href="/terms" className="label hover:text-fg">
              Terms
            </Link>
          </div>
          <p className="label">© {new Date().getFullYear()} VandLabs Studio. All rights reserved.</p>
        </div>
      </div>
      </div>
      </VelvetHaze>
    </footer>
  );
}
