"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { LiveClock } from "@/components/ui/LiveClock";
import { Logo } from "@/components/ui/Logo";
import { divisions, nav, site } from "@/lib/content";
import { SoundToggle } from "@/components/layout/Sound";
import { sound } from "@/lib/sound";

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
      if (!document.documentElement.classList.contains("intro-active")) lenis?.start();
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

  const primary = [
    { label: "Studio", href: "/studio" },
    { label: "Automotive Intelligence", href: "/intelligence" },
    { label: "Work", href: "/works" },
    { label: "About", href: "/about" },
  ];
  const toggle = () =>
    setOpen((o) => {
      sound.play(o ? "close" : "open");
      return !o;
    });

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-fg px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={`site-chrome fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-[130%]" : "translate-y-0"
        }`}
      >
        {/* Frosted bar behind the header once the page moves, so content never shows through the links. */}
        <div
          className={`pointer-events-none absolute inset-0 border-b bg-ink/80 backdrop-blur-xl backdrop-saturate-150 transition-[opacity,border-color] duration-500 ${
            scrolled && !open ? "border-line opacity-100" : "border-transparent opacity-0"
          }`}
          aria-hidden
        />
        <div className="container-x relative grid h-[68px] grid-cols-[1fr_auto] items-center gap-4 md:h-[76px] lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="VandLabs home" className="relative z-10 justify-self-start" data-transition-label="VandLabs">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block" aria-hidden={open || undefined}>
            <ul
              className="flex items-center gap-1 rounded-full border border-line bg-ink-2/40 p-1"
            >
              {primary.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      tabIndex={open ? -1 : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex h-9 items-center rounded-full px-4 text-[14px] transition-colors duration-300 ${
                        active ? "bg-fg/10 text-fg" : "text-mute hover:text-fg"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center justify-self-end gap-2">
            <SoundToggle className="hidden md:inline-flex" />
            <Link href="/contact" tabIndex={open ? -1 : undefined} className="btn btn-glass btn-sm hidden sm:inline-flex">
              Start a project <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <button
              ref={toggleRef}
              type="button"
              data-silent
              onClick={toggle}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="group flex h-11 items-center gap-3 rounded-full border border-line bg-ink-2/60 pl-4 pr-3.5 backdrop-blur-xl transition-colors hover:border-line-2"
            >
              <span className="hidden text-[14px] font-medium text-mute group-hover:text-fg sm:inline">{open ? "Close" : "Menu"}</span>
              <span className="relative block h-[8px] w-5" aria-hidden>
                <span
                  className={`absolute left-0 top-0 block h-[1.5px] w-full rounded bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                    open ? "translate-y-[3.25px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 block h-[1.5px] w-full rounded bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                    open ? "-translate-y-[3.25px] -rotate-45" : "group-hover:w-3/5"
                  }`}
                />
              </span>
            </button>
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
            className="fixed inset-0 z-40 overflow-y-auto bg-ink/80 backdrop-blur-2xl"
            initial={{ clipPath: "circle(0% at calc(100% - 3rem) 2.4rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 3rem) 2.4rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 3rem) 2.4rem)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x grid min-h-full gap-12 pb-8 pt-28 lg:grid-cols-12">
              <nav aria-label="Site menu" className="lg:col-span-7">
                <p className="label mb-6">Menu</p>
                <ol>
                  {nav.filter((n) => n.href !== "/studio" && n.href !== "/intelligence").map((item, i) => {
                    const active = isActive(item.href);
                    return (
                      <motion.li
                        key={item.href}
                        className="overflow-hidden"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
                        transition={{ delay: 0.25 + i * 0.05, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className="group flex items-baseline gap-5 py-1.5"
                        >
                          <span className={`label w-7 shrink-0 ${active ? "!text-accent" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
                          <span
                            className={`t-h2 transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-3 ${
                              active ? "text-fg" : "text-soft group-hover:text-fg"
                            }`}
                          >
                            {item.label}
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ol>
              </nav>

              <motion.div
                className="flex flex-col gap-4 lg:col-span-5 lg:pt-12"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.8, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <p className="label">Our products</p>
                {(["studio", "intelligence"] as const).map((k) => {
                  const d = divisions[k];
                  return (
                    <Link
                      key={k}
                      href={d.href}
                      onClick={() => setOpen(false)}
                      className={`panel group block p-6 transition-colors hover:border-line-2 ${k === "studio" ? "theme-studio" : "theme-intel"}`}
                    >
                      <span className="flex items-center justify-between">
                        <span className="text-[13px] font-medium text-accent">{k === "studio" ? "Brand & web" : "AI & data"}</span>
                        <ArrowUpRight className="size-5 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                      </span>
                      <span className="mt-8 block text-[22px] font-medium tracking-[-0.02em]">{d.name}</span>
                      <span className="mt-1 block text-[14px] text-mute">{d.line}</span>
                    </Link>
                  );
                })}
                <div className="mt-auto flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6">
                  <div>
                    <p className="label mb-2">Email</p>
                    <a href={`mailto:${site.email}`} className="link-underline text-lg">
                      {site.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <LiveClock />
                    <SoundToggle className="md:hidden" />
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
