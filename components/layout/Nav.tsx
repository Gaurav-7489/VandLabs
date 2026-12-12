"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { nav, services, site } from "@/lib/content";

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

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-fg px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-[120%]" : "translate-y-0"
        }`}
      >
        <div className="container-x pt-3 md:pt-4">
          <div
            className={`relative grid h-14 grid-cols-[1fr_auto] items-center border pl-4 pr-1.5 transition-[background-color,border-color] duration-500 md:h-[60px] md:pl-5 lg:grid-cols-[1fr_auto_1fr] ${
              scrolled || open ? "border-line-2 bg-ink/85 backdrop-blur-xl" : "border-line bg-ink/30 backdrop-blur-sm"
            }`}
          >
            {/* precision corner ticks */}
            <span className="pointer-events-none absolute -left-px -top-px size-2 border-l border-t border-fg/50" aria-hidden />
            <span className="pointer-events-none absolute -bottom-px -right-px size-2 border-b border-r border-fg/50" aria-hidden />

            <Link href="/" aria-label="VandLabs home" className="relative z-10 justify-self-start">
              <Logo />
            </Link>

            <nav
              aria-label="Primary"
              className={`hidden transition-opacity duration-300 lg:block ${open ? "pointer-events-none opacity-0" : "opacity-100"}`}
              aria-hidden={open || undefined}
            >
              <ul className="flex items-center">
                {nav.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        tabIndex={open ? -1 : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex h-9 items-center gap-2 px-3 text-[13px] tracking-[-0.005em] transition-colors xl:px-3.5 ${
                          active ? "text-fg" : "text-mute hover:text-fg"
                        }`}
                      >
                        <span
                          className={`size-1 rounded-full transition-all duration-500 ${
                            active ? "bg-cyan shadow-[0_0_8px_#54ddf5]" : "scale-0 bg-fg group-hover:scale-100"
                          }`}
                          aria-hidden
                        />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center justify-self-end gap-1.5">
              <Link
                href="/contact"
                tabIndex={open ? -1 : undefined}
                className={`hidden h-11 items-center gap-2 bg-fg px-4 text-[13px] font-medium text-ink transition-[background-color,color,opacity] duration-300 hover:bg-blue hover:text-white sm:inline-flex ${
                  open ? "pointer-events-none opacity-0" : ""
                }`}
              >
                Start a project <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="site-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="group flex h-11 items-center gap-3 border border-line px-3.5 transition-colors hover:border-fg/40"
              >
                <span className="label hidden text-fg sm:inline" aria-hidden>
                  {open ? "Close" : "Menu"}
                </span>
                <span className="relative block h-[9px] w-5" aria-hidden>
                  <span
                    className={`absolute left-0 top-0 block h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                      open ? "translate-y-[4px] rotate-45" : "group-hover:translate-x-0.5"
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-0 block h-px bg-fg transition-all duration-500 ease-[var(--ease-out-expo)] ${
                      open ? "w-full -translate-y-[4px] -rotate-45" : "w-3/5 group-hover:w-full"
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
            className="fixed inset-0 z-40 overflow-y-auto bg-ink"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="grid-bg pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_30%_50%,black,transparent_75%)]" aria-hidden />
            <div className="pointer-events-none absolute -right-[20vw] top-1/2 size-[60vw] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(66,133,255,0.14),transparent_60%)]" aria-hidden />

            <div className="container-x relative grid min-h-full gap-12 pb-8 pt-28 md:pt-32 lg:grid-cols-12 lg:gap-10">
              <nav aria-label="Site menu" className="lg:col-span-7">
                <p className="label mb-4">Navigate</p>
                <ol className="border-t border-line">
                  {nav.map((item, i) => {
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        className="border-b border-line"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
                        transition={{ delay: 0.22 + i * 0.045, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className="group flex items-center gap-5 py-[min(1.1vh,0.6rem)]"
                        >
                          <span className={`label w-7 shrink-0 ${active ? "text-cyan" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
                          <span
                            className={`display flex-1 text-[clamp(1.9rem,min(7.2vh,6vw),4.5rem)] leading-[1.05] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2 ${
                              active ? "text-fg" : "text-mute group-hover:text-fg"
                            }`}
                          >
                            {item.label}
                          </span>
                          <ArrowUpRight
                            className="size-6 shrink-0 -translate-x-2 text-fg opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                            aria-hidden
                          />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ol>
              </nav>

              <motion.aside
                className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9 lg:pt-9"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <div>
                  <p className="label mb-4">Capabilities</p>
                  <ul className="space-y-2.5 text-[15px]">
                    {services.map((sv) => (
                      <li key={sv.slug}>
                        <Link href={`/services/${sv.slug}`} onClick={() => setOpen(false)} className="text-mute transition-colors hover:text-fg">
                          <span className="mr-3 font-mono text-[11px] text-dim">{sv.index}</span>
                          {sv.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-px border border-line bg-line">
                  <Link href="/studio" onClick={() => setOpen(false)} className="group bg-ink p-4 transition-colors hover:bg-ink-2">
                    <span className="label block text-blue">A</span>
                    <span className="mt-6 block text-[15px]">Studio</span>
                    <span className="mt-1 block text-[12px] text-dim">Experience layer</span>
                  </Link>
                  <Link href="/intelligence" onClick={() => setOpen(false)} className="group bg-ink p-4 transition-colors hover:bg-ink-2">
                    <span className="label block text-cyan">B</span>
                    <span className="mt-6 block text-[15px]">Intelligence</span>
                    <span className="mt-1 block text-[12px] text-dim">Operations layer</span>
                  </Link>
                </div>
                <div>
                  <p className="label mb-3">New projects</p>
                  <a href={`mailto:${site.email}`} className="link-underline text-xl">
                    {site.email}
                  </a>
                  <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-primary mt-6 w-full justify-between">
                    Start a project <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
                <p className="label mt-auto text-dim">{site.location} · Studio &amp; Intelligence</p>
              </motion.aside>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
