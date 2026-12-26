"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SoundToggle } from "@/components/layout/Sound";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { divisions, expertiseMenu, nav, site } from "@/lib/content";
import expStyles from "./ExpertisePanel.module.css";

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
  // over the homepage's opening the bar has no surface of its own; it lands on the page after it
  const [over, setOver] = useState(pathname === "/");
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
      const intro = document.querySelector("[data-intro]");
      // by day the opening ends in a sunrise: the bar is given its surface back while that is still dark
      const dawn = document.querySelector<HTMLElement>("[data-daybreak]")?.offsetHeight ?? 0;
      setOver(!!intro && intro.getBoundingClientRect().bottom - dawn > 72);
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
  }, [pathname]);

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
        className={`site-header fixed inset-x-0 top-0 z-50 transition-transform duration-[520ms] ease-[var(--ease-out)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div
          data-over={over && !open ? "" : undefined}
          className={`nav-bar border-b ${scrolled || open || expertise ? "border-line" : "border-transparent"}`}
        >
          <div className="container-x grid h-16 grid-cols-[1fr_auto] items-center gap-6 lg:h-[72px] lg:grid-cols-[1fr_auto_1fr]">
            <Link
              href="/"
              aria-label="VandLabs home"
              className="nav-logo relative z-10 flex h-11 items-center justify-self-start"
            >
              <Logo />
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
                        className={`absolute left-1/2 top-[calc(100%+14px)] w-[min(640px,80vw)] border border-line-2 ${expStyles.panel}`}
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
                                className={`group flex items-baseline justify-between gap-3 border-b border-line pb-4 ${expStyles.reveal}`}
                                style={{ ["--i" as string]: gi * 8 }}
                              >
                                <span>
                                  <span className="block text-[17px] font-semibold tracking-[-0.02em] text-fg">{divisions[group.division].name}</span>
                                  <span className="mt-1 block text-[13px] leading-snug text-mute">{divisions[group.division].line}</span>
                                </span>
                                <span className="text-signal transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
                                  ↗
                                </span>
                              </Link>
                              <ul className="mt-3">
                                {group.items.map((item, ii) => (
                                  <li key={item.href} className={expStyles.reveal} style={{ ["--i" as string]: gi * 8 + ii + 1 }}>
                                    <Link
                                      href={item.href}
                                      onClick={() => setExpertise(false)}
                                      className={`group flex min-h-10 items-center justify-between text-[15px] text-fg ${expStyles.item}`}
                                    >
                                      <span className="transition-transform duration-200 group-hover:translate-x-1">{item.label}</span>
                                      <span className={`text-mute opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${expStyles.arrow}`} aria-hidden>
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
                          className={`flex items-center justify-between border-t border-line px-6 py-3.5 text-[14px] text-mute hover:text-fg ${expStyles.reveal}`}
                          style={{ ["--i" as string]: 16 }}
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
              <SoundToggle />
              <ThemeToggle />
              <Link href="/contact" tabIndex={open ? -1 : undefined} className="btn btn-primary !hidden h-10 sm:!inline-flex">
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
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.28, ease: EASE } }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="container-x flex min-h-full flex-col gap-10 pb-8 pt-24">
              <MobileNav links={links} isActive={isActive} expertiseActive={expertiseActive} close={() => setOpen(false)} />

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

const rowClass = "flex min-h-[4.5rem] w-full items-center justify-between text-left text-[clamp(2rem,9vw,3rem)] font-[560] leading-none tracking-[-0.045em]";
const reveal = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.35, ease: EASE },
} as const;

/**
 * The small-screen menu: four rows. Expertise opens in place to Studio and Intelligence, and
 * each of those opens to its services, so nothing is on screen until it is asked for.
 */
function MobileNav({
  links,
  isActive,
  expertiseActive,
  close,
}: {
  links: readonly { label: string; href: string }[];
  isActive: (href: string) => boolean;
  expertiseActive: boolean;
  close: () => void;
}) {
  const [expOpen, setExpOpen] = useState(false);
  const [division, setDivision] = useState<string | null>(null);
  const expId = useId();

  return (
    <nav aria-label="Site menu">
      <ul className="border-t border-line">
        <motion.li
          className="border-b border-line"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.5, ease: EASE }}
        >
          <button
            type="button"
            aria-expanded={expOpen}
            aria-controls={expId}
            onClick={() => setExpOpen((v) => !v)}
            className={`${rowClass} ${expertiseActive || expOpen ? "text-fg" : "text-mute"}`}
          >
            Expertise
            <ChevronDown aria-hidden className={`size-6 transition-transform duration-300 ${expOpen ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {expOpen && (
              <motion.div id={expId} key="exp" className="overflow-hidden" {...reveal}>
                <ul className="pb-4">
                  {expertiseMenu.map((group) => {
                    const isOpen = division === group.division;
                    const listId = `${expId}-${group.division}`;
                    return (
                      <li key={group.division} data-tone={group.division} className="border-t border-line first:border-t-0">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={listId}
                          onClick={() => setDivision(isOpen ? null : group.division)}
                          className="flex min-h-12 w-full items-center justify-between text-left text-[19px] font-semibold"
                        >
                          <span className="flex items-center gap-3">
                            <span className="size-2 bg-accent" aria-hidden />
                            {divisions[group.division].name}
                          </span>
                          <ChevronDown aria-hidden className={`size-5 text-mute transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.ul id={listId} key="list" className="overflow-hidden pl-5" {...reveal}>
                              <li>
                                <Link href={group.href} onClick={close} className="flex min-h-11 items-center justify-between text-[16px] font-medium text-fg">
                                  {divisions[group.division].name} overview
                                  <span className="text-accent" aria-hidden>
                                    ↗
                                  </span>
                                </Link>
                              </li>
                              {group.items.map((item) => (
                                <li key={item.href}>
                                  <Link href={item.href} onClick={close} className="flex min-h-11 items-center text-[16px] text-mute">
                                    {item.label}
                                  </Link>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                  <li className="border-t border-line">
                    <Link href="/services" onClick={close} className="flex min-h-12 items-center justify-between text-[19px] font-semibold">
                      All services
                      <span className="text-[1rem] text-mute" aria-hidden>
                        →
                      </span>
                    </Link>
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.li>
        {links.map((item, i) => {
          const active = isActive(item.href);
          return (
            <motion.li
              key={item.href}
              className="border-b border-line"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.04, duration: 0.5, ease: EASE }}
            >
              <Link href={item.href} onClick={close} aria-current={active ? "page" : undefined} className={`${rowClass} ${active ? "text-fg" : "text-mute"}`}>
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
  );
}
