"use client";

import { askForChoice, useChoice } from "@/lib/consent";
import { ANALYTICS } from "@/lib/stored";

export function CookieSettings({ className, children = "Cookie settings" }: { className?: string; children?: string }) {
  return <button type="button" onClick={askForChoice} className={className}>{children}</button>;
}

/** On the cookie page: what this visitor has answered. */
export function YourChoice() {
  const c = useChoice();
  const all = c && c.preferences && (!ANALYTICS || c.statistics);
  return <p aria-live="polite">{!c ? "On this device you haven’t chosen yet, so only what is necessary is kept." : all ? "On this device you accepted all of it." : c.preferences || c.statistics ? `On this device you accepted the necessary part and ${c.preferences ? "preferences" : "statistics"}.` : "On this device you accepted only what is necessary."}</p>;
}
