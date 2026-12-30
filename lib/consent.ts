"use client";

import { useSyncExternalStore } from "react";

/** What a visitor has agreed to (see lib/stored.ts for what that is about), and the letter that is only kept with a yes. */
export type Choice = { preferences: boolean; statistics: boolean };

const NAME = "vl_choice";
const VERSION = "1";
export const HALF_A_YEAR = 60 * 60 * 24 * 182;

/** Opens the settings: "Cookie settings" at the foot of every page. */
export const askForChoice = () => window.dispatchEvent(new Event("vl:choices"));

let seen = "", held: Choice | null = null;
/** What was chosen; null while nothing has been. */
export function readChoice(): Choice | null {
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${NAME}=`))?.slice(NAME.length + 1) ?? "";
  if (raw === seen) return held;
  seen = raw;
  const [version, preferences, statistics] = raw.split(".");
  return (held = version === VERSION ? { preferences: preferences === "1", statistics: statistics === "1" } : null);
}

/** Keeps the choice, and at once forgets what has been taken back. */
export function saveChoice(c: Choice) {
  document.cookie = `${NAME}=${VERSION}.${+c.preferences}.${+c.statistics}; Max-Age=${HALF_A_YEAR}; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
  if (!c.preferences) forgetLetter();
  if (!c.statistics) {
    const host = window.location.hostname.split(".");
    for (const name of document.cookie.split("; ").map((x) => x.split("=")[0]).filter((n) => /^_ga/.test(n))) {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      for (let i = 0; i < host.length; i++) document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${host.slice(i).join(".")}`;
    }
  }
  window.dispatchEvent(new Event("vl:chosen"));
}

const listen = (heard: () => void) => {
  window.addEventListener("vl:chosen", heard);
  return () => window.removeEventListener("vl:chosen", heard);
};
export const useChoice = () => useSyncExternalStore(listen, readChoice, () => null);

/** A browser that asks not to be tracked (Global Privacy Control) has already answered. */
export const saysNo = () => (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

/* The letter on /contact that has been begun. The page never learns whether it was sent, so it stays until a new one is started. */
const LETTER = "vl-letter";
const MONTH = 1000 * 60 * 60 * 24 * 30;

export function readLetter(): Record<string, unknown> | null {
  try {
    const { at, words } = JSON.parse(localStorage.getItem(LETTER) ?? "{}");
    if (readChoice()?.preferences && Date.now() - at < MONTH && words && typeof words === "object") return words;
    localStorage.removeItem(LETTER);
  } catch { /* private windows and full storage: then it is not kept */ }
  return null;
}
export function keepLetter(words: Record<string, string>) {
  try {
    if (readChoice()?.preferences && Object.values(words).some((w) => w.trim())) localStorage.setItem(LETTER, JSON.stringify({ at: Date.now(), words }));
    else localStorage.removeItem(LETTER);
  } catch { /* as above */ }
}
export function forgetLetter() {
  try { localStorage.removeItem(LETTER); } catch { /* as above */ }
}
