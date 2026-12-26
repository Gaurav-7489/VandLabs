"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { draft, reply, startCall, type Call, type Lang } from "@/lib/products-aria";
import { Reveal, SplitHeading } from "@/components/motion";
import type { Turn } from "./CallScene";
import styles from "./YourTurn.module.css";

const LANGS: { id: Lang; name: string; tag: string }[] = [
  { id: "english", name: "English", tag: "en" },
  { id: "hinglish", name: "Hinglish", tag: "hi-Latn" },
  { id: "hindi", name: "हिन्दी", tag: "hi" },
];
const IDEAS: Record<Lang, Record<"open" | "need" | "close", string[]>> = {
  english: {
    open: ["Yes, what is this about?", "Are you a robot?", "I’m driving, call me later"],
    need: ["We write everything on paper", "Customers ask on WhatsApp and we forget them", "How much is it?"],
    close: ["The first one works", "Will it work on my phone?", "Can I get a discount?", "Another day, please", "Not interested"],
  },
  hinglish: {
    open: ["Haan, bolo. Kis baare mein hai?", "Abhi nahi, baad mein"],
    need: ["Sab diary mein likhte hain", "WhatsApp pe enquiry aati hai, phir bhool jaate hain", "Kitna lagega?"],
    close: ["Pehla wala chalega", "Koi aur time?", "Price kitna hai?", "Interest nahi hai"],
  },
  hindi: {
    open: ["हाँ, बोलिए। किस बारे में है?", "रुचि नहीं है"],
    need: ["सब Excel और WhatsApp पर चलता है", "कीमत कितनी होगी?"],
    close: ["पहला वाला ठीक है", "दूसरा वाला", "कीमत कितनी होगी?", "रुचि नहीं है"],
  },
};
const PER_WORD = 62; // ms
const plain = (t: string) => t.replace(/[’‘]/g, "'");

const outcome = (c: Call) =>
  c.outcome === "meeting_booked" ? { title: `Booked: ${c.meeting!.label}`, body: draft(c), note: "This message now waits for a person to send it." }
    : c.outcome === "not_interested" ? { title: "She won’t call this number again.", body: "It went onto the do-not-call list the moment you said no.", note: "" }
      : c.outcome === "callback" ? { title: "She let you go.", body: "Someone will call at a better time. She left a note about it.", note: "" }
        : { title: "She handed it over.", body: draft(c), note: "This message now waits for a person to send it." };
const mind = (score: number) => (score >= 70 ? "Very interested" : score >= 45 ? "Interested" : score >= 16 ? "Getting to know you" : "Just started");

/**
 * The reader is the customer. Aria answers with the product's own offline rules, here in the browser.
 * `act` tells her face and the line what this call asks of them.
 */
export function YourTurn({ act }: { act: (t: Partial<Turn>) => void }) {
  const [lang, setLang] = useState<Lang>("english");
  const [call, setCall] = useState<Call>(() => startCall("english"));
  const [shown, setShown] = useState(call); // what she has reacted to so far
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const busy = shown !== call;

  const quiet = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    act({ talk: 0, listen: 0, glad: 0 });
  };
  const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
  useEffect(() => quiet, []); // eslint-disable-line react-hooks/exhaustive-deps

  const speak = (c: Call) => {
    const booked = c.outcome === "meeting_booked";
    setShown(c);
    act({ listen: 0, talk: 1, glad: booked ? 1 : 0 });
    later(c.lines[c.lines.length - 1].text.split(" ").length * PER_WORD, () => act({ talk: 0 }));
    if (booked) later(5200, () => act({ glad: 0 }));
  };
  const say = (what: string) => {
    if (!what.trim() || busy || call.ended) return;
    quiet();
    const next = reply(call, plain(what));
    setCall(next);
    setText("");
    act({ listen: 1 });
    later(650, () => speak(next));
  };
  const begin = (l: Lang) => {
    quiet();
    const c = startCall(l);
    setLang(l);
    setCall(c);
    speak(c);
    setText("");
  };

  // the newest words stay in view, inside their own window
  const lines = busy ? call.lines.slice(0, shown.lines.length + 1) : call.lines;
  const [full, setFull] = useState(false); // more than fits: the wheel is the window's own then
  useEffect(() => {
    const el = log.current!;
    setFull(el.scrollHeight > el.clientHeight + 2);
    el.scrollTo({ top: el.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [lines.length, shown.ended]);

  const said = call.lines.map((l) => l.text);
  const ideas = IDEAS[lang][shown.turns === 0 ? "open" : shown.stage === "discovery" ? "need" : "close"].filter((t) => !said.includes(plain(t))).slice(0, 4);
  const end = shown.ended ? outcome(shown) : null;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    say(text);
  };

  return (
    <div className={styles.turn}>
      <div className={styles.head}>
        <SplitHeading as="h2" id="talk-title" className="t-display" text="Now you be the customer." />
        <Reveal as="p" delay={0.12} className="t-lead">
          You are Rajesh, and you run a car dealership. Write what you like. She answers with the rules she uses without internet, and nothing you write leaves this page.
        </Reveal>
      </div>
      <div className={styles.desk}>
        <div>
          <div className={styles.langs} role="radiogroup" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.id} type="button" role="radio" aria-checked={lang === l.id} lang={l.tag} onClick={() => begin(l.id)}>{l.name}</button>
            ))}
          </div>
          <div ref={log} role="log" aria-label="Your call with Aria" className={styles.log} tabIndex={0} data-lenis-prevent={full || undefined} lang={LANGS.find((l) => l.id === lang)!.tag}>
            {lines.map((l, i) => (
              <div key={`${lang}-${i}`} data-who={l.who} data-old={i < lines.length - 2 || undefined} className={styles.said}>
                <span>{l.who === "aria" ? "Aria" : "You"}</span>
                <p>{l.who === "aria" ? l.text.split(" ").map((w, n) => <span key={n} style={{ animationDelay: `${n * PER_WORD}ms` }}>{w.replace("\ufb01", "fi")} </span>) : l.text}</p>
              </div>
            ))}
            {busy ? <p className={styles.hears}>Aria is listening</p> : null}
            {end ? (
              <div className={styles.end}>
                <b>{end.title}</b>
                <p>{end.body}</p>
                {end.note ? <p>{end.note}</p> : null}
              </div>
            ) : null}
          </div>
          {end ? (
            <button type="button" className="btn btn-primary" onClick={() => begin(lang)}>Start again</button>
          ) : (
            <>
              <div className={styles.ideas}>
                {ideas.map((t) => <button key={t} type="button" disabled={busy} onClick={() => say(t)}>{t}</button>)}
              </div>
              <form onSubmit={submit} className={styles.form}>
                <label htmlFor="to-aria" className="sr-only">Say something to Aria</label>
                <input ref={field} id="to-aria" value={text} onChange={(e) => setText(e.target.value)} maxLength={160} autoComplete="off" placeholder="Or write it yourself" />
                <button type="submit" className="btn btn-primary" disabled={busy || !text.trim()}>Say it</button>
              </form>
            </>
          )}
        </div>
        <div className={styles.learned} aria-live="polite">
          <p className={styles.score}><b>{shown.score}</b> out of 100</p>
          <p>{mind(shown.score)}</p>
          <h3>Problems you have</h3>
          <ul>{shown.needs.length ? shown.needs.map((n) => <li key={n}>{n}</li>) : <li key="none">Nothing heard yet</li>}</ul>
          <h3>Worries you raised</h3>
          <ul>{shown.worries.length ? shown.worries.map((n) => <li key={n}>{n}</li>) : <li key="none">None yet</li>}</ul>
          <span className={styles.bar} aria-hidden><i style={{ transform: `scaleX(${Math.min(1, shown.score / 100)})` }} /></span>
        </div>
      </div>
    </div>
  );
}
