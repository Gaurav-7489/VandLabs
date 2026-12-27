"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { usePointer } from "@/components/three/gate";
import { services } from "@/lib/content";
import { useMediaQuery } from "@/lib/hooks";
import { span } from "@/lib/scene";
import type { Touch } from "./opening";
import { APPROACH, START, makeStory, type Part } from "./story";
import styles from "./Front.module.css";

const FrontScene = dynamic(() => import("./FrontScene"), { ssr: false });

/** What each letter of "Studio" stands for: a service, in the words of its own page. */
const MADE = ([["visual-branding", "identity-systems"], ["visual-branding", "brand-strategy"], ["web-design-development", "development"], ["web-design-development", "ux-design"], ["custom-software", "mobile-apps"], ["custom-software", "internal-tools"]] as const).map(([slug, id]) => {
  const c = services.find((s) => s.slug === slug)!.capabilities.find((x) => x.id === id)!;
  return { name: c.title, body: c.body, href: `/services/${slug}#${id}` };
});

/**
 * The front of the site: Studio and Intelligence, each as its own word (FrontScene draws them). The words here
 * change with the story and move on time. Without WebGL the same story is told with stills.
 */
export function Front({ progress, past, near, wake, open, active, low, webgl, onYes, onPart }: {
  /** 0 to 1 through the opening */
  progress: RefObject<number>;
  /** 1 once the visitor has scrolled on beyond it */
  past: RefObject<number>;
  /** what the city below is told: near as in NewarkMap, wake that it has to be drawn, open that nothing covers it */
  near: RefObject<number>;
  wake: RefObject<boolean>;
  open: RefObject<boolean>;
  active: boolean;
  low: boolean;
  webgl: boolean;
  /** the visitor has approved: on to the city */
  onYes: () => void;
  onPart: (part: Part) => void;
}) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const pointer = usePointer();
  const touch = useRef<Touch>({ x: 0, y: 0, over: false, name: -1 });
  const letter = useRef(-1);
  const [story] = useState(makeStory);
  const tall = useMediaQuery("(max-aspect-ratio: 4/5)");
  // the scene is fetched once the page itself stands, and sleeps while something else has the screen
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    if (!webgl) return;
    const go = () => setLoad(true);
    if (!("requestIdleCallback" in window)) { const t = setTimeout(go, 300); return () => clearTimeout(t); }
    const id = window.requestIdleCallback(go, { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }, [webgl]);

  useEffect(() => {
    if (!active) return;
    let raf = 0, last = performance.now(), at = "", shut = -1;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000), el = root.current;
      last = now;
      const beyond = (past.current ?? 0) >= 1;
      story.step(progress.current ?? 0, beyond, dt);
      near.current = story.fall > 0.4 || story.at === "gone" ? 1 : story.fall > 0 ? 0 : -1;
      wake.current = story.p > START.approve;
      open.current = story.at === "gone";
      setAwake(story.p > START.studio - 0.04 && story.at !== "gone");
      if (!el) return;
      if (story.at !== at) {
        at = story.at;
        el.dataset.at = at;
      }
      el.dataset.asks = story.card > 0.97 ? "yes" : "no";
      // whoever has gone on is not held up by what is still falling
      const gone = beyond ? span(story.fall, 0.55, 1) : 0;
      if (gone !== shut) el.style.setProperty("--gone", (shut = gone).toFixed(3));
    };
    raf = requestAnimationFrame(loop);
    const jump = () => story.jump(progress.current ?? 0);
    window.addEventListener("vl:jump", jump);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("vl:jump", jump);
    };
  }, [active, progress, past, near, wake, open, story]);

  const point = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    Object.assign(touch.current, { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2, over: !(e.target as Element).closest("a, button, [data-face]") });
  };
  const leave = () => { touch.current.over = false; };

  return (
    <div
      ref={root}
      data-at="word"
      data-turn="0"
      data-asks="no"
      data-flat={webgl ? undefined : ""}
      data-ready={ready ? "" : undefined}
      className={styles.root}
      onPointerMove={(e) => { if (e.pointerType !== "touch") point(e); }}
      onPointerLeave={leave}
      onPointerUp={(e) => {
        // a tap shows what a letter stands for; a click goes there
        if (e.pointerType !== "touch") return;
        point(e);
        window.setTimeout(leave, 2600);
      }}
      onClick={(e) => {
        if ((e.nativeEvent as PointerEvent).pointerType === "touch" || letter.current < 0 || (e.target as Element).closest("a, button")) return;
        router.push(MADE[letter.current].href);
      }}
    >
      <div className={styles.stills} aria-hidden />
      {load && webgl ? (
        <div className={styles.scene}>
          <FrontScene
            story={story}
            pointer={pointer}
            touch={touch}
            card={card}
            active={active && (awake || !ready)}
            low={low}
            tall={tall}
            onTurn={(i) => { if (root.current) root.current.dataset.turn = String(i); }}
            onPoint={(i) => { letter.current = i; root.current?.toggleAttribute("data-point", i >= 0); }}
            onReady={() => { setReady(true); document.documentElement.dataset.frontReady = "true"; window.dispatchEvent(new Event("vl:front-ready")); }}
          />
        </div>
      ) : null}
      <div className={styles.shade} aria-hidden />

      <div data-face="studio" className={`${styles.face} ${styles.studio}`}>
        <div className={styles.say}>
          <p className="t-lead">Brands, websites and digital products.</p>
          <Link href="/studio" className="text-link">Explore Studio <span className="arrow" aria-hidden>↗</span></Link>
        </div>
        <div className={styles.now}>
          <ul>
            {MADE.map((m, i) => (
              <li key={m.name} data-i={i}>
                <Link href={m.href} onPointerEnter={() => { touch.current.name = i; }} onPointerLeave={() => { touch.current.name = -1; }} onFocus={() => { touch.current.name = i; }} onBlur={() => { touch.current.name = -1; }}>{m.name}</Link>
              </li>
            ))}
          </ul>
          <div className={styles.about}>{MADE.map((m, i) => <p key={m.name} data-i={i}>{m.body}</p>)}</div>
        </div>
      </div>

      <div data-face="intelligence" className={`${styles.face} ${styles.mind}`}>
        <div className={styles.say}>
          <p className="t-lead">AI, data and automation.</p>
          <Link href="/intelligence" className="text-link">Explore Intelligence <span className="arrow" aria-hidden>↗</span></Link>
        </div>
        <div className={styles.now}>
          <ul>{APPROACH.map((s, i) => <li key={s.name} data-i={i} data-part={s.part}><button type="button" onClick={() => onPart(s.part)}>{s.name}</button></li>)}</ul>
          <div className={styles.about}>{APPROACH.map((s, i) => <p key={s.name} data-i={i} data-part={s.part}>{s.body}</p>)}</div>
        </div>
      </div>

      <div ref={card} className={styles.card} style={{ "--red": "#e4150f" } as CSSProperties}>
        <p>This quote is below your usual price. Send&nbsp;it?</p>
        <button type="button" onClick={() => { story.answer(); window.setTimeout(onYes, 700); }}>Approve</button>
        <small>An example</small>
      </div>
    </div>
  );
}
