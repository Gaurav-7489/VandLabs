import Link from "next/link";
import { discovery, divisions, products, services, site } from "@/lib/content";
import { CookieSettings } from "@/components/consent/CookieSettings";
import { BackToTop } from "@/components/layout/BackToTop";
import { LiveWordmark } from "@/components/ui/LiveWordmark";
import { CopyEmail } from "@/components/ui/Toaster";
import { Item, Reveal, Stagger } from "@/components/motion";

const SMALL = [
  { label: "Privacy", href: "/privacy" },
  { label: "Cookies", href: "/cookies" },
  { label: "Terms", href: "/terms" },
  { label: "Accessibility", href: "/accessibility" },
];
const COMPANY = [
  { label: "Work", href: "/works" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Closing frame: every route in one place, the contact line, and the wordmark as the foundation. */
export function Footer() {
  return (
    <footer data-theme="night" data-scene="meet" data-ambient="0.35" className="relative overflow-hidden" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div className="container-x">
        <Stagger as="div" gap={0.08} className="grid gap-10 border-b border-line py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6 lg:py-20">
          {(["studio", "intelligence"] as const).map((d) => (
            <nav key={d} aria-label={divisions[d].name} className="lg:col-span-3">
              <Link href={`/${d}`} className="t-eyebrow hover:text-fg">
                {divisions[d].name}
              </Link>
              <ul className="mt-4">
                {[...services, discovery]
                  .filter((s) => s.division === d)
                  .map((s) => (
                    <Item as="li" key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="flex min-h-10 items-center text-[16px] hover:text-accent">
                        {s.title}
                      </Link>
                    </Item>
                  ))}
              </ul>
            </nav>
          ))}

          <nav aria-label="Company" className="lg:col-span-2">
            <Reveal as="p" y={12} className="t-eyebrow">Company</Reveal>
            <ul className="mt-4">
              {COMPANY.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="flex min-h-10 items-center text-[16px] hover:text-accent">
                    {n.label}
                  </Link>
                </li>
              ))}
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className="flex min-h-10 items-center text-[16px] hover:text-accent">
                    {p.short}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div>
              <Reveal as="p" y={12} className="t-eyebrow">Start a conversation</Reveal>
              <span className="mt-2 flex items-center gap-2">
                <a href={`mailto:${site.email}`} className="text-link text-[clamp(1.25rem,1rem+1vw,1.75rem)] tracking-[-0.02em]">
                  {site.email}
                </a>
                <CopyEmail email={site.email} />
              </span>
            </div>
            <div>
              <Reveal as="p" y={12} className="t-eyebrow">Studio</Reveal>
              <p className="mt-2 text-[16px]">{site.location}</p>
            </div>
            <Link href="/contact" className="btn btn-primary self-start">
              Start a project
            </Link>
          </div>
        </Stagger>
      </div>

      <div className="container-x pt-8 md:pt-10">
        <LiveWordmark className="block w-full text-fg" peak={760} />
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-4 border-t border-line py-5 md:flex-row md:items-center md:justify-between">
          <p className="text-[14px] text-mute">
            {site.tagline.replace(/\.$/, "")}
            <span className="signal">.</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {SMALL.map((n) => (
              <Link key={n.href} href={n.href} className="flex min-h-10 items-center text-[14px] text-mute hover:text-fg">
                {n.label}
              </Link>
            ))}
            <CookieSettings className="flex min-h-10 items-center text-[14px] text-mute hover:text-fg" />
            <p className="text-[14px] text-mute">© {new Date().getFullYear()} VandLabs</p>
            <BackToTop className="flex min-h-10 items-center text-[14px] text-mute hover:text-fg" />
          </div>
        </div>
      </div>
    </footer>
  );
}
