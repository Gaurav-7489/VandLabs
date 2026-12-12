import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { nav, services, site } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <LogoMark className="mb-8 h-10 w-auto" />
          <p className="max-w-sm text-[15px] leading-relaxed text-mute">
            Strategy, design, engineering and artificial intelligence, combined into digital ecosystems that move
            businesses forward.
          </p>
          <a href={`mailto:${site.email}`} className="mt-8 inline-flex items-center gap-2 text-lg text-fg link-underline">
            {site.email} <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 md:col-span-7 md:grid-cols-3">
          <div>
            <p className="label mb-5">Sitemap</p>
            <ul className="space-y-3 text-[14px]">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-mute transition-colors hover:text-fg">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-5">Capabilities</p>
            <ul className="space-y-3 text-[14px]">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="text-mute transition-colors hover:text-fg">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="label mb-5">Studio</p>
            <ul className="space-y-3 text-[14px] text-mute">
              <li>{site.location}</li>
              <li>
                <a href={`mailto:${site.email}`} className="transition-colors hover:text-fg">
                  {site.email}
                </a>
              </li>
              {site.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-fg">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
      <div className="container-x" aria-hidden>
        <p className="metal select-none text-center text-[19.5vw] font-medium leading-[0.78] tracking-[-0.06em] opacity-90 xl:text-[17.5rem]">
          VANDLABS
        </p>
      </div>
      <div className="container-x flex flex-col gap-3 border-t border-line py-6 text-[12px] text-dim md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} VandLabs Studio. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="hover:text-fg">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-fg">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
