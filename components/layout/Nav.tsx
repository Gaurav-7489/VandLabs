"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { LiveClock } from "@/components/ui/LiveClock";
import { Logo } from "@/components/ui/Logo";
import { nav, site } from "@/lib/content";

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 400 && y > lastY.current + 4);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close on route change. Adjusting state during render is the recommended pattern here.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  // Lock scroll, trap focus and handle Escape while the menu is open.
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (!open) {
      lenis?.start();
      document.body.style.overflow = "";
      return;
    }
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    const focusables = () => Array.from(panel?.querySelectorAll<HTMLElement>("a,button") ?? []);
    requestAnimationFrame(() => focusables()[0]?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab") {
        const f = [toggleRef.current!, ...focusables()];
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1]?.focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0]?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const primary = nav.filter((n) => n.href !== "/");

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-fg px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className={`border-b bg-ink/55 backdrop-blur-md transition-[border-color] duration-500 ${scrolled || open ? "border-line-2" : "border-line"}`}>
          <div className="container-x grid h-16 grid-cols-[1fr_auto] items-center gap-6 lg:h-[66px] lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-8">
              <Link href="/" aria-label="VandLabs home" className="relative z-10">
                <Logo />
              </Link>
              <span className="hidden md:inline-flex">
                <LiveClock className="text-soft" />
              </span>
            </div>

            <nav aria-label="Primary" className="hidden lg:block" aria-hidden={open || undefined}>
              <ul className="flex items-center gap-1">
                {primary.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        tabIndex={open ? -1 : undefined}
                        aria-current={active ? "page" : undefined}
                        className="group relative flex h-9 items-center gap-1.5 px-3 font-mono text-[12px] uppercase tracking-[0.04em] text-fg xl:px-[0.85rem]"
                      >
                        <span
                          className={`size-1.5 transition-colors duration-300 ${active ? "bg-accent" : "bg-transparent group-hover:bg-fg"}`}
                          aria-hidden
                        />
                        <span className="relative">
                          {item.label}
                          <span
                            className={`absolute -bottom-1 left-0 h-px bg-fg transition-[width] duration-500 ease-[var(--ease-out-expo)] ${
                              active ? "w-full" : "w-0 group-hover:w-full"
                            }`}
                            aria-hidden
                          />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center justify-self-end gap-2">
              <Link href="/contact" tabIndex={open ? -1 : undefined} className="btn btn-accent hidden h-10 sm:inline-flex">
                Start a project
              </Link>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="site-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="group flex size-[42px] items-center justify-center lg:hidden"
              >
                <span className="relative block h-[7px] w-7" aria-hidden>
                  <span
                    className={`absolute left-0 top-0 block h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                      open ? "translate-y-[3px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-0 block h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                      open ? "-translate-y-[3px] -rotate-45" : ""
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-ink/85 backdrop-blur-xl"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x flex min-h-full flex-col gap-12 pb-8 pt-24">
              <nav aria-label="Site menu">
                <p className="label mb-4">Menu</p>
                <ol className="border-t border-line">
                  {nav.map((item, i) => {
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        className="border-b border-line"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
                        transition={{ delay: 0.2 + i * 0.04, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className="group flex items-center gap-4 py-2.5"
                        >
                          <span className={`label w-8 shrink-0 ${active ? "text-accent" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
                          <span
                            className={`display flex-1 text-[clamp(2rem,6.4vh,3.5rem)] leading-[1.05] ${active ? "text-fg" : "text-soft group-hover:text-fg"}`}
                          >
                            {item.label}
                          </span>
                          <Plus className="size-5 text-fg transition-transform duration-500 group-hover:rotate-90" strokeWidth={1.25} aria-hidden />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ol>
              </nav>

              <motion.div
                className="mt-auto grid gap-6 sm:grid-cols-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.6 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <div>
                  <p className="label mb-2">Email</p>
                  <a href={`mailto:${site.email}`} className="link-underline text-lg">
                    {site.email}
                  </a>
                </div>
                <div className="flex flex-col gap-4 sm:items-end">
                  <LiveClock />
                  <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-accent w-full sm:w-auto">
                    Start a project
                  </Link>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
