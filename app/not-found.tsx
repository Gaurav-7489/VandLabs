import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section data-theme="night" className="relative flex min-h-svh items-center overflow-hidden pb-20 pt-32">
      <LogoMark className="pointer-events-none absolute right-[-8%] top-1/2 h-auto w-[min(90vw,760px)] -translate-y-1/2 text-accent opacity-[0.07]" />
      <div className="container-x relative">
        <p className="t-eyebrow">Error 404</p>
        <h1 className="t-display mt-5 max-w-[14ch]">This page isn’t part of the system.</h1>
        <p className="t-lead mt-7 max-w-[44ch] text-mute">It may have moved, or the link may be wrong. These are the places most people are looking for.</p>
        <div className="btn-row mt-10">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/works" className="btn btn-ghost">
            See our work
          </Link>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-6">
          {[
            ["Services", "/services"],
            ["Products", "/products"],
            ["About", "/about"],
            ["Contact", "/contact"],
          ].map(([l, h]) => (
            <li key={h}>
              <Link href={h} className="text-link">
                {l} <span className="arrow" aria-hidden>↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
