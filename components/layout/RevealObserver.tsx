"use client";

import { useEffect } from "react";

/** What waits for its moment, and how far above the lower edge of the window that is (below it, for a plus). */
const KINDS = [["[data-reveal]", "12%"], ["[data-rise]", "-8%"]] as const;

/** An attribute, not a class, so that React never takes it away when it writes an element's className again. */
function show(el: HTMLElement) {
  if (el.dataset.rise === "list") el.querySelectorAll<HTMLElement>("[data-rise-item]").forEach((item, i) => item.style.setProperty("--i", String(i)));
  el.dataset.in = "";
}

/**
 * Says when something comes into sight: [data-reveal] and [data-rise] get `data-in`, once, and the styles do the
 * rest. The window it watches reaches up without an end, so whatever a jump (a link, the End key) carries past is
 * shown as well, and nothing has to be measured while the page is scrolled.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    const waiting = KINDS.map(([kind]) => `${kind}:not([data-in])`).join();
    // the scripts came so late that the page had stopped waiting for them (lib/welcome.ts): what is in sight stays
    if (!root.classList.contains("js")) {
      document.querySelectorAll<HTMLElement>(waiting).forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) show(el); });
      root.classList.add("js");
    }
    root.dataset.alive = "";

    const watchers = KINDS.map(([kind, line]) => {
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          show(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      }, { rootMargin: `100000px 0px ${line} 0px` });
      return { kind, io };
    });
    const find = (within: Element) => watchers.forEach(({ kind, io }) => {
      if (within.matches(`${kind}:not([data-in])`)) io.observe(within);
      within.querySelectorAll(`${kind}:not([data-in])`).forEach((el) => io.observe(el));
    });
    find(document.body);
    // and in what is put on the page later: the next page, a part that is opened
    const later = new MutationObserver((changes) => {
      for (const c of changes) c.addedNodes.forEach((n) => { if (n instanceof Element) find(n); });
    });
    later.observe(document.body, { childList: true, subtree: true });
    return () => {
      later.disconnect();
      watchers.forEach(({ io }) => io.disconnect());
    };
  }, []);
  return null;
}
