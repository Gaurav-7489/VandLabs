/**
 * The site's score: an original ambient theme, synthesised in the browser as it plays (no audio files).
 *
 *   ground   a low drone on D that never leaves
 *   pad      four slow chords, each breathing in and out over the next
 *   theme    a four-note motif (D A F E) and its answers, on soft struck tones, in a long reverb
 *   air      filtered noise: water in the opening, wind over the city, stillness further down
 *   pulse    a quiet heartbeat and plucked figure where the page is about systems
 *
 * One piece throughout; each scene only changes the balance (MOODS), so moving through the page sounds
 * like moving through a single recording. Works on any BaseAudioContext, so it can be rendered offline.
 */

export type Mood = "liquid" | "studio" | "network" | "city" | "earth" | "calm" | "work" | "systems" | "meet";
type Mix = { pad: number; theme: number; air: number; tone: number; pulse: number; open: number };

/** open: how bright the pad is (its filter, in Hz); tone: the colour of the air, in Hz */
export const MOODS: Record<Mood, Mix> = {
  liquid: { pad: 0.75, theme: 0.55, air: 0.85, tone: 320, pulse: 0, open: 520 },
  studio: { pad: 1, theme: 0.95, air: 0.3, tone: 700, pulse: 0, open: 1150 },
  network: { pad: 0.7, theme: 0.45, air: 0.22, tone: 1500, pulse: 1, open: 850 },
  city: { pad: 0.9, theme: 0.75, air: 0.6, tone: 620, pulse: 0.4, open: 1000 },
  earth: { pad: 1.15, theme: 1, air: 0.45, tone: 1100, pulse: 0, open: 1900 },
  calm: { pad: 0.8, theme: 0.6, air: 0.25, tone: 500, pulse: 0, open: 750 },
  work: { pad: 0.85, theme: 0.8, air: 0.15, tone: 700, pulse: 0.12, open: 1050 },
  systems: { pad: 0.7, theme: 0.45, air: 0.15, tone: 1200, pulse: 0.75, open: 900 },
  meet: { pad: 1.1, theme: 1, air: 0.35, tone: 800, pulse: 0, open: 1500 },
};

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const BAR = 9; // seconds a chord is held
/** Dm(add9), Bbmaj7, Fmaj9, C(add9) over D: open voicings, no hurry to resolve */
const CHORDS = [
  [50, 57, 64, 65, 69],
  [46, 53, 62, 65, 69],
  [53, 57, 60, 64, 67],
  [48, 55, 62, 64, 67],
];
/** the theme, bar by bar: seconds into the bar and note */
const THEME: [number, number][][] = [
  [[0.6, 74], [2.1, 81], [4.2, 77], [6.3, 76]],
  [[1.2, 74], [4.8, 70]],
  [[0.6, 72], [2.1, 79], [4.2, 76], [6.3, 81]],
  [[1.2, 79], [3.3, 76], [6.0, 74]],
  [[0.6, 86], [3.0, 81], [6.3, 84]],
  [[2.1, 82], [5.1, 77]],
  [[0.6, 84], [2.1, 81], [4.8, 79]],
  [[1.2, 76], [5.4, 74]],
];

export class Score {
  private master: GainNode;
  private wet: GainNode;
  private bus: Record<"pad" | "theme" | "air" | "pulse", GainNode>;
  private airTone: BiquadFilterNode;
  private padTone: BiquadFilterNode;
  private noise: AudioBuffer;
  private bar = 0;
  private beat = 0;
  private start: number;
  private rand = 7;

  constructor(private ctx: BaseAudioContext) {
    const c = ctx;
    this.start = c.currentTime + 0.15;
    const squeeze = c.createDynamicsCompressor();
    squeeze.threshold.value = -16;
    squeeze.ratio.value = 3;
    squeeze.attack.value = 0.03;
    squeeze.release.value = 0.4;
    this.master = c.createGain();
    this.master.gain.value = 0;
    this.master.connect(squeeze).connect(c.destination);

    this.noise = c.createBuffer(1, c.sampleRate * 6, c.sampleRate);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = this.random() * 2 - 1;

    // a large, dark hall
    const hall = c.createBuffer(2, Math.floor(c.sampleRate * 5.5), c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = hall.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length;
        low += (this.random() * 2 - 1 - low) * (0.55 - 0.45 * t); // the tail loses its brightness first
        d[i] = low * Math.pow(1 - t, 2.6) * Math.min(1, i / 900);
      }
    }
    const reverb = c.createConvolver();
    reverb.buffer = hall;
    this.wet = c.createGain();
    this.wet.gain.value = 0.9;
    this.wet.connect(reverb).connect(this.master);

    const bus = (dry: number, wet: number) => {
      const g = c.createGain();
      g.gain.value = 0;
      const d = c.createGain();
      d.gain.value = dry;
      const w = c.createGain();
      w.gain.value = wet;
      g.connect(d).connect(this.master);
      g.connect(w).connect(this.wet);
      return g;
    };
    this.bus = { pad: bus(0.7, 0.55), theme: bus(0.5, 0.9), air: bus(0.8, 0.2), pulse: bus(0.8, 0.45) };

    this.padTone = c.createBiquadFilter();
    this.padTone.type = "lowpass";
    this.padTone.frequency.value = 500;
    this.padTone.Q.value = 0.4;
    this.padTone.connect(this.bus.pad);

    // the drone, very slightly unsteady
    for (const [m, g] of [[38, 0.085], [45, 0.035], [26, 0.06]] as const) {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = hz(m);
      const v = c.createGain();
      v.gain.value = g;
      const sway = c.createOscillator();
      sway.frequency.value = 0.05 + m * 0.0006;
      const depth = c.createGain();
      depth.gain.value = g * 0.35;
      sway.connect(depth).connect(v.gain);
      o.connect(v).connect(this.master);
      o.start();
      sway.start();
    }

    // the air, with a swell like water or wind
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    this.airTone = c.createBiquadFilter();
    this.airTone.type = "lowpass";
    this.airTone.frequency.value = 320;
    this.airTone.Q.value = 0.8;
    const swell = c.createGain();
    swell.gain.value = 0.085;
    for (const [f, d] of [[0.09, 0.04], [0.23, 0.018]]) {
      const l = c.createOscillator();
      l.frequency.value = f;
      const a = c.createGain();
      a.gain.value = d;
      l.connect(a).connect(swell.gain);
      l.start();
    }
    src.connect(this.airTone).connect(swell).connect(this.bus.air);
    src.start();
  }

  private random() {
    this.rand = (this.rand * 16807) % 2147483647;
    return this.rand / 2147483647;
  }

  volume(v: number, seconds = 2) {
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(v, t, seconds / 3);
  }

  mood(m: Mood, seconds = 3.5) {
    const x = MOODS[m];
    const t = this.ctx.currentTime;
    const k = seconds / 3;
    this.bus.pad.gain.setTargetAtTime(x.pad, t, k);
    this.bus.theme.gain.setTargetAtTime(x.theme, t, k);
    this.bus.air.gain.setTargetAtTime(x.air, t, k);
    this.bus.pulse.gain.setTargetAtTime(x.pulse, t, k);
    this.padTone.frequency.setTargetAtTime(x.open, t, k);
    this.airTone.frequency.setTargetAtTime(x.tone, t, k);
  }

  /** Writes the piece up to a moment in time. Called ahead of the clock, a little at a time. */
  schedule(until: number) {
    // after a long pause, carry on from now rather than playing what was missed
    const now = this.ctx.currentTime;
    const late = Math.floor((now - this.start) / BAR);
    if (late > this.bar) {
      this.bar = late;
      this.beat = Math.max(this.beat, late * 12);
    }
    while (this.start + this.bar * BAR < until) {
      const t = this.start + this.bar * BAR;
      CHORDS[this.bar % 4].forEach((m, i) => this.voice(m, Math.max(now, t), i));
      for (const [at, m] of THEME[this.bar % 8]) if (t + at > now) this.strike(m, t + at + this.random() * 0.05, 0.07 + this.random() * 0.025);
      this.bar++;
    }
    const step = BAR / 12;
    while (this.start + this.beat * step < until) {
      const t = this.start + this.beat * step;
      if (t > now) {
        if (this.beat % 4 === 0) this.thump(t);
        const chord = CHORDS[Math.floor(this.beat / 12) % 4];
        if (this.beat % 3 !== 2) this.pluck(chord[(this.beat * 2) % 5] + 24, t);
      }
      this.beat++;
    }
  }

  private voice(m: number, t: number, i: number) {
    const c = this.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.034, t + 3.2 + i * 0.35);
    g.gain.setValueAtTime(0.034, t + BAR - 1.5);
    g.gain.linearRampToValueAtTime(0, t + BAR + 4);
    const pan = c.createStereoPanner();
    pan.pan.value = (i - 2) * 0.32;
    for (const cents of [-7, 6]) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz(m);
      o.detune.value = cents + (this.random() - 0.5) * 3;
      o.connect(g);
      o.start(t);
      o.stop(t + BAR + 4.1);
    }
    g.connect(pan).connect(this.padTone);
  }

  /** a felt-soft struck tone */
  private strike(m: number, t: number, level: number, to: AudioNode = this.bus.theme) {
    const c = this.ctx;
    for (const [ratio, amp, decay] of [[1, 1, 3.6], [2, 0.3, 1.8], [3.01, 0.08, 0.7]]) {
      const o = c.createOscillator();
      o.frequency.value = hz(m) * ratio;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level * amp, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g).connect(to);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }

  private pluck(m: number, t: number) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = hz(m);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.022, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(this.bus.pulse);
    o.start(t);
    o.stop(t + 0.55);
  }

  private thump(t: number) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(82, t);
    o.frequency.exponentialRampToValueAtTime(43, t + 0.16);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.17, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(g).connect(this.bus.pulse);
    o.start(t);
    o.stop(t + 0.6);
  }

  /** the interface: a breath of a tone under the pointer, a clearer pair when something is chosen */
  touch(kind: "hover" | "press") {
    const t = this.ctx.currentTime + 0.005;
    if (kind === "hover") this.strike(93, t, 0.007, this.master);
    else {
      this.strike(81, t, 0.03, this.wet);
      this.strike(88, t + 0.08, 0.024, this.wet);
    }
  }

  /** one scene giving way to the next: a long breath of air that rises and falls */
  sweep() {
    const c = this.ctx;
    const t = c.currentTime + 0.01;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(180, t);
    f.frequency.exponentialRampToValueAtTime(1500, t + 1.1);
    f.frequency.exponentialRampToValueAtTime(260, t + 2.8);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.075, t + 1);
    g.gain.linearRampToValueAtTime(0, t + 2.8);
    s.connect(f).connect(g).connect(this.wet);
    s.start(t);
    s.stop(t + 3);
  }
}
