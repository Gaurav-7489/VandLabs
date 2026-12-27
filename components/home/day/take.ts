import { frames } from "@/lib/frames";
import { clamp, ease, mix, playScene, span } from "@/lib/scene";
import { tall, wide, type Shots } from "./shots";

/* The take of DayStory.tsx. Every time below is in screens of scrolling from the start of the track. */

/** The moments of the day, and as many services at night. */
const N = 5;
const minutes = (at: string) => Number(at.slice(0, 2)) * 60 + Number(at.slice(3));

/** The capsule in the sentence opens, and the day begins. */
const HOLD = 0.24, OPEN = 1;
/** The day ends, and the camera starts to move. */
const DAY = 4.4;
/** It arrives at the sign, the sign is lit, it leaves, it is at the window, it stands close to the screen. */
const SIGN = 5.8, LIT = 6.3, LEAVE = 6.6, WINDOW = 7.45, NEAR = 7.95;
/** The order is pressed and printed, and torn; the questions; the morning and its numbers; the end. */
const PRESS = 8.35, PRINTED = 8.9, TORN = 9.3, ASK = 9.75, MORNING = 10.9, DROP = 11.75, CLOSE = 12.15;
export const SCREENS = 12.5;

const EACH = (DAY - OPEN) / N;
/** When each text stands: the five moments, then the five services. */
const WORDS: [number, number][] = [
  ...[0, 1, 2, 3, 4].map((i): [number, number] => [i ? OPEN + (i - 0.14) * EACH : OPEN - 0.2, i < N - 1 ? OPEN + (i + 0.86) * EACH : DAY + 0.12]),
  [SIGN - 0.3, LEAVE + 0.1], [WINDOW - 0.25, PRESS + 0.05], [PRESS + 0.05, ASK - 0.05], [ASK - 0.05, MORNING - 0.1], [MORNING + 0.15, CLOSE + 0.05],
];
const SKY: [number, number][] = [[OPEN - 0.14, OPEN + 0.86 * EACH], [DAY + 0.18, SIGN - 0.35]];
export const STOPS = { day: OPEN, night: DAY + 0.35, steps: [LIT + 0.1, NEAR + 0.1, TORN + 0.2, MORNING - 0.35, DROP + 0.15] };

/** The clock stands while there is something to read, and runs in between. */
function clockOf(times: string[]) {
  const rests = times.flatMap((time, i): [number, number][] => {
    const m = minutes(time) + (i === 2 * N - 1 ? 1440 : 0); // the last one is the next morning
    if (i < N) return [[OPEN + i * EACH, m], [OPEN + (i + (i < N - 1 ? 0.45 : 0.9)) * EACH, m]];
    const [from, to] = WORDS[i];
    return [[from + (i > N ? 0.1 : 0.2), m], [to - 0.1, m]];
  });
  return (u: number) => {
    let i = rests.findIndex(([at]) => at > u);
    if (i < 0) i = rests.length;
    const a = rests[Math.max(0, i - 1)], b = rests[Math.min(rests.length - 1, i)];
    const m = Math.round(a === b ? a[1] : mix(a[1], b[1], ease((u - a[0]) / (b[0] - a[0])))) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  };
}

/** The pictures of the flight: at the sign, the sign lit, at the window. */
const COUNT = 58, AT_SIGN = 26, IS_LIT = 36, LAST = COUNT - 1;
/** The part of the wide picture that an upright one shows. */
const SLICE = 81 / 256;

type Box = { x: number; y: number; w: number };

/** `times`: when each moment of the day and each of the services at night takes place, as "18:20". */
export function playDay(track: HTMLElement, times: string[]) {
  const clockAt = clockOf(times);
  const q = <E extends Element = HTMLElement>(s: string) => track.querySelector<E>(s)!;
  const all = (s: string) => Array.from(track.querySelectorAll<HTMLElement>(s));
  const view = q("[data-view]"), door = q("[data-door]"), stage = q("[data-stage]"), picture = q("[data-picture]"), veil = q("[data-veil]"), room = q("[data-room]"), copy = q("[data-copy]");
  const canvas = q<HTMLCanvasElement>("[data-film]"), g = canvas.getContext("2d")!;
  const site = q("[data-site]"), sheet = site.firstElementChild as HTMLElement, printer = q("[data-printer]"), strip = q("[data-strip]"), thread = q<SVGSVGElement>("[data-thread]"), line = thread.querySelector("path")!;
  const talk = q("[data-piece=talk]"), hours = q("[data-piece=hours]"), chart = q("[data-hours]"), clock = q("[data-clock]"), rail = q("[data-rail]"), names = q("[data-names]");
  const layers = Array.from(picture.querySelectorAll("img")), words = all("[data-word]"), skies = all("[data-sky]"), slips = all("[data-slip]"), lines = all("[data-line]"), typed = all("[data-typed]"), facts = all("[data-fact]"), name = all("[data-name]");

  /** `stack`: the pieces stand over the words, not beside them. */
  let W = 1, H = 1, phone = false, stack = false, beside = true, chat = 0, dpr = 1;
  let cap = { x: 0, y: 0, w: 1, h: 1 }, R = { x: 0, y: 0, w: 1, h: 1 };
  let shots: Shots = wide, reel: ReturnType<typeof frames> | undefined;
  let slipW = 1, slipH = 1, source = { x: 0, y: 0, s: 1 }, path = "";
  let shown = -1, settle = 0, before = -1, painted = "";

  const measure = (w: number, h: number) => {
    W = w; H = h; phone = w < 768;
    stack = getComputedStyle(track).getPropertyValue("--lay").trim() === "stack";
    const v = view.getBoundingClientRect(), d = door.getBoundingClientRect();
    cap = { x: d.left - v.left, y: d.top - v.top, w: d.width, h: d.height };
    // over the words, and over the clock, which has made itself small by then
    room.style.bottom = stack ? `${copy.offsetHeight - clock.offsetHeight * 0.44 + 10}px` : "";
    R = { x: room.offsetLeft, y: room.offsetTop, w: room.offsetWidth, h: room.offsetHeight };
    const next = w / h < 0.66 ? tall : wide;
    if (next !== shots || !reel) {
      reel?.stop();
      shots = next;
      reel = frames(COUNT, (i) => `/images/night/${next === tall ? "tall" : "wide"}/${String(i).padStart(2, "0")}.webp`, () => { painted = ""; });
    }
    dpr = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.25);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // the pieces fill the room they have
    const near = nearBox();
    site.style.width = `${near.w}px`;
    site.style.height = `${near.w * 0.625}px`;
    sheet.toggleAttribute("data-plain", near.w < 480);
    slipW = Math.min(430, R.w * 0.8, R.h * (stack ? 0.86 : H < 560 ? 0.8 : 0.66));
    strip.style.setProperty("--slip", `${slipW / 20}px`);
    slipH = slipW * 0.38;
    for (const p of [talk, hours]) Object.assign(p.style, { left: `${R.x}px`, top: `${R.y}px`, width: `${R.w}px`, height: `${R.h}px` });
    // a chart is as wide as its height allows: the highest column is nine lamps
    chart.style.width = `${R.w}px`;
    const columns = chart.querySelector<HTMLElement>("[data-columns]")!, tall1 = columns.offsetHeight;
    chart.style.width = `${Math.min(R.w, ((R.h - (chart.offsetHeight - tall1)) / tall1) * R.w)}px`;
    // the questions are as large as they fit; where they do not, they move up as in any chat
    const box = talk.firstElementChild as HTMLElement;
    box.style.setProperty("--talk", `${Math.max(14, Math.min(phone ? 17 : 20, R.h / 17.6, R.w / 17))}px`);
    chat = Math.max(0, box.offsetHeight - R.h);
    talk.style.justifyContent = chat ? "flex-start" : "";
    // beside the answer: the slip it is taken from
    const say = lines[1], left = R.w - box.clientWidth;
    beside = left > 170;
    source = { x: R.x + R.w - left / 2 + 8, y: R.y + say.offsetTop + say.offsetHeight / 2, s: Math.min(1, (left - 28) / slipW) };
    path = "";
    painted = "";
  };

  /** Where the rendered street stands behind the last moment of the day: the picture layer, pushed in. */
  const PUSH = 1.11;
  const origin = () => ({ x: (phone ? 0.5 : 0.66) * W, y: 0.62 * H });
  const street = (): Box => {
    const c = Math.max(W / 1920, H / 1080), o = origin(), k = shots === tall ? SLICE : 1;
    const w = 1920 * c * PUSH, x = o.x + ((W - 1920 * c) * (phone ? 0.53 : 0.68) - o.x) * PUSH, y = o.y + ((H - 1080 * c) / 2 - o.y) * PUSH;
    return { x: x + (w * (1 - k)) / 2, y, w: w * k };
  };
  /** The pictures of the flight cover the screen, with what matters where the words leave room for it. */
  const cover = (t: number): Box => {
    const c = Math.max(W / shots.w, H / shots.h), w = shots.w * c, h = shots.h * c;
    const [, , sx, sy] = marksAt(t), s = shots.screen, k = span(t, IS_LIT, LAST);
    const x = mix(sx, (s[0] + s[2]) / 2, k), y = mix(sy, (s[1] + s[3]) / 2, k);
    const side = stack ? 0.5 : mix(0.68, 0.7, k);
    return { x: clamp(side * W - x * w, W - w, 0), y: clamp(mix(0.33, stack ? 0.29 : 0.43, k) * H - y * h, H - h, 0), w };
  };
  const place = (t: number): Box => {
    const e = span(t, 0, 16), a = street(), b = cover(t);
    return e >= 1 ? b : { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), w: mix(a.w, b.w, e) };
  };
  const marksAt = (t: number) => {
    const i = Math.min(LAST - 1, Math.floor(t)), a = shots.marks[i], b = shots.marks[i + 1];
    return a.map((v, k) => mix(v, b[k], t - i));
  };
  /** The screen in the window, in the view, once the camera has arrived. */
  const glass = (): Box => {
    const c = cover(LAST), h = (c.w * shots.h) / shots.w, s = shots.screen;
    return { x: c.x + s[0] * c.w, y: c.y + s[1] * h, w: (s[2] - s[0]) * c.w };
  };
  /** And the place where the website is close enough to be read. */
  const nearBox = (): Box => {
    const w = Math.min(R.w, (R.h * 0.9) / 0.625);
    return { x: stack ? R.x + (R.w - w) / 2 : R.x + R.w - w, y: R.y + (R.h - w * 0.625) * (stack ? 0.6 : 0.42), w };
  };

  /** Paints the flight at t, and closer by `zoom` around the screen. Neighboring pictures are laid over each other by their marks, so nothing doubles. */
  const paint = (t: number, box: Box) => {
    const p = reel!.pick(t / LAST);
    if (!p) return false;
    const key = `${p.a} ${p.b} ${p.m.toFixed(3)} ${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)}`;
    if (key === painted) return true;
    painted = key;
    const { w: fw, h: fh, marks } = shots, A = marks[p.a], B = marks[p.b], h = (box.w * fh) / fw;
    const M = p.b - p.a < 4 ? A.map((v, k) => mix(v, B[k], p.m)) : null;
    const long = (m: number[]) => Math.hypot((m[2] - m[0]) * fw, (m[3] - m[1]) * fh);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const put = (img: ImageBitmap, own: number[]) => {
      const s = M ? long(M) / long(own) : 1;
      g.drawImage(img, box.x + (M ? M[0] - s * own[0] : 0) * box.w, box.y + (M ? M[1] - s * own[1] : 0) * h, s * box.w, s * h);
    };
    g.globalAlpha = 1;
    put(p.first, A);
    if (p.m > 0) { g.globalAlpha = ease((p.m - 0.2) / 0.6); put(p.second, B); }
    g.globalAlpha = 1;
    // when the view goes down, the picture ends in the dark
    const end = box.y + h;
    if (end < H) {
      const dusk = g.createLinearGradient(0, end - h * 0.36, 0, end - 2);
      dusk.addColorStop(0, "#060a1600");
      dusk.addColorStop(1, "#060a16");
      g.fillStyle = dusk;
      g.fillRect(0, end - h * 0.36, W, H - end + h * 0.36);
    }
    return true;
  };

  const css = (el: HTMLElement | SVGElement, k: string, v: number) => el.style.setProperty(k, v.toFixed(4));
  const show = (el: HTMLElement | SVGElement, o: number) => {
    el.style.opacity = o.toFixed(3);
    el.style.visibility = o > 0.004 ? "visible" : "hidden";
  };
  const flag = (el: HTMLElement, key: string, on: boolean) => { if (key in el.dataset !== on) { if (on) el.dataset[key] = ""; else delete el.dataset[key]; } };
  const among = (list: [number, number][], u: number) => list.findIndex(([a, b]) => u >= a && u < b);

  let tone = "";
  const draw = (at: number, dt: number) => {
    const u = at * SCREENS;

    // the capsule becomes the screen, and at the very end the screen a card
    const open = span(u, HOLD, OPEN), close = span(u, CLOSE, SCREENS);
    const x = mix(cap.x, 0, open), y = mix(cap.y, 0, open), w = mix(cap.w, W, open), h = mix(cap.h, H, open);
    const ex = close * W * 0.04, ey = close * H * 0.05;
    stage.style.clipPath = open >= 1 && close <= 0 ? "none" : `inset(${y + ey}px ${W - x - w + ex}px ${H - y - h + ey}px ${x + ex}px round ${mix(cap.h / 2, 0, open) + close * 36}px)`;
    stage.style.opacity = u > HOLD - 0.1 ? "1" : "0";
    css(stage, "--open", open);
    css(copy, "opacity", clamp(open * 4 - 3) * (1 - span(u, CLOSE, CLOSE + 0.2)));
    if (track.dataset.ambient !== (open >= 1 ? "0" : "1")) {
      track.dataset.ambient = open >= 1 ? "0" : "1";
      window.dispatchEvent(new Event("vl:ambient"));
    }

    // the street, small in the capsule and pushed in slowly over the day
    const day = clamp((u - OPEN) / (DAY - OPEN)), o = origin(), full = 1.02 + 0.09 * day;
    const small = Math.max(w / W, h / H), s = small * mix(1.05, full, open);
    const px = clamp(mix(x + w / 2 - s * 0.5 * W, o.x * (1 - full), open), x + w - s * W, x), py = clamp(mix(y + h / 2 - s * 0.6 * H, o.y * (1 - full), open), y + h - s * H, y);
    picture.style.transform = `translate(${px}px, ${py}px) scale(${s})`;
    const now = Math.min(N - 0.0001, day * N), i = Math.floor(now), f = now - i, back = u > NEAR;
    layers.forEach((img, k) => { if (k) img.style.opacity = back || k > i + 1 ? "0" : k <= i ? "1" : String(span(f, 0.62, 1)); });
    // how dark the picture is (in the white theme the words turn to ink over the light hours)
    const dark = i === 0 ? 1 - span(f, 0.62, 0.95) : i === 2 ? span(f, 0.62, 0.95) : i === 1 ? 0 : 1;
    css(stage, "--dark", dark);
    css(rail, "--day", day);
    if ((dark > 0.5 && open > 0.6 ? "night" : "") !== tone) {
      tone = tone ? "" : "night";
      flag(stage, "night", !!tone);
      window.dispatchEvent(new Event("vl:tone"));
    }

    // the flight, until the morning
    if (u > OPEN + EACH) reel!.start();
    let t = u < SIGN ? ((u - DAY - 0.1) / (SIGN - DAY - 0.1)) * AT_SIGN : u < LEAVE ? mix(AT_SIGN, IS_LIT, clamp((u - SIGN) / (LIT - SIGN))) : mix(IS_LIT, LAST, clamp((u - LEAVE) / (WINDOW - LEAVE)));
    t = clamp(t, 0, LAST);
    // at rest it stands on one picture, not between two
    settle += ((before >= 0 && Math.abs(t - before) < 1.2 * dt ? 1 : 0) - settle) * (dt ? 1 - Math.exp(-dt * 4) : 1);
    before = t;
    const frame = mix(t, Math.round(t), settle);
    const film = span(u, DAY - 0.05, DAY + 0.12) * (1 - span(u, MORNING - 0.1, MORNING + 0.3));
    const from = glass(), to = nearBox(), k = span(u, WINDOW, NEAR), lift = span(u, PRESS + 0.1, PRINTED);
    const box = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k), w: mix(from.w, to.w, k) };
    const raise = lift * (to.y + to.w * 0.625 - R.y - R.h * (stack ? 0.02 : 0.1));
    let flown = true;
    if (film > 0) {
      const at = place(frame), z = box.w / from.w;
      flown = paint(frame, k > 0 ? { x: box.x - (from.x - at.x) * z, y: box.y - raise - (from.y - at.y) * z, w: at.w * z } : at);
    }
    show(canvas, flown ? film : 0);

    // the website, first on the glass, then in front of us; the order is pressed
    site.style.transform = `translate(${box.x}px, ${box.y - raise}px) scale(${box.w / to.w})`;
    show(site, span(frame, LAST - 1.2, LAST - 0.1) * (1 - span(u, ASK - 0.3, ASK)));
    flag(site, "bought", u > PRESS);
    flag(site, "press", u > PRESS - 0.12 && u < PRESS);
    css(site, "--dim", span(u, PRESS + 0.1, PRINTED) * 0.62);
    show(veil, 0.16 * k + 0.5 * span(u, PRESS + 0.1, PRINTED) + 0.12 * span(u, ASK - 0.2, ASK) - 0.1 * span(u, MORNING, MORNING + 0.3) - 0.68 * span(u, DROP + 0.3, CLOSE));

    // one strip comes out below it, is torn into three, and each slip finds its place
    const print = span(u, PRESS + 0.1, PRINTED), mid = R.x + R.w * 0.5, slot = to.y + to.w * 0.625 - raise, gone = span(u, ASK - 0.25, ASK + 0.1);
    printer.style.transform = `translate(${mid - slipW / 2}px, ${slot}px)`;
    printer.style.overflow = print < 1 ? "hidden" : "visible";
    printer.style.width = `${slipW}px`;
    printer.style.height = `${slipH * 3 + 2}px`;
    show(printer, u > PRESS && u < MORNING ? 1 : 0);
    strip.style.transform = `translateY(${(print - 1) * 100}%)`;
    const spots = stack ? [[0.42, 0.2, -4], [0.58, 0.52, 3], [0.43, 0.83, -2]] : [[0.32, 0.24, -5], [0.67, 0.5, 4], [0.36, 0.77, -3]];
    slips.forEach((slip, n) => {
      const e = span(u, PRINTED + 0.03 + n * 0.06, TORN - 0.12 + n * 0.06), [sx, sy, r] = spots[n];
      let dx = R.x + sx * R.w - mid, dy = R.y + sy * R.h - (slot + (n + 0.5) * slipH), turn = r, scale = 1;
      // the packing list stays beside the answer that is taken from it
      if (n === 1 && beside) { dx = mix(dx, source.x - mid, gone); dy = mix(dy, source.y - (slot + 1.5 * slipH), gone); turn = mix(r, -5, gone); scale = mix(1, source.s, gone); }
      slip.style.transform = `translate(${dx * e}px, ${dy * e}px) rotate(${turn * e}deg) scale(${scale})`;
      slip.style.opacity = n === 1 && beside ? String(1 - span(u, MORNING - 0.25, MORNING - 0.05)) : String(1 - gone);
      flag(slip, "on", e > 0.9);
    });

    // the questions, one after the other, the answer word by word
    const S = ASK, stay = 1 - span(u, MORNING - 0.25, MORNING - 0.02);
    show(talk, u > ASK - 0.05 ? stay : 0);
    talk.style.transform = chat ? `translateY(${-chat * span(u, S + 0.48, S + 0.72)}px)` : "";
    [S, S + 0.17, S + 0.58, S + 0.72].forEach((a, n) => {
      const e = span(u, a, a + 0.12);
      lines[n].style.opacity = e.toFixed(3);
      lines[n].style.transform = `translateY(${(1 - e) * 26}px) scale(${mix(0.94, 1, e)})`;
    });
    typed.forEach((el, n) => { el.style.opacity = String(span(u, S + 0.2 + n * 0.02, S + 0.24 + n * 0.02)); });
    const pull = !beside ? 0 : span(u, S + 0.36, S + 0.52);
    if (pull > 0 && !path) {
      const v = view.getBoundingClientRect(), a = facts[facts.length - 1].getBoundingClientRect();
      const ax = a.right - v.left + 3, ay = a.bottom - v.top - 1, bx = source.x - slipW * source.s * 0.49, by = source.y + slipH * source.s * 0.2;
      path = `M${ax} ${ay} C${ax + (bx - ax) * 0.5} ${ay} ${ax + (bx - ax) * 0.5} ${by} ${bx} ${by}`;
      line.setAttribute("d", path);
    }
    line.style.strokeDashoffset = String(1 - pull);
    show(thread, pull > 0 ? stay : 0);

    // the morning, and what the orders of four weeks say
    show(hours, span(u, MORNING + 0.05, MORNING + 0.25) * (1 - span(u, CLOSE - 0.05, CLOSE + 0.12)));
    css(chart, "--fill", span(u, MORNING + 0.1, DROP - 0.05) * 1.08);
    css(chart, "--drop", span(u, DROP, DROP + 0.22));

    // the words, the two titles in the sky, the clock, and the line at the foot
    const word = among(WORDS, u), sky = among(SKY, u);
    if (word !== shown || !dt) {
      shown = word;
      const reached = WORDS.reduce((last, [a], n) => (u >= a ? n : last), -1);
      words.forEach((el, n) => { flag(el, "on", n === word); flag(el, "next", n > reached); });
    }
    skies.forEach((el, n) => flag(el, "on", n === sky));
    const time = clockAt(u);
    if (clock.textContent !== time) clock.textContent = time;
    const eve = span(u, DAY + 0.1, DAY + 0.35);
    css(copy, "--eve", eve);
    show(rail, 1 - eve);
    show(names, eve);
    name.forEach((el, n) => {
      const [a, b] = WORDS[N + n];
      css(el, "--through", clamp((u - a) / (b - a)));
      flag(el, "on", u >= a && u < b);
    });
  };

  const stop = playScene({ track, view, measure, draw, rate: 6, top: 0.16, watch: [q("[data-sentence]"), copy] });
  return () => { stop(); reel?.stop(); };
}
