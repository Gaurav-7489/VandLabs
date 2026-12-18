import Link from "next/link";
import { divisions, products, services, site } from "@/lib/content";
import { BackToTop } from "@/components/layout/BackToTop";
import { LiveWordmark } from "@/components/ui/LiveWordmark";
import { CopyEmail } from "@/components/ui/Toaster";

const COMPANY = [
  { label: "Work", href: "/works" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Closing frame: every route in one place, the contact line, and the wordmark as the foundation. */
export function Footer() {
  return (
    <footer data-theme="night" className="relative overflow-hidden" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div className="container-x">
        <div className="grid gap-10 border-b border-line py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6 lg:py-20">
          {(["studio", "intelligence"] as const).map((d) => (
            <nav key={d} aria-label={divisions[d].name} className="lg:col-span-3" data-tone={d}>
              <Link href={`/${d}`} className="t-eyebrow hover:text-fg">
                {divisions[d].name}
              </Link>
              <ul className="mt-4">
                {services
                  .filter((s) => s.division === d)
                  .map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="flex min-h-10 items-center text-[16px] hover:text-accent">
                        {s.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
          ))}

          <nav aria-label="Company" className="lg:col-span-2">
            <p className="t-eyebrow">Company</p>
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
              <p className="t-eyebrow">Start a conversation</p>
              <span className="mt-2 flex items-center gap-2">
                <a href={`mailto:${site.email}`} className="text-link text-[clamp(1.25rem,1rem+1vw,1.75rem)] tracking-[-0.02em]">
                  {site.email}
                </a>
                <CopyEmail email={site.email} />
              </span>
            </div>
            <div>
              <p className="t-eyebrow">Studio</p>
              <p className="mt-2 text-[16px]">{site.location}</p>
            </div>
            <Link href="/contact" className="btn btn-primary self-start">
              Start a project
            </Link>
          </div>
        </div>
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
            <Link href="/privacy" className="flex min-h-10 items-center text-[14px] text-mute hover:text-fg">
              Privacy policy
            </Link>
            <Link href="/terms" className="flex min-h-10 items-center text-[14px] text-mute hover:text-fg">
              Terms
            </Link>
            <p className="text-[14px] text-mute">© {new Date().getFullYear()} VandLabs</p>
            <BackToTop className="flex min-h-10 items-center text-[14px] text-mute hover:text-fg" />
          </div>
        </div>
      </div>
    </footer>
  );
}
