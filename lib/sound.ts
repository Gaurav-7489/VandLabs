"use client";

/**
 * Interface tones synthesised with the Web Audio API: nothing to download, no latency.
 * Sound is off until the visitor turns it on; the choice is remembered in localStorage.
 */

export type Tone = "hover" | "click" | "open" | "close" | "nav" | "toggle" | "arrive" | "select";

const KEY = "vl-sound";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = false;
const listeners = new Set<(on: boolean) => void>();

function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC({ latencyHint: "interactive" });
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function blip(freq: number, end: number, dur: number, gain: number, type: OscillatorType = "sine", at = 0) {
  const c = ctx!;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, gain: number, from: number, to: number, at = 0) {
  const c = ctx!;
  const t = c.currentTime + at;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master!);
  src.start(t);
  src.stop(t + dur + 0.02);
}

let lastHover = 0;

export const sound = {
  isOn: () => enabled,
  init() {
    if (typeof window === "undefined") return;
    try {
      enabled = localStorage.getItem(KEY) === "on";
    } catch {}
    listeners.forEach((l) => l(enabled));
  },
  set(on: boolean) {
    enabled = on;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch {}
    if (on) {
      ensure();
      sound.play("toggle", true);
    }
    listeners.forEach((l) => l(on));
  },
  subscribe(l: (on: boolean) => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  /** Called from a user gesture so the audio context may start. */
  unlock() {
    if (enabled) ensure();
  },
  play(tone: Tone, force = false) {
    if (!enabled && !force) return;
    if (!ensure() || !master) return;
    switch (tone) {
      case "hover": {
        const now = performance.now();
        if (now - lastHover < 45) return;
        lastHover = now;
        blip(1900, 1500, 0.05, 0.035, "sine");
        break;
      }
      case "click":
        blip(720, 360, 0.09, 0.12, "triangle");
        noise(0.04, 0.05, 4000, 2000);
        break;
      case "open":
        blip(392, 392, 0.18, 0.07, "sine");
        blip(587, 587, 0.22, 0.06, "sine", 0.06);
        noise(0.25, 0.03, 600, 2400);
        break;
      case "close":
        blip(587, 587, 0.16, 0.06, "sine");
        blip(392, 392, 0.2, 0.06, "sine", 0.05);
        noise(0.2, 0.025, 2400, 600);
        break;
      case "nav":
        noise(0.42, 0.06, 300, 3200);
        blip(110, 70, 0.4, 0.1, "sine");
        break;
      case "toggle":
        blip(660, 660, 0.12, 0.07, "sine");
        blip(990, 990, 0.18, 0.06, "sine", 0.07);
        break;
      case "select":
        [523.25, 659.25, 783.99].forEach((f, i) => blip(f, f, 0.32, 0.06, "sine", i * 0.06));
        break;
      case "arrive":
        [130.81, 196, 261.63, 392].forEach((f, i) => blip(f, f * 1.002, 1.8, 0.05, "sine", i * 0.08));
        noise(1.2, 0.02, 200, 1600);
        break;
    }
  },
};
