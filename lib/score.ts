/**
 * The site's music: one calm, original theme, synthesised in the browser as it plays (no audio files).
 * Four slow chords breathe in and out over each other, and a sparse melody of soft tones sits in a long
 * reverb above them. Nothing else: no effects, no interface sounds, and it does not react to the page.
 * Works on any BaseAudioContext, so it can also be rendered offline.
 */

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const BAR = 10; // seconds a chord is held
/** Fmaj9, C(add9), Dm9, Bbmaj9: open voicings that resolve gently into one another */
const CHORDS = [
  [41, 53, 60, 64, 67, 69],
  [36, 55, 60, 62, 64, 71],
  [38, 53, 57, 60, 64, 69],
  [34, 53, 57, 60, 62, 65],
];
/** the melody, bar by bar: seconds into the bar and note */
const THEME: [number, number][][] = [
  [[1, 72], [3.5, 76], [6, 79]],
  [[1, 74], [4.8, 72]],
  [[1, 69], [3.5, 72], [6, 76]],
  [[1, 74], [5.4, 69]],
  [[1, 76], [3.5, 79], [6, 84]],
  [[1, 79], [4.8, 76]],
  [[1, 72], [3.5, 77], [6, 76]],
  [[1.8, 72]],
];

export class Score {
  private master: GainNode;
  private pad: BiquadFilterNode;
  private bells: GainNode;
  private bar = 0;
  private start: number;
  private rand = 7;

  constructor(private ctx: BaseAudioContext) {
    const c = ctx;
    this.start = c.currentTime + 0.1;
    this.master = c.createGain();
    this.master.gain.value = 0;
    this.master.connect(c.destination);

    // a large, dark hall
    const hall = c.createBuffer(2, Math.floor(c.sampleRate * 6), c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = hall.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / d.length;
        low += (this.random() * 2 - 1 - low) * (0.4 - 0.33 * t); // the tail loses its brightness first
        d[i] = low * Math.pow(1 - t, 2.4) * Math.min(1, i / 1400);
      }
    }
    const reverb = c.createConvolver();
    reverb.buffer = hall;
    reverb.connect(this.master);
    const send = (dry: number, wet: number) => {
      const g = c.createGain();
      const d = c.createGain();
      d.gain.value = dry;
      const w = c.createGain();
      w.gain.value = wet;
      g.connect(d).connect(this.master);
      g.connect(w).connect(reverb);
      return g;
    };
    this.pad = c.createBiquadFilter();
    this.pad.type = "lowpass";
    this.pad.frequency.value = 780;
    this.pad.Q.value = 0.2;
    this.pad.connect(send(0.75, 0.5));
    // the pad opens and closes very slowly, like breath
    const breath = c.createOscillator();
    breath.frequency.value = 0.035;
    const depth = c.createGain();
    depth.gain.value = 240;
    breath.connect(depth).connect(this.pad.frequency);
    breath.start();
    this.bells = send(0.4, 0.95);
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

  /** Writes the piece up to a moment in time. Called ahead of the clock, a little at a time. */
  schedule(until: number) {
    const now = this.ctx.currentTime;
    // after a long pause, carry on from now rather than playing what was missed
    this.bar = Math.max(this.bar, Math.floor((now - this.start) / BAR));
    while (this.start + this.bar * BAR < until) {
      const t = this.start + this.bar * BAR;
      CHORDS[this.bar % 4].forEach((m, i) => this.voice(m, Math.max(now, t), i));
      for (const [at, m] of THEME[this.bar % 8]) if (t + at > now) this.tone(m, t + at + this.random() * 0.08);
      this.bar++;
    }
  }

  private voice(m: number, t: number, i: number) {
    const c = this.ctx;
    const level = i ? 0.03 : 0.075;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 3.6 + i * 0.3);
    g.gain.setValueAtTime(level, t + BAR - 1);
    g.gain.linearRampToValueAtTime(0, t + BAR + 4.5);
    const pan = c.createStereoPanner();
    pan.pan.value = i ? (i - 3) * 0.28 : 0;
    for (const cents of i ? [-5, 5] : [0]) {
      const o = c.createOscillator();
      o.type = i ? "triangle" : "sine";
      o.frequency.value = hz(m);
      o.detune.value = cents;
      o.connect(g);
      o.start(t);
      o.stop(t + BAR + 4.6);
    }
    g.connect(pan).connect(this.pad);
  }

  /** a soft, felt-like tone */
  private tone(m: number, t: number) {
    const c = this.ctx;
    for (const [ratio, amp, decay] of [[1, 0.06, 4.5], [2, 0.011, 2.2]]) {
      const o = c.createOscillator();
      o.frequency.value = hz(m) * ratio;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g).connect(this.bells);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  }
}
