import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CoreSchematic } from "@/components/ui/Schematics";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section data-theme="cobalt" className="relative flex min-h-svh items-center overflow-hidden pb-20 pt-36">
      <CoreSchematic className="pointer-events-none absolute right-[-15%] top-1/2 w-[min(120vw,900px)] -translate-y-1/2 opacity-30" />
      <div className="container-x relative">
        <p className="label mb-8 flex items-center gap-3">
          <span className="inline-block size-1.5 bg-accent" aria-hidden /> Error 404 — Signal lost
        </p>
        <h1 className="display max-w-[14ch] text-[clamp(3rem,8vw,8rem)]">This route isn&apos;t part of the system.</h1>
        <p className="mt-8 max-w-md text-[17px] leading-relaxed text-mute">
          The page you&apos;re looking for has moved or never existed. Let&apos;s get you back to something that works.
        </p>
        <div className="btn-row mt-12">
          <Link href="/" className="btn btn-primary">
            Back to home <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <Link href="/works" className="btn btn-ghost">
            See our work
          </Link>
        </div>
        <p className="mt-6 text-[15px] text-mute">
          Looking for something specific?{" "}
          <Link href="/contact" className="link-underline text-fg">
            Ask us directly
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
