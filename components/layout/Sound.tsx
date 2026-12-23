"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Score } from "@/lib/score";

/*
 * Sound is off until the visitor asks for it: browsers require that, and so do most offices. The choice
 * is remembered; on a later visit the music returns with the first click or key press.
 */
const KEY = "vandlabs-sound";
const LEVEL = 1.35;

const listeners = new Set<() => void>();
let on = false;
let ctx: AudioContext | null = null;
let score: Score | null = null;
let timer = 0;
const emit = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

/** Starts the music. Call it directly from a click or key press. */
export async function play() {
  on = true;
  emit();
  try { localStorage.setItem(KEY, "on"); } catch {}
  try {
    // made inside the click, before anything is awaited, or iOS keeps it silent
    ctx ??= new AudioContext({ latencyHint: "playback" });
    void ctx.resume();
    if (!score) {
      const { Score: Made } = await import("@/lib/score");
      score ??= new Made(ctx);
    }
    if (!on) return;
    score.volume(LEVEL, 3);
    window.clearInterval(timer);
    const tick = () => {
      if (ctx?.state !== "running") return;
      score?.schedule(ctx.currentTime + 3);
    };
    tick();
    timer = window.setInterval(tick, 400);
  } catch {
    on = false;
    emit();
  }
}

function stop() {
  on = false;
  emit();
  try { localStorage.setItem(KEY, "off"); } catch {}
  score?.volume(0, 0.9);
  window.setTimeout(() => {
    if (on) return;
    window.clearInterval(timer);
    void ctx?.suspend();
  }, 1500);
}

const useSound = () => useSyncExternalStore(subscribe, () => on, () => false);
const toggle = () => (on ? stop() : void play());

/** The bars of the sound mark: still when off, moving when on. */
function Bars({ playing }: { playing: boolean }) {
  return (
    <span className="sound-bars" data-on={playing ? "" : undefined} aria-hidden>
      <i /><i /><i /><i />
    </span>
  );
}

/** The switch in the navigation. Also carries the music through the site: one is always mounted. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const playing = useSound();

  useEffect(() => {
    // a visitor who had sound on last time gets it back with their first click or key press
    let saved = false;
    try { saved = localStorage.getItem(KEY) === "on"; } catch {}
    const wake = (e: Event) => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      if (!on && !(e.target as Element | null)?.closest?.("[data-sound]")) void play();
    };
    if (saved && !on) {
      window.addEventListener("pointerdown", wake);
      window.addEventListener("keydown", wake);
    }
    const onVisible = () => {
      if (!ctx || !on) return;
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const label = playing ? "Turn sound off" : "Turn sound on";
  return (
    <button
      type="button"
      data-sound
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`flex size-10 shrink-0 items-center justify-center border border-line-2 transition-colors duration-300 hover:border-fg ${className}`}
    >
      <Bars playing={playing} />
    </button>
  );
}

/** The invitation on the opening screen. It leaves with the wordmark, or once it has been taken up. */
export function OpeningSound() {
  const playing = useSound();
  return (
    <button type="button" data-sound data-taken={playing ? "" : undefined} onClick={toggle} className="opening-sound">
      <Bars playing={playing} />
      {playing ? "Sound on" : "Play with sound"}
    </button>
  );
}
