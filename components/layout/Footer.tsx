import Link from "next/link";
import { nav, services, site } from "@/lib/content";
import { LiveWordmark } from "@/components/ui/LiveWordmark";
import { LiveClock } from "@/components/ui/LiveClock";

export function Footer() {
  const menu = nav.filter((n) => n.href !== "/");
  return (
    <footer className="theme-accent relative overflow-hidden" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="container-x pt-10 md:pt-12">
        <LiveWordmark className="block w-full" peak={760} />
      </div>

      <div className="container-x grid gap-14 py-16 md:grid-cols-2 md:py-20">
        <div>
          <p className="label text-fg">VandLabs — Studio &amp; Intelligence</p>
          <p className="mt-6 max-w-[24ch] text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.12] tracking-[-0.035em]">
            Building systems that think, adapt and move businesses forward.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="label text-fg">Menu</p>
          <ul className="mt-6">
            {menu.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="group flex max-w-md items-center justify-between py-0.5 text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.2] tracking-[-0.035em]"
                >
                  {n.label}
                  <span className="relative size-3.5" aria-hidden>
                    <span className="absolute inset-x-0 top-1/2 h-px bg-fg" />
                    <span className="absolute inset-y-0 left-1/2 w-px bg-fg transition-transform duration-500 group-hover:rotate-90" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="container-x">
        <ul className="flex flex-wrap items-center gap-2 border-b border-line pb-6 md:justify-between" aria-label="Capabilities">
          {services.map((s, i) => (
            <li key={s.slug}>
              <Link
                href={`/services/${s.slug}`}
                className="inline-flex h-8 items-center gap-3 rounded-full bg-white/20 px-3.5 font-mono text-[12px] uppercase tracking-[0.04em] transition-colors hover:bg-fg hover:text-[#ff6a13]"
              >
                <span className="opacity-60">{i + 1}.0</span>
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
        <div className="grid gap-6 border-b border-line py-6 sm:grid-cols-3">
          <div>
            <p className="label">Email</p>
            <a href={`mailto:${site.email}`} className="link-underline mt-1.5 inline-block text-[17px]">
              {site.email}
            </a>
          </div>
          <div>
            <p className="label">Location</p>
            <p className="mt-1.5 text-[17px]">{site.location}</p>
          </div>
          <div>
            <p className="label">Divisions</p>
            <p className="mt-1.5 text-[17px]">
              <Link href="/studio" className="link-underline">
                Studio
              </Link>{" "}
              &amp;{" "}
              <Link href="/intelligence" className="link-underline">
                Intelligence
              </Link>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-6">
            <Link href="/privacy" className="label text-fg hover:underline">
              Privacy policy
            </Link>
            <Link href="/terms" className="label text-fg hover:underline">
              Terms
            </Link>
          </div>
          <LiveClock className="text-fg" />
          <p className="label text-fg">© {new Date().getFullYear()} VandLabs Studio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
