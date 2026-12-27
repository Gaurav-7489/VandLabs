import { follow } from "@/lib/follow";
import { clamp, span } from "@/lib/scene";

/**
 * The opening as a story: the wordmark, Studio, the way through its o, and Intelligence in five steps. Scrolling
 * says which part is on. The camera follows the scroll itself; what the records do plays on time once its step is
 * reached, so it is never left half done and never rushed, and it runs backward in the same way.
 */
const PARTS = [["word", 0.35], ["studio", 1.1], ["through", 0.75], ["listen", 0.3], ["connect", 0.5], ["reason", 0.4], ["approve", 0.7], ["act", 0.45]] as const;
export type Part = (typeof PARTS)[number][0];

/** How many screens of scrolling the opening takes. */
export const SCREENS = PARTS.reduce((s, [, n]) => s + n, 0);
/** Where each part begins, 0 to 1. */
export const START = Object.fromEntries(PARTS.map(([name], i) => [name, PARTS.slice(0, i).reduce((s, [, n]) => s + n, 0) / SCREENS])) as Record<Part, number>;

/** How Intelligence works on a business, as five steps. An approach, not a project or a result. */
export const APPROACH = [
  { part: "listen", name: "Listen", body: "We map how the work really moves today." },
  { part: "connect", name: "Connect", body: "Scattered records become one reliable source." },
  { part: "reason", name: "Reason", body: "Models sort, draft and flag what matters." },
  { part: "approve", name: "Approve", body: "A person signs off when judgement is needed." },
  { part: "act", name: "Act", body: "Systems carry it out, and report back." },
] as const;

/** Seconds into Intelligence's part by which each step has played. The question waits until it is answered. */
const DONE = { listen: 1.3, connect: 4.3, reason: 6.2, approve: 7.3, answer: 8.2, act: 10.8 };

export function makeStory() {
  let q = 0;
  const now = {
    /** what is on; "gone" once the city has the screen */
    at: "word" as Part | "gone",
    /** the scroll, with a little weight */
    p: 0,
    /** seconds since "Studio" began to rise; back down again when it leaves */
    here: 0,
    /** 0 to 1: how far the camera is through the ring */
    out: 0,
    /** the records: together, read, asking, seconds since the yes, down */
    form: 0,
    lit: 0,
    card: 0,
    nod: -1,
    fall: 0,
    /** the visitor pressed the button */
    said: false,
  };
  const goal = (p: number) => (p >= START.act ? DONE.act : p >= START.approve ? (now.said ? DONE.answer : DONE.approve) : p >= START.reason ? DONE.reason : p >= START.connect ? DONE.connect : p >= START.listen - 0.01 ? DONE.listen : 0);

  const show = () => {
    const { p } = now, done = q >= DONE.act - 0.02;
    now.out = clamp((p - START.through) / (START.listen + 0.01 - START.through));
    now.form = clamp((q - 1.25) / 2.9);
    now.lit = clamp((q - 4.45) / 1.6);
    now.card = span(q, 6.2, 7.2) * (1 - span(q, 7.45, 8));
    now.nod = q > 7.75 ? q - 7.75 : -1;
    now.fall = clamp((q - 8.25) / 2.5);
    now.at = p < START.studio ? "word" : p < START.through + 0.02 ? "studio" : done && p >= START.act ? "gone" : q <= 0.02 ? "through" : q < 1.35 ? "listen" : q < 4.35 ? "connect" : q < 6.25 ? "reason" : q < 8.1 ? "approve" : "act";
  };

  return Object.assign(now, {
    step(raw: number, past: boolean, dt: number) {
      now.p = follow(now.p, raw, dt, 4.2, 0.26);
      if (now.p < START.approve - 0.02) now.said = false;
      now.here = now.p >= START.studio - 0.012 ? now.here + dt : Math.max(0, Math.min(now.here, 1.4) - dt * 1.7);
      const gap = goal(now.p) - q, far = Math.abs(gap);
      // on time; faster only when the visitor is well ahead, and quickly once they have gone past
      const speed = (gap < 0 ? 1.7 : 1) + Math.max(0, far - 3.2) * 1.3 + (past ? 1.5 + far * 1.2 : 0);
      q += Math.sign(gap) * Math.min(far, speed * dt);
      show();
    },
    /** a person said yes */
    answer() { now.said = true; },
    /** straight there, after a skip */
    jump(raw: number) {
      now.p = raw;
      now.here = raw >= START.studio ? 9 : 0;
      q = goal(raw);
      show();
    },
  });
}
export type Story = ReturnType<typeof makeStory>;
