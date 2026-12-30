import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CoreSchematic } from "@/components/ui/Schematics";

export const metadata = {
  title: "Page not found",
  description: "This page is not part of the VandLabs website.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-svh items-center overflow-hidden pb-20 pt-36">
      <CoreSchematic className="pointer-events-none absolute right-[-15%] top-1/2 w-[min(120vw,900px)] -translate-y-1/2 opacity-25 invert hue-rotate-180" />
      <div className="container-x relative">
        <p className="label mb-8 flex items-center gap-3">
          <span className="inline-block size-1.5 bg-accent" aria-hidden /> Error 404 — Signal lost
        </p>
        <h1 className="display max-w-[14ch] text-[clamp(3rem,8vw,8rem)]">This route isn&apos;t part of the system.</h1>
        <p className="mt-8 max-w-md text-[17px] leading-relaxed text-mute">
          The page you&apos;re looking for has moved or never existed. Let&apos;s get you back to something that works.
        </p>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <Link href="/works" className="btn btn-ghost">
            View our work
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
