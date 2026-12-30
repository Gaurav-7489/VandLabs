"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as Pointing } from "react";
import { ChevronDown } from "lucide-react";
import { SearchButton } from "@/components/search/SearchButton";
import { Logo } from "@/components/ui/Logo";
import { ahead, Part } from "@/components/ui/Part";
import { toast } from "@/components/ui/Toaster";
import type { Group, Links } from "./menu";

const getPanel = () => import("./ExpertisePanel").then((m) => m.ExpertisePanel);
const getMenu = () => import("./SiteMenu").then((m) => m.SiteMenu);

/**
 * Primary navigation. Visible from the first frame; hides on fast downward scroll and
 * returns on any upward scroll. Expertise opens a two-column panel (Studio, Intelligence)
 * on hover or click, fully keyboard operable; Escape closes it and returns focus.
 *
 * The bar is all that a page brings along at first. What opens from it is fetched once the page has come to
 * rest, or as soon as a pointer or the focus comes near.
 */
export function Nav({ links, groups, email }: { links: Links; groups: Group[]; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expertise, setExpertise] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  // over the homepage's opening the bar has no surface of its own; it lands on the page after it
  const [over, setOver] = useState(pathname === "/");
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const expBtn = useRef<HTMLButtonElement>(null);
  const expWrap = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const panelId = useId();
  const closePanel = useCallback(() => setExpertise(false), []);
  const closeMenu = useCallback(() => setOpen(false), []);
  const lost = (close: () => void) => () => {
    close();
    toast("The menu didn’t load. Please check your connection.");
  };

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
    // as long as some of the opening is still below the bar
    const intro = document.querySelector("[data-intro]"), watch = new IntersectionObserver(([e]) => setOver(e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    if (intro) watch.observe(intro);
    return () => {
      window.removeEventListener("scroll", onScroll);
      watch.disconnect();
      setOver(false);
    };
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

  useEffect(() => {
    const soon = () => { timer = window.setTimeout(() => (window.matchMedia("(min-width: 1024px)").matches ? ahead(getPanel) : ahead(getMenu)), 2500); };
    let timer = 0;
    if (document.readyState === "complete") soon();
    else window.addEventListener("load", soon, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", soon);
    };
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const expertiseActive = ["/services", "/studio", "/intelligence"].some((h) => isActive(h));

  const entered = useRef(0);
  const hoverOpen = useCallback((e: Pointing) => {
    window.clearTimeout(closeTimer.current);
    if (e.pointerType !== "mouse") return;
    entered.current = performance.now();
    setExpertise(true);
  }, []);
  // somebody who points and clicks in one go wants the panel open: the click must not close what pointing has opened
  const toggle = () => {
    const pointed = performance.now() - entered.current < 700;
    setExpertise((v) => pointed || !v);
  };
  const hoverClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setExpertise(false), 160);
  }, []);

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
          <div className="container-x grid h-16 grid-cols-[1fr_auto] items-center gap-2 sm:gap-6 lg:h-[72px] lg:grid-cols-[1fr_auto_1fr]">
            <Link
              href="/"
              aria-label="VandLabs home"
              className="nav-logo relative z-10 flex h-11 items-center justify-self-start max-[389px]:[&_span_span]:hidden"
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
                    onFocus={() => ahead(getPanel)}
                    onClick={toggle}
                    className={`nav-link ${expertiseActive ? "is-active" : ""}`}
                  >
                    Expertise
                    <ChevronDown
                      className={`size-3.5 transition-transform duration-300 ${expertise ? "rotate-180" : ""}`}
                      strokeWidth={1.75}
                      aria-hidden
                    />
                  </button>
                  <Part get={getPanel} wanted={expertise} onFail={lost(closePanel)} props={{ id: panelId, open: expertise, groups, close: closePanel }} />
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

            <div className="flex items-center justify-self-end sm:gap-2">
              <SearchButton tabIndex={open ? -1 : undefined} onOpen={() => setOpen(false)} />
              <Link href="/contact" tabIndex={open ? -1 : undefined} className="btn btn-primary !hidden h-10 sm:!inline-flex">
                Start a project
              </Link>
              {/* a phone has no room for the links or the longer words; the smallest ones show the logo without its name */}
              <Link href="/contact" tabIndex={open ? -1 : undefined} className="btn btn-primary h-10 !px-3 before:!hidden sm:!hidden">
                Contact
              </Link>
              <button
                ref={toggleRef}
                type="button"
                onPointerDown={() => ahead(getMenu)}
                onFocus={() => ahead(getMenu)}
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

      <Part get={getMenu} wanted={open} onFail={lost(closeMenu)} props={{ open, links, groups, email, isActive, expertiseActive, close: closeMenu, toggle: toggleRef }} />
    </>
  );
}
