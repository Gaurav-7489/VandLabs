"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from "react";
import { channels } from "@/lib/channels";
import { keepLetter, readLetter, useChoice } from "@/lib/consent";
import { BUDGET_OPTIONS, SERVICE_BY_SLUG, SERVICE_OPTIONS } from "@/lib/contact-options";
import { EMPTY, emailLink, LIMITS, messageOf, validate, whatsappLink, type Enquiry, type Errors } from "@/lib/enquiry";
import { detectWebGL } from "@/lib/hooks";
import { readSaid } from "@/lib/said";
import { Creases } from "./Creases";
import { Signature } from "./Signature";
import styles from "./Letter.module.css";

type Way = "whatsapp" | "email";
/** What was kept of a letter begun earlier, as far as it still fits the form. */
function before(): Enquiry | null {
  const old = readLetter();
  if (!old) return null;
  const text = (k: keyof Enquiry, most: number) => (typeof old[k] === "string" ? (old[k] as string).slice(0, most) : ""), one = (k: keyof Enquiry, of: readonly string[]) => (of.includes(text(k, 200)) ? text(k, 200) : "");
  return { name: text("name", LIMITS.name), company: text("company", LIMITS.company), service: one("service", SERVICE_OPTIONS), message: text("message", LIMITS.message), budget: one("budget", BUDGET_OPTIONS) };
}
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  /** the services with their problems, for the sentences a visitor has marked on another page (lib/said.ts) */
  known: { slug: string; problems: string[] }[];
  /** the case studies, by whose pages a visitor may have come (?like=<slug>) */
  works: { slug: string; title: string }[];
};

/** A gap in a sentence. It is as wide as what is written in it. */
function Blank({ shows, children }: { shows: string; children: ReactNode }) {
  return <span className={styles.blank} data-shows={shows}>{children}</span>;
}

/** The enquiry form, written as a letter. */
function Sheet({ known, works, values, setValues, busy, onSend }: Props & { values: Enquiry; setValues: Dispatch<SetStateAction<Enquiry>>; busy: boolean; onSend: (by: Way, text: string, sheet: HTMLFormElement) => void }) {
  const sheet = useRef<HTMLFormElement>(null);
  const [begun, setBegun] = useState<"" | "marked" | "kept">(""); // with what the visitor marked on a service page, or with the letter from last time
  const [errors, setErrors] = useState<Errors>({});
  const [like, setLike] = useState<Props["works"][number]>();

  // Arriving from a service or product page chooses it (?service=<slug>), a case study is mentioned (?like=<slug>). The link also brings along what sounded familiar there (&said=).
  // A letter that was begun earlier is there again, if the visitor agreed to have it kept.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), service = SERVICE_BY_SLUG[q.get("service") ?? ""] ?? "", said = readSaid(known, q.get("service"), q.get("said")), old = before();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL and the browser's storage once on the client
    setLike(works.find((w) => w.slug === q.get("like")));
    if (!service && !said.length && !old) return;
    const marked = said.length ? `This sounds like us:\n${said.map((s) => `– ${s}`).join("\n")}` : "", message = old?.message ?? "";
    setValues((v) => (v !== EMPTY ? v : { ...(old ?? EMPTY), service: service || old?.service || "", message: (!marked || message.includes(marked) ? message : `${message.trim() ? `${message.trimEnd()}\n\n` : ""}${marked}\n\n`).slice(0, LIMITS.message) }));
    setBegun(old ? "kept" : said.length ? "marked" : "");
  }, [known, works, setValues]);

  const choice = useChoice();
  useEffect(() => { if (choice?.preferences && values !== EMPTY) keepLetter(values); }, [choice, values]);

  // The sheet comes in as a paper plane, unless the page was slow: then it just appears.
  useEffect(() => {
    const el = sheet.current!, show = () => { el.dataset.post = ""; };
    if (still() || Number(getComputedStyle(el).opacity) > 0 || !detectWebGL()) { show(); return; }
    el.dataset.post = "wait";
    let off = false;
    const late = window.setTimeout(() => { off = true; show(); }, 1600);
    import("./post").then(async (k) => {
      window.clearTimeout(late);
      if (off) return;
      await k.land(el, parseFloat(getComputedStyle(el).getPropertyValue("--tilt")) * (Math.PI / 180) || 0);
      show();
    }).catch(show);
    return () => { off = true; window.clearTimeout(late); };
  }, []);

  // the message gets as many lines as it needs
  useEffect(() => {
    const t = sheet.current!.querySelector("textarea")!;
    t.style.height = "auto";
    t.style.height = `${t.scrollHeight}px`;
  }, [values.message]);

  const field = (name: keyof Enquiry) => ({
    id: `letter-${name}`,
    name,
    value: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof Enquiry) => (errors[name] ? <span id={`${name}-error`} className={styles.error} data-skip>{errors[name]}</span> : null);

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const found = validate(values), first = (["name", "service", "message"] as const).find((k) => found[k]);
    setErrors(found);
    if (first) { sheet.current!.querySelector<HTMLElement>(`#letter-${first}`)?.focus(); return; }
    const by = ((ev.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === "email" ? "email" : "whatsapp";
    onSend(by, messageOf(values, like?.title), sheet.current!);
  }

  const done = [values.name.trim().length > 1, values.company.trim(), values.service, values.message.trim().length > 9, values.budget].filter(Boolean).length;
  return (
    <form ref={sheet} onSubmit={onSubmit} onFocus={(e) => { e.currentTarget.dataset.straight = ""; }} noValidate className={styles.sheet} data-post="still" aria-label="Your letter to us">
      <Creases done={busy ? 5 : done} className={styles.creases} />
      <p className={styles.hello}>Hello VandLabs,</p>
      {begun === "kept" ? (
        <p className={`${styles.note} ${styles.kept}`} data-skip>
          Your letter from last time.{" "}
          <button type="button" onClick={() => { setValues({ ...EMPTY }); setBegun(""); sheet.current!.querySelector("input")!.focus(); }}>Start with a blank sheet</button>
        </p>
      ) : null}

      <div className={styles.line}>
        <label htmlFor="letter-name">my name is</label>{" "}
        <Blank shows={values.name || "your full name"}><input {...field("name")} autoComplete="name" required maxLength={LIMITS.name} placeholder="your full name" /></Blank>
        {error("name")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-company">and I write for</label>{" "}
        <Blank shows={values.company || "a company, if there is one"}><input {...field("company")} autoComplete="organization" maxLength={LIMITS.company} placeholder="a company, if there is one" /></Blank>
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-service">It is about</label>{" "}
        <Blank shows={values.service || "choose a service"}>
          <select {...field("service")} required data-empty={values.service ? undefined : ""}>
            <option value="" disabled>choose a service</option>
            {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Blank>
        {like ? (
          <span className={styles.note} data-skip>
            You liked our work for {like.title}. <button type="button" className={styles.small} onClick={() => setLike(undefined)}>Leave this out</button>
          </span>
        ) : null}
        {error("service")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-message">What we want to achieve, and what gets in the way:</label>
        <textarea {...field("message")} required maxLength={LIMITS.message} rows={5} placeholder="Write it as you would tell a colleague." />
        {begun === "marked" ? <span className={styles.note} data-skip>We began with what you marked. Change anything you like.</span> : null}
        {error("message")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-budget">Our budget is</label>{" "}
        <Blank shows={values.budget || "open, or choose a range"}>
          <select {...field("budget")} data-empty={values.budget ? undefined : ""}>
            <option value="">open, or choose a range</option>
            {BUDGET_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Blank>
      </div>
      <div className={styles.sign}><Signature name={values.name} /></div>

      <div className={styles.foot}>
        <div className={styles.ways}>
          <button type="submit" value="whatsapp" className="btn btn-primary" disabled={busy}>Send by WhatsApp</button>
          <button type="submit" value="email" className="btn btn-ghost" disabled={busy}>Send by email</button>
        </div>
        <p>Opens WhatsApp or your mail program with a short message. You press Send there. See our <Link href="/privacy">privacy policy</Link>.</p>
      </div>
    </form>
  );
}

/**
 * Where the letter lies. The visitor sends it, in WhatsApp or in their mail program, which opens with the message written.
 * Meanwhile the sheet folds itself and flies. The page never learns whether the message was sent, so it doesn't say so.
 */
export function Letter({ known, works }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState<{ by: Way; href: string; flies: boolean } | null>(null);

  useEffect(() => { if (gone) last.current?.focus({ preventScroll: true }); }, [gone]);

  const send = async (by: Way, text: string, sheet: HTMLFormElement) => {
    if (busy) return;
    const href = by === "whatsapp" ? whatsappLink(text) : emailLink(values, text), box = place.current!;
    // straight from the click, or the browser takes it for a pop-up
    if (by === "whatsapp") window.open(href, "_blank", "noopener");
    else window.location.href = href;
    box.style.minHeight = `${box.offsetHeight}px`;
    const leave = (flies: boolean) => { setBusy(false); setGone((g) => g ?? { by, href, flies }); };
    if (still() || !detectWebGL()) { leave(false); return; }
    setBusy(true);
    try {
      const k = await import("./post");
      await k.send(sheet, k.copy(sheet), () => leave(true));
    } catch {
      leave(false);
    }
  };
  const back = () => { place.current!.style.minHeight = ""; setGone(null); };

  return (
    <div ref={place} className={styles.place}>
      {gone ? (
        <div className={styles.sent} data-last="" data-flies={gone.flies ? "" : undefined}>
          <h2 ref={last} tabIndex={-1} className="t-display">Now press Send.</h2>
          <p className="t-lead">{gone.by === "whatsapp" ? "Your message is waiting in WhatsApp." : `Your message is waiting in your mail program. If none opened, write to ${channels.email}.`}</p>
          <div className={styles.ways}>
            <a href={gone.href} className="btn btn-primary" {...(gone.by === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{gone.by === "whatsapp" ? "Open WhatsApp again" : "Open the email again"}</a>
            <button type="button" onClick={back} className="btn btn-ghost">Back to my letter</button>
          </div>
        </div>
      ) : <Sheet known={known} works={works} values={values} setValues={setValues} busy={busy} onSend={send} />}
    </div>
  );
}
