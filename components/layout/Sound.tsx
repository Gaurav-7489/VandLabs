"use client";

import { useEffect, useSyncExternalStore } from "react";
import { sound } from "@/lib/sound";

const INTERACTIVE = "a[href],button,[role='button'],summary,select,input[type='checkbox'],input[type='radio']";

/** Plays hover and click tones for every interactive element on the page. */
export function SoundBridge() {
  useEffect(() => {
    sound.init();
    let current: Element | null = null;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest(INTERACTIVE) ?? null;
      if (el && el !== current && !el.hasAttribute("data-silent")) sound.play("hover");
      current = el;
    };
    const down = (e: PointerEvent) => {
      sound.unlock();
      const el = (e.target as Element | null)?.closest(INTERACTIVE);
      if (el && !el.hasAttribute("data-silent")) sound.play("click");
    };
    const key = (e: KeyboardEvent) => {
      sound.unlock();
      if ((e.key === "Enter" || e.key === " ") && (e.target as Element | null)?.closest?.(INTERACTIVE)) sound.play("click");
    };
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return null;
}

export function useSoundOn() {
  return useSyncExternalStore(
    (cb) => sound.subscribe(cb),
    () => sound.isOn(),
    () => false,
  );
}

export function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSoundOn();
  return (
    <button
      type="button"
      data-silent
      onClick={() => sound.set(!on)}
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      className={`group inline-flex h-11 items-center gap-2.5 rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-mute transition-colors hover:border-line-2 hover:text-fg ${className}`}
    >
      <span className={`sound-bars ${on ? "is-on" : ""}`} aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="hidden sm:inline">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
