"use client";

import Link from "next/link";
import { useState } from "react";
import type { Service } from "@/lib/content";
import { Reveal, SplitHeading } from "@/components/motion";
import styles from "./Familiar.module.css";

const list = (all: string[]) => all.map((a) => a.charAt(0).toLowerCase() + a.slice(1)).join("; ").replace(/; ([^;]*)$/, "; and $1");

/** The problems behind this service. Mark what is familiar with the red pen, and the first message is half written. */
export function Familiar({ s }: { s: Service }) {
  const [on, setOn] = useState<number[]>([]);
  const said = on.length ? `&said=${[...on].sort().join(".")}` : "";
  return (
    <section id="familiar" aria-labelledby="familiar-title" className={styles.familiar}>
      <div className="container-x">
        <SplitHeading as="h2" id="familiar-title" className="t-h2" text="Does this sound familiar?" />
        <Reveal as="p" delay={0.1} className="mt-3 text-[17px] text-mute">Mark what fits. The red pen is yours.</Reveal>
        <fieldset className={styles.list}>
          <legend className="sr-only">Mark what sounds familiar</legend>
          {s.problems.map((p, i) => (
            <label key={p} data-reveal="split" className={styles.row}>
              <input type="checkbox" checked={on.includes(i)} onChange={(e) => setOn((v) => (e.target.checked ? [...v, i] : v.filter((x) => x !== i)))} />
              <span className={styles.text}>
                {p}
                <svg viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden>
                  <path d="M18 60C8 22 170 6 330 7c150 1 262 15 258 46-4 34-150 42-292 41C150 93 20 82 26 44 30 24 120 10 214 6" />
                </svg>
              </span>
            </label>
          ))}
        </fieldset>
        <div className={styles.foot}>
          <Reveal as="p" className="t-lead max-w-[46ch]">{s.problem}</Reveal>
          <div className={styles.next}>
            <p aria-live="polite" className="text-[17px] leading-[1.45] text-mute">
              {on.length ? `${on.length === 1 ? "One mark" : `${["", "", "Two", "Three"][on.length]} marks`}. We can put ${on.length === 1 ? "it" : "them"} in your message, so you don’t start from an empty page.` : "What you mark becomes the start of your message to us."}
            </p>
            <Link href={`/contact?service=${s.slug}${said}`} className="btn btn-primary mt-6">Tell us about it</Link>
          </div>
        </div>
        <Reveal as="p" className="mt-20 max-w-[60ch] text-[17px] leading-[1.5] text-mute md:mt-28">
          We usually do this for {list(s.audience)}.
        </Reveal>
      </div>
    </section>
  );
}
