"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type Lenis from "lenis";
import type { Project } from "@/lib/content";
import styles from "./ProjectSheet.module.css";

const Open = createContext<(slug: string) => void>(() => {});
/** Opens a project in the sheet. Projects with a page of their own are linked to instead. */
export const useOpenProject = () => useContext(Open);

const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

/** One native dialog for every project, so focus, Escape and the backdrop come from the browser. */
export function ProjectSheetProvider({ projects: inSheet, children }: { projects: Omit<Project, "kind" | "more" | "tone" | "href">[]; children: ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const open = useCallback((s: string) => {
    if (inSheet.some((p) => p.slug === s)) setSlug(s);
  }, [inSheet]);

  // /works#sck-aviation opens that project directly
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (inSheet.some((p) => p.slug === h)) setSlug(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [inSheet]);

  useEffect(() => {
    const d = dialog.current;
    if (!d || !slug) return;
    if (!d.open) d.showModal();
    lenis()?.stop();
    body.current?.scrollTo(0, 0);
    window.history.replaceState(window.history.state, "", `#${slug}`);
  }, [slug]);
  useEffect(() => () => lenis()?.start(), []);

  const closed = () => {
    setSlug(null);
    lenis()?.start();
    window.history.replaceState(window.history.state, "", window.location.pathname);
  };

  const p = inSheet.find((x) => x.slug === slug);
  const next = p ? inSheet[(inSheet.indexOf(p) + 1) % inSheet.length] : null;

  return (
    <Open.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-labelledby="sheet-title"
        onClose={closed}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        {p ? (
          <div ref={body} className={styles.body} data-lenis-prevent>
            <div className={styles.bar}>
              <p className="text-[15px] text-mute">{p.state}</p>
              <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
            <div key={p.slug} className={styles.in}>
              <div className={styles.screens}>
                <Image src={p.image} alt={p.alt} width={1600} height={1000} sizes="(min-width: 1100px) 1000px, 100vw" className={styles.wide} />
                {p.phone ? <Image src={p.phone} alt={`${p.name} on a phone`} width={480} height={1040} sizes="220px" className={styles.phone} /> : null}
              </div>
              <div className={styles.copy}>
                <div>
                  <h2 id="sheet-title" className="t-section">
                    {p.name}
                  </h2>
                  <p className="t-lead mt-4 max-w-[34ch]">{p.line}</p>
                </div>
                <div>
                  <p className="t-body max-w-[52ch] text-mute">{p.about}</p>
                  <p className="mt-5 text-[16px]">
                    <span className="font-semibold">Made with</span> <span className="text-mute">{p.made.join(", ")}</span>
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
                    {p.live ? (
                      <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        Open {p.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                    {next ? (
                      <button type="button" className="text-link" onClick={() => setSlug(next.slug)}>
                        Next: {next.name}
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </Open.Provider>
  );
}

/** Opens a project in the sheet, or its own page if it has one. */
export function OpenProject({ slug, href, className, children, label }: { slug: string; href?: string; className?: string; children: ReactNode; label?: string }) {
  const open = useOpenProject();
  if (href) return <Link href={href} className={className} aria-label={label}>{children}</Link>;
  return (
    <button type="button" className={className} aria-label={label} onClick={() => open(slug)}>
      {children}
    </button>
  );
}
