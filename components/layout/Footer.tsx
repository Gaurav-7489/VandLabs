import Link from "next/link";
import { divisions, nav, services, site } from "@/lib/content";
import { BackToTop } from "@/components/layout/BackToTop";
import { LiveWordmark } from "@/components/ui/LiveWordmark";

/** Closing frame: navigation, services, contact, and the wordmark set as the foundation. */
export function Footer() {
  const menu = nav.filter((n) => n.href !== "/");
  return (
    <footer data-theme="night" className="relative overflow-hidden" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div className="container-x">
        <div className="grid border-b border-line md:grid-cols-12">
          <div className="grid gap-8 border-b border-line py-10 sm:grid-cols-2 md:col-span-5 md:border-b-0 md:border-r md:py-14 md:pr-8">
            {(["studio", "intelligence"] as const).map((d) => (
              <div key={d}>
                <Link href={`/${d}`} className="label hover:text-fg">
                  {divisions[d].name}
                </Link>
                <ul className="mt-4 space-y-2">
                  {services
                    .filter((s) => s.division === d)
                    .map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="link-underline text-[16px] leading-snug">
                          {s.title}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>

          <nav aria-label="Footer" className="py-10 md:col-span-4 md:border-r md:border-line md:px-8 md:py-14">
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

          <div className="flex flex-col gap-8 py-10 md:col-span-3 md:py-14 md:pl-8">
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
          </div>
        </div>

      </div>

      <div className="container-x pt-8 md:pt-10">
        <LiveWordmark className="block w-full text-fg" peak={760} />
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-4 border-t border-line py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-6">
            <Link href="/privacy" className="label hover:text-fg">
              Privacy policy
            </Link>
            <Link href="/terms" className="label hover:text-fg">
              Terms
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <p className="label">© {new Date().getFullYear()} VandLabs Studio. All rights reserved.</p>
            <BackToTop className="label hover:text-fg" />
          </div>
        </div>
      </div>
    </footer>
  );
}
