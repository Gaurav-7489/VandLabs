"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/Toaster";
import { readChoice, saveChoice, type Choice } from "@/lib/consent";
import { ANALYTICS, KINDS } from "@/lib/stored";
import { Cookie } from "./Cookie";
import styles from "./Consent.module.css";

/**
 * The question about cookies, and the settings behind it. The cookie on offer is the red ball: saying yes to all
 * takes bites out of it, a no lets it roll away whole. Both answers are one click, side by side and look the same.
 */
export function ConsentPanel({ view, onClose }: { view: "ask" | "settings"; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(view === "settings");
  const [want, setWant] = useState<Choice>(() => readChoice() ?? { preferences: false, statistics: false });
  const [end, setEnd] = useState<"eaten" | "left" | "">("");

  // what floats at the bottom of the page moves up while this is there
  useEffect(() => {
    const el = panel.current!, root = document.documentElement;
    const lift = new ResizeObserver(() => root.style.setProperty("--lift", `${Math.min(el.offsetHeight + 12, window.innerHeight * 0.4)}px`));
    lift.observe(el);
    root.dataset.asking = "";
    if (view === "settings") el.focus({ preventScroll: true });
    return () => { lift.disconnect(); root.style.removeProperty("--lift"); delete root.dataset.asking; };
  }, [view]);

  const answer = (c: Choice) => {
    if (end) return;
    saveChoice(c);
    const all = c.preferences && (!ANALYTICS || c.statistics), still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnd(all ? "eaten" : "left");
    window.setTimeout(() => {
      onClose();
      toast(all ? "Thank you. You can change this at the foot of any page." : "Saved. You can change this at the foot of any page.");
    }, still ? 0 : all ? 1150 : 900);
  };

  return (
    <div ref={panel} role="dialog" aria-label="Cookies" aria-describedby="cookies-say" tabIndex={-1} className={styles.panel} data-end={end || undefined} onKeyDown={(e) => { if (e.key === "Escape" && view === "settings") onClose(); }}>
      <div className={styles.ask}>
        <span className={styles.plate}><Cookie className={styles.cookie} /></span>
        <p id="cookies-say" className={styles.say}>
          The site works without cookies. With your yes it also keeps a letter you have begun to write{ANALYTICS ? ", and counts which pages are read" : ""}. <Link href="/cookies" className="link-underline" onClick={() => { if (view === "settings") onClose(); }}>What we store</Link>
        </p>
        <div className={styles.buttons}>
          <button type="button" className={styles.answer} onClick={() => answer({ preferences: true, statistics: true })}>Accept all</button>
          <button type="button" className={styles.answer} onClick={() => answer({ preferences: false, statistics: false })}>Only necessary</button>
          {open ? null : <button type="button" className={styles.choose} aria-expanded={false} onClick={() => setOpen(true)}>Choose</button>}
        </div>
      </div>
      {open ? (
        <form className={styles.settings} onSubmit={(e) => { e.preventDefault(); answer(want); }}>
          {KINDS.map(({ kind, name, body }) => (
            <label key={kind} className={styles.kind}>
              <span><b>{name}</b> {body}</span>
              {kind === "necessary" ? <em>Always on</em> : <input type="checkbox" role="switch" checked={want[kind]} onChange={(e) => setWant({ ...want, [kind]: e.target.checked })} />}
            </label>
          ))}
          <div className={styles.save}>
            <button type="submit" className={styles.answer}>Save my choice</button>
            {view === "settings" ? <button type="button" className={styles.choose} onClick={onClose}>Close</button> : null}
          </div>
        </form>
      ) : null}
    </div>
  );
}
