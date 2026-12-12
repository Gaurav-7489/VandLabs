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
      <div className="container-x pb-6 pt-4" aria-hidden>
        {/* SVG text with textLength always spans the container exactly, at any width */}
        <svg viewBox="0 0 1000 152" className="block h-auto w-full select-none" focusable="false">
          <defs>
            <linearGradient id="footer-metal" x1="0" y1="0" x2="1" y2="0.25">
              <stop offset="0" stopColor="#8a9099" />
              <stop offset="0.22" stopColor="#f1f3f6" />
              <stop offset="0.4" stopColor="#9aa1ab" />
              <stop offset="0.58" stopColor="#e6e9ee" />
              <stop offset="0.78" stopColor="#7d848e" />
              <stop offset="1" stopColor="#d7dbe1" />
            </linearGradient>
          </defs>
          <text
            x="2"
            y="146"
            textLength="996"
            lengthAdjust="spacingAndGlyphs"
            fill="url(#footer-metal)"
            style={{ fontFamily: "var(--font-display), sans-serif", fontSize: 202, fontWeight: 500, letterSpacing: "-0.02em" }}
          >
            VANDLABS
          </text>
        </svg>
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
