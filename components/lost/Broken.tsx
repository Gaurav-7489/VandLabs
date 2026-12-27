"use client";

import { useState } from "react";
import styles from "./Broken.module.css";

/** from lib/content.ts, written in by next.config.ts: this part of every page has to stay small and stand on its own */
const EMAIL = process.env.SITE_EMAIL;

/** A page that has stopped working: the red ball, which was the o of "broke", has dropped out of the sentence. Trying again puts it back. */
export function Broken({ error, retry }: { error: unknown; retry: () => void }) {
  const [back, setBack] = useState(false);
  const digest = (error as { digest?: string } | null)?.digest;
  // after an update of the site, a page that has been open for long asks for files that are gone: only loading it anew helps
  const again = () => {
    setBack(true);
    window.setTimeout(() => {
      if (/ChunkLoad|chunk|dynamically imported/i.test(String(error))) window.location.reload();
      else { setBack(false); retry(); }
    }, 420);
  };
  return (
    <section data-hero data-ambient="0" aria-labelledby="page-title" className="container-x flex min-h-svh flex-col justify-center pb-16 pt-28">
      <h1 id="page-title" className={`t-hero ${styles.words}`} data-back={back ? "" : undefined}>
        <span className="sr-only">Something broke.</span>
        <span aria-hidden>Something br<span className={styles.o}><i /></span>ke.</span>
      </h1>
      <p className="t-lead mt-9 max-w-[36ch]">That is our mistake, not yours. Trying again often helps.</p>
      <div className="btn-row mt-9">
        <button type="button" onClick={again} className="btn btn-primary">Try again</button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load on purpose: what broke may be the way from page to page */}
        <a href="/" className="btn btn-ghost">Go to the home page</a>
      </div>
      <p className="mt-9 max-w-[44ch] text-[16px] text-mute">
        If it happens again, please write to <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Something broke${digest ? ` (${digest})` : ""}`)}`} className="text-fg underline underline-offset-4">{EMAIL}</a>{digest ? ` and mention ${digest}` : ""}.
      </p>
    </section>
  );
}
