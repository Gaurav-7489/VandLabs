import Link from "next/link";
import { nav, site } from "@/lib/content";
import { Wordmark } from "@/components/ui/Wordmark";

/** Footer: contact, menu and the wordmark. */
export function Footer() {
  const menu = nav.filter((n) => n.href !== "/");
  return (
    <footer className="site-chrome relative overflow-hidden border-t border-line bg-ink/70 backdrop-blur-xl" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div className="container-x">
        <div className="grid border-b border-line md:grid-cols-12">
          <div className="border-b border-line py-10 md:col-span-5 md:border-b-0 md:border-r md:py-14 md:pr-8">
            <p className="max-w-[24ch] text-[clamp(1.4rem,2.2vw,2rem)] font-semibold leading-[1.15] tracking-[-0.03em]">
              VandLabs is the company behind VandLabs Studio and VandLabs Automotive Intelligence.
            </p>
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

          <div className="flex flex-col gap-8 py-10 md:col-span-3 md:pl-8 md:py-14">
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
        <Wordmark className="block w-full text-fg" />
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
            <Link href="/contact" className="label hover:text-fg">
              Contact us
            </Link>
          </div>
          <p className="label">© {new Date().getFullYear()} VandLabs Studio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
