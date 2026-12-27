"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { forgetLetter, keepLetter, readLetter, useChoice } from "@/lib/consent";
import { BUDGET_OPTIONS, SERVICE_BY_SLUG, SERVICE_OPTIONS, type FieldErrors } from "@/lib/contact-options";
import { detectWebGL } from "@/lib/hooks";
import { readSaid } from "@/lib/said";
import { Creases } from "./Creases";
import { Signature } from "./Signature";
import styles from "./Letter.module.css";

type Values = { name: string; company: string; service: string; message: string; budget: string; email: string };
const EMPTY: Values = { name: "", company: "", service: "", message: "", budget: "", email: "" };
/** What was kept of a letter begun earlier, as far as it still fits the form. */
function before(): Values | null {
  const old = readLetter();
  if (!old) return null;
  const text = (k: keyof Values, most: number) => (typeof old[k] === "string" ? (old[k] as string).slice(0, most) : ""), one = (k: keyof Values, of: readonly string[]) => (of.includes(text(k, 200)) ? text(k, 200) : "");
  return { name: text("name", 120), company: text("company", 160), service: one("service", SERVICE_OPTIONS), message: text("message", 5000), budget: one("budget", BUDGET_OPTIONS), email: text("email", 200) };
}
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  email: string;
  /** the services with their problems, for the sentences a visitor has marked on another page (lib/said.ts) */
  known: { slug: string; problems: string[] }[];
};

/** A gap in a sentence. It is as wide as what is written in it. */
function Blank({ shows, children }: { shows: string; children: ReactNode }) {
  return <span className={styles.blank} data-shows={shows}>{children}</span>;
}

/** The enquiry form, written as a letter. */
function Sheet({ email, known, onDelivered }: Props & { onDelivered: (reference: string | null, sheet: HTMLFormElement) => void }) {
  const sheet = useRef<HTMLFormElement>(null);
  const [startedAt] = useState(() => Date.now());
  const [values, setValues] = useState(EMPTY);
  const [begun, setBegun] = useState<"" | "marked" | "kept">(""); // with what the visitor marked on a service page, or with the letter from last time
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);

  // Arriving from a service or product page chooses it (?service=<slug>), and brings along what sounded familiar there (&said=).
  // A letter that was begun earlier is there again, if the visitor agreed to have it kept.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), service = SERVICE_BY_SLUG[q.get("service") ?? ""] ?? "", said = readSaid(known, q.get("service"), q.get("said")), old = before();
    if (!service && !said.length && !old) return;
    const marked = said.length ? `This sounds like us:\n${said.map((s) => `– ${s}`).join("\n")}` : "", message = old?.message ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL and the browser's storage once on the client
    setValues((v) => (v !== EMPTY ? v : { ...(old ?? EMPTY), service: service || old?.service || "", message: !marked || message.includes(marked) ? message : `${message.trim() ? `${message.trimEnd()}\n\n` : ""}${marked}\n\n` }));
    setBegun(old ? "kept" : said.length ? "marked" : "");
  }, [known]);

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

  const field = (name: keyof Values) => ({
    id: `letter-${name}`,
    name,
    value: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof Values) => (errors[name] ? <span id={`${name}-error`} className={styles.error} data-skip>{errors[name]}</span> : null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, website = new FormData(form).get("website");
    setSending(true);
    setErrors({});
    setFailure("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, website, startedAt }) });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: FieldErrors; reference?: string | null };
      if (res.ok && json.ok) { forgetLetter(); onDelivered(json.reference ?? null, form); return; }
      if (json.fields) {
        setErrors(json.fields);
        const first = Array.from(form.elements).find((f) => json.fields![(f as HTMLInputElement).name as keyof FieldErrors]) as HTMLElement | undefined;
        first?.focus();
      }
      setFailure(json.error || "Something went wrong. Please try again.");
    } catch {
      setFailure("Network error. Please check your connection and try again.");
    }
    setSending(false);
  }

  const done = [values.name.trim().length > 1, values.service, values.message.trim().length > 19, values.budget, /.@.+\../.test(values.email)].filter(Boolean).length;
  return (
    <form ref={sheet} onSubmit={onSubmit} onFocus={(e) => { e.currentTarget.dataset.straight = ""; }} noValidate className={styles.sheet} data-post="still" aria-label="Your letter to us" aria-describedby="form-status">
      <Creases done={sending ? 5 : done} className={styles.creases} />
      <p className={styles.hello}>Hello VandLabs,</p>
      {begun === "kept" ? (
        <p className={`${styles.note} ${styles.kept}`} data-skip>
          Your letter from last time.{" "}
          <button type="button" onClick={() => { setValues({ ...EMPTY }); setBegun(""); sheet.current!.querySelector("input")!.focus(); }}>Start with a blank sheet</button>
        </p>
      ) : null}

      <div className={styles.line}>
        <label htmlFor="letter-name">my name is</label>{" "}
        <Blank shows={values.name || "your full name"}><input {...field("name")} autoComplete="name" required minLength={2} maxLength={120} placeholder="your full name" /></Blank>
        {error("name")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-company">and I write for</label>{" "}
        <Blank shows={values.company || "a company, if there is one"}><input {...field("company")} autoComplete="organization" maxLength={160} placeholder="a company, if there is one" /></Blank>
        {error("company")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-service">It is about</label>{" "}
        <Blank shows={values.service || "choose a service"}>
          <select {...field("service")} required data-empty={values.service ? undefined : ""}>
            <option value="" disabled>choose a service</option>
            {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Blank>
        {error("service")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-message">What we want to achieve, and what gets in the way:</label>
        <textarea {...field("message")} required minLength={20} maxLength={5000} rows={5} placeholder="Write it as you would tell a colleague." />
        {begun === "marked" ? <span className={styles.note} data-skip>We began with what you marked. Change anything you like.</span> : null}
        {error("message")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-budget">Our budget is</label>{" "}
        <Blank shows={values.budget || "choose a range"}>
          <select {...field("budget")} required data-empty={values.budget ? undefined : ""}>
            <option value="" disabled>choose a range</option>
            {BUDGET_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Blank>
        {error("budget")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-email">Please answer to</label>{" "}
        <Blank shows={values.email || "you@company.com"}><input {...field("email")} type="email" autoComplete="email" required maxLength={200} placeholder="you@company.com" /></Blank>
        {error("email")}
      </div>
      <div className={styles.sign}><Signature name={values.name} /></div>

      {/* Honeypot: hidden from people and assistive technology */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden" data-skip>
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>

      <div className={styles.foot}>
        <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? "Sending" : "Send your enquiry"}</button>
        <p>Only the company may stay empty. We use your details only to reply to this enquiry. See our <Link href="/privacy">privacy policy</Link>.</p>
      </div>
      <div id="form-status" role="alert" aria-live="assertive" data-skip>
        {failure ? <p className={styles.failure}>{failure}{Object.keys(errors).length ? null : <> <a href={`mailto:${email}`}>Email {email}</a></>}</p> : null}
      </div>
    </form>
  );
}

/** Where the letter lies. When it is really delivered it folds itself and flies, and the thanks is left behind. */
export function Letter({ email, known }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const [sent, setSent] = useState<{ reference: string | null; flies: boolean } | null>(null);

  useEffect(() => { if (sent) thanks.current?.focus({ preventScroll: true }); }, [sent]);

  const delivered = async (reference: string | null, sheet: HTMLFormElement) => {
    const box = place.current!;
    box.style.minHeight = `${box.offsetHeight}px`;
    if (still() || !detectWebGL()) { setSent({ reference, flies: false }); return; }
    const leave = () => setSent({ reference, flies: true });
    try {
      const k = await import("./post");
      await k.send(sheet, k.copy(sheet), leave);
    } catch {
      leave();
    }
  };
  const again = () => { place.current!.style.minHeight = ""; setSent(null); };

  return (
    <div ref={place} className={styles.place}>
      {sent ? (
        <div role="status" className={styles.sent} data-sent="" data-flies={sent.flies ? "" : undefined}>
          <h2 ref={thanks} tabIndex={-1} className="t-display">It’s on its way.</h2>
          <p className="t-lead">Thank you. Your message was delivered, and we will be in touch soon.</p>
          {sent.reference ? <p>Reference {sent.reference}</p> : null}
          <button type="button" onClick={again} className="btn btn-ghost">Write another letter</button>
        </div>
      ) : <Sheet email={email} known={known} onDelivered={delivered} />}
    </div>
  );
}
