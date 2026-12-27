"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { EASE } from "@/components/motion";
import { MotionProvider } from "@/components/motion/MotionProvider";
import type { Group, Links } from "./menu";

/** The menu on small screens: a dialog over the page that keeps the focus, closes on Escape and holds the page still (components/layout/Nav.tsx, which fetches it in time). */
export function SiteMenu({ open, links, groups, email, isActive, expertiseActive, close, toggle }: {
  open: boolean;
  links: Links;
  groups: Group[];
  email: string;
  isActive: (href: string) => boolean;
  expertiseActive: boolean;
  close: () => void;
  toggle: RefObject<HTMLButtonElement | null>;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const lenis = () => (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis()?.stop();
    document.body.style.overflow = "hidden";
    const focusables = () => Array.from(panel.current?.querySelectorAll<HTMLElement>("a,button") ?? []);
    const first = requestAnimationFrame(() => focusables()[0]?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const f = [toggle.current!, ...focusables()];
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
      cancelAnimationFrame(first);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis()?.start();
    };
  }, [open, close, toggle]);

  return (
    <MotionProvider>
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            ref={panel}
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
              <MobileNav links={links} groups={groups} isActive={isActive} expertiseActive={expertiseActive} close={close} />

              <motion.div
                className="mt-auto grid gap-6 sm:grid-cols-2 sm:items-end"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.5 } }}
              >
                <div>
                  <p className="t-eyebrow mb-2">Email</p>
                  <a href={`mailto:${email}`} className="text-link text-lg">
                    {email}
                  </a>
                </div>
                <Link href="/contact" onClick={close} className="btn btn-primary w-full sm:w-auto sm:justify-self-end">
                  Start a project
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionProvider>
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
  groups,
  isActive,
  expertiseActive,
  close,
}: {
  links: Links;
  groups: Group[];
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
                  {groups.map((group) => {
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
                            {group.name}
                          </span>
                          <ChevronDown aria-hidden className={`size-5 text-mute transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.ul id={listId} key="list" className="overflow-hidden pl-5" {...reveal}>
                              <li>
                                <Link href={group.href} onClick={close} className="flex min-h-11 items-center justify-between text-[16px] font-medium text-fg">
                                  {group.name} overview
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
