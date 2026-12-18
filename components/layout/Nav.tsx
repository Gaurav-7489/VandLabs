"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { divisions, expertiseMenu, nav, site } from "@/lib/content";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Primary navigation. Visible from the first frame; hides on fast downward scroll and
 * returns on any upward scroll. Expertise opens a two-column panel (Studio, Intelligence)
 * on hover or click, fully keyboard operable; Escape closes it and returns focus.
 */
export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expertise, setExpertise] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const expBtn = useRef<HTMLButtonElement>(null);
  const expWrap = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const panelId = useId();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 480 && y > lastY.current + 6) {
        setHidden(true);
        setExpertise(false);
      }
      if (y < lastY.current - 4 || y < 480) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close both menus on route change.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
    setExpertise(false);
  }

  // Desktop dropdown: Escape and outside click close it.
  useEffect(() => {
    if (!expertise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpertise(false);
        expBtn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!expWrap.current?.contains(e.target as Node)) setExpertise(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [expertise]);

  // Mobile menu: lock scroll, trap focus, Escape closes.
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

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const expertiseActive = ["/services", "/studio", "/intelligence"].some((h) => isActive(h));

  const hoverOpen = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    if (window.matchMedia("(hover: hover)").matches) setExpertise(true);
  }, []);
  const hoverClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setExpertise(false), 160);
  }, []);

  const links = nav.filter((n) => n.href !== "/services");

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-fg px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-[520ms] ease-[var(--ease-out)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        {/* the bar is the inverse of the page: white on the dark site, black in day mode */}
        <div className={`invert-palette border-b bg-ink text-fg ${scrolled || open || expertise ? "border-line-2" : "border-line"}`}>
          <div className="container-x grid h-16 grid-cols-[1fr_auto] items-center gap-6 lg:h-[72px] lg:grid-cols-[1fr_auto_1fr]">
            <Link
              href="/"
              aria-label="VandLabs home"
              className="relative z-10 flex h-11 items-center justify-self-start bg-fg px-3.5 text-ink lg:h-12 lg:px-4"
            >
              <Logo className="!text-ink" />
            </Link>

            <nav aria-label="Primary" className="hidden lg:block" aria-hidden={open || undefined}>
              <ul className="flex items-center gap-1">
                <li ref={expWrap} className="relative" onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
                  <button
                    ref={expBtn}
                    type="button"
                    aria-expanded={expertise}
                    aria-controls={panelId}
                    tabIndex={open ? -1 : undefined}
                    onClick={() => setExpertise((v) => !v)}
                    className={`nav-link ${expertiseActive ? "is-active" : ""}`}
                  >
                    Expertise
                    <ChevronDown
                      className={`size-3.5 transition-transform duration-300 ${expertise ? "rotate-180" : ""}`}
                      strokeWidth={1.75}
                      aria-hidden
                    />
                  </button>
                  <AnimatePresence>
                    {expertise && (
                      <motion.div
                        id={panelId}
                        className="absolute left-1/2 top-[calc(100%+14px)] w-[min(640px,80vw)] border border-line-2 bg-ink-2 shadow-[var(--shadow-lift)]"
                        initial={{ opacity: 0, y: -6, x: "-50%" }}
                        animate={{ opacity: 1, y: 0, x: "-50%" }}
                        exit={{ opacity: 0, y: -4, x: "-50%", transition: { duration: 0.14 } }}
                        transition={{ duration: 0.26, ease: EASE }}
                      >
                        <div className="grid grid-cols-2">
                          {expertiseMenu.map((group, gi) => (
                            <div key={group.division} data-tone={group.division} className={`p-6 ${gi ? "border-l border-line" : ""}`}>
                              <Link
                                href={group.href}
                                onClick={() => setExpertise(false)}
                                className="group flex items-baseline justify-between gap-3 border-b border-line pb-4"
                              >
                                <span>
                                  <span className="block text-[13px] font-semibold uppercase tracking-[0.08em] text-fg">{divisions[group.division].name}</span>
                                  <span className="mt-1 block text-[13px] leading-snug text-mute">{divisions[group.division].line}</span>
                                </span>
                                <span className="text-signal transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
                                  ↗
                                </span>
                              </Link>
                              <ul className="mt-3">
                                {group.items.map((item) => (
                                  <li key={item.href}>
                                    <Link
                                      href={item.href}
                                      onClick={() => setExpertise(false)}
                                      className="group flex min-h-10 items-center justify-between text-[15px] text-fg"
                                    >
                                      <span className="transition-transform duration-200 group-hover:translate-x-1">{item.label}</span>
                                      <span className="text-mute opacity-0 transition-opacity duration-200 group-hover:opacity-100" aria-hidden>
                                        →
                                      </span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <Link
                          href="/services"
                          onClick={() => setExpertise(false)}
                          className="flex items-center justify-between border-t border-line px-6 py-3.5 text-[14px] text-mute hover:text-fg"
                        >
                          All services <span aria-hidden>→</span>
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
                {links.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        tabIndex={open ? -1 : undefined}
                        aria-current={active ? "page" : undefined}
                        className={`nav-link ${active ? "is-active" : ""}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center justify-self-end gap-2">
              <ThemeToggle />
              <Link href="/contact" tabIndex={open ? -1 : undefined} className="btn btn-primary hidden h-10 sm:inline-flex">
                Start a project
              </Link>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="site-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="flex size-11 items-center justify-center lg:hidden"
              >
                <span className="relative block h-[7px] w-7" aria-hidden>
                  <span
                    className={`absolute left-0 top-0 block h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-out)] ${
                      open ? "translate-y-[3px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-0 block h-px w-full bg-fg transition-transform duration-500 ease-[var(--ease-out)] ${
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
            className="fixed inset-0 z-40 overflow-y-auto bg-ink text-fg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div className="container-x flex min-h-full flex-col gap-10 pb-8 pt-24">
              <nav aria-label="Site menu" className="grid gap-8">
                <div className="grid gap-8 sm:grid-cols-2">
                  {expertiseMenu.map((group, gi) => (
                    <motion.div
                      key={group.division}
                      data-tone={group.division}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + gi * 0.05, duration: 0.5, ease: EASE }}
                    >
                      <Link href={group.href} onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-line pb-3">
                        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-fg">{divisions[group.division].name}</span>
                        <span className="text-accent" aria-hidden>
                          ↗
                        </span>
                      </Link>
                      <ul className="mt-2">
                        {group.items.map((item) => (
                          <li key={item.href}>
                            <Link href={item.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center text-[17px] text-fg">
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
                <ul className="border-t border-line">
                  {[{ label: "All services", href: "/services" }, ...links].map((item, i) => {
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        className="border-b border-line"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.16 + i * 0.04, duration: 0.5, ease: EASE }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-14 items-center justify-between text-[clamp(1.5rem,6vw,2.25rem)] font-extrabold uppercase [font-stretch:88%] ${
                            active ? "text-fg" : "text-mute"
                          }`}
                        >
                          {item.label}
                          <span className="text-[1rem] text-mute" aria-hidden>
                            →
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>

              <motion.div
                className="mt-auto grid gap-6 sm:grid-cols-2 sm:items-end"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.5 } }}
              >
                <div>
                  <p className="t-eyebrow mb-2">Email</p>
                  <a href={`mailto:${site.email}`} className="text-link text-lg">
                    {site.email}
                  </a>
                </div>
                <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-primary w-full sm:w-auto sm:justify-self-end">
                  Start a project
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
