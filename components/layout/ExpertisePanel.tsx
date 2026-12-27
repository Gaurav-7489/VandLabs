"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { EASE } from "@/components/motion";
import { MotionProvider } from "@/components/motion/MotionProvider";
import type { Group } from "./menu";
import styles from "./ExpertisePanel.module.css";

/** What opens under "Expertise" in the bar: Studio and Intelligence with their services (components/layout/Nav.tsx, which fetches it in time). */
export function ExpertisePanel({ id, open, groups, close }: { id: string; open: boolean; groups: Group[]; close: () => void }) {
  return (
    <MotionProvider>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            className={`absolute left-1/2 top-[calc(100%+14px)] w-[min(640px,80vw)] border border-line-2 ${styles.panel}`}
            initial={{ opacity: 0, y: -6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -4, x: "-50%", transition: { duration: 0.14 } }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            <div className="grid grid-cols-2">
              {groups.map((group, gi) => (
                <div key={group.division} data-tone={group.division} className={`p-6 ${gi ? "border-l border-line" : ""}`}>
                  <Link
                    href={group.href}
                    onClick={close}
                    className={`group flex items-baseline justify-between gap-3 border-b border-line pb-4 ${styles.reveal}`}
                    style={{ ["--i" as string]: gi * 8 }}
                  >
                    <span>
                      <span className="block text-[17px] font-semibold tracking-[-0.02em] text-fg">{group.name}</span>
                      <span className="mt-1 block text-[13px] leading-snug text-mute">{group.line}</span>
                    </span>
                    <span className="text-signal transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
                      ↗
                    </span>
                  </Link>
                  <ul className="mt-3">
                    {group.items.map((item, ii) => (
                      <li key={item.href} className={styles.reveal} style={{ ["--i" as string]: gi * 8 + ii + 1 }}>
                        <Link
                          href={item.href}
                          onClick={close}
                          className={`group flex min-h-10 items-center justify-between text-[15px] text-fg ${styles.item}`}
                        >
                          <span className="transition-transform duration-200 group-hover:translate-x-1">{item.label}</span>
                          <span className={`text-mute opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${styles.arrow}`} aria-hidden>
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
              onClick={close}
              className={`flex items-center justify-between border-t border-line px-6 py-3.5 text-[14px] text-mute hover:text-fg ${styles.reveal}`}
              style={{ ["--i" as string]: 16 }}
            >
              All services <span aria-hidden>→</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionProvider>
  );
}
