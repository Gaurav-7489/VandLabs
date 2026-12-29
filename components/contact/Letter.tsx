"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode, type RefObject } from "react";
import { ahead, Part } from "@/components/ui/Part";
import { channels } from "@/lib/channels";
import { readContext } from "@/lib/client-connect/context";
import { BUDGETS, budgetText, OWN_RANGE } from "@/lib/client-connect/money";
import { makeCode } from "@/lib/client-connect/templates";
import { EMPTY, type Catalogue, type Enquiry } from "@/lib/client-connect/types";
import { LIMITS, validate, type Errors } from "@/lib/client-connect/validation";
import { forgetLetter, keepLetter, readLetter, useChoice } from "@/lib/consent";
import { detectWebGL } from "@/lib/hooks";
import { readSaid } from "@/lib/said";
import { Creases } from "./Creases";
import { Signature } from "./Signature";
import styles from "./Letter.module.css";

/* The detailed questions and the finished brief are only fetched when somebody gets there. */
const getPages = () => import("@/components/client-connect/Pages").then((m) => m.Pages);
const getReview = () => import("@/components/client-connect/Review").then((m) => m.Review);

type Change = (patch: Partial<Enquiry>) => void;
/** What the sheet asks for. An error in anything else belongs to the detailed pages. */
const ON_SHEET = ["name", "company", "needs", "message", "budget", "email", "phone"] as const;
type Field = (typeof ON_SHEET)[number];

/** What was kept of a letter begun earlier, as far as it still fits the form. */
function before({ topics }: Catalogue): Partial<Enquiry> | null {
  const old = readLetter();
  if (!old) return null;
  const text = (k: string, most: number) => (typeof old[k] === "string" ? (old[k] as string).slice(0, most) : "");
  const topic = topics.find((t) => t.title === text("service", 200)), budget = text("budget", 200);
  return { name: text("name", LIMITS.name), company: text("company", LIMITS.company), needs: topic ? [topic.id] : [], message: text("message", LIMITS.message), budget: (BUDGETS as readonly string[]).includes(budget) ? budget : "", email: text("email", LIMITS.email), phone: text("phone", LIMITS.phone) };
}
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  catalogue: Catalogue;
  /** the services with their problems, for the sentences a visitor has marked on another page (lib/said.ts) */
  known: { slug: string; problems: string[] }[];
};

/** A gap in a sentence. It is as wide as what is written in it. */
function Blank({ shows, children }: { shows: string; children: ReactNode }) {
  return <span className={styles.blank} data-shows={shows}>{children}</span>;
}

type SheetProps = {
  sheet: RefObject<HTMLFormElement | null>;
  e: Enquiry; change: Change; catalogue: Catalogue;
  /** with what the visitor marked on a service page, or with the letter from last time */
  begun: "" | "marked" | "kept";
  /** only the first time the sheet comes in as a plane */
  arrives: boolean;
  busy: boolean; failure: string;
  onBlank: () => void; onDetail: (errors?: Errors) => void; onDone: () => void;
};

/** The quick enquiry, written as a letter. */
function Sheet({ sheet, e, change, catalogue, begun, arrives, busy, failure, onBlank, onDetail, onDone }: SheetProps) {
  const [errors, setErrors] = useState<Errors>({});
  const first = useRef(arrives);

  // The sheet comes in as a paper plane, unless the page was slow: then it just appears.
  useEffect(() => {
    const el = sheet.current!, show = () => { el.dataset.post = ""; };
    if (!first.current || still() || Number(getComputedStyle(el).opacity) > 0 || !detectWebGL()) { show(); return; }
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
  }, [sheet]);

  // the message gets as many lines as it needs
  useEffect(() => {
    const t = sheet.current!.querySelector("textarea")!;
    t.style.height = "auto";
    t.style.height = `${t.scrollHeight}px`;
  }, [sheet, e.message]);

  const marks = (name: Field) => ({ id: `letter-${name}`, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `${name}-error` : undefined });
  const field = (name: Exclude<Field, "needs">) => ({ ...marks(name), name, value: e[name], onChange: (ev: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => change({ [name]: ev.target.value }) });
  const error = (name: Field) => (errors[name] ? <span id={`${name}-error`} className={styles.error} data-skip>{errors[name]}</span> : null);

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const found = validate(e), here = ON_SHEET.filter((k) => found[k]);
    setErrors(found);
    if (here.length) { sheet.current!.querySelector<HTMLElement>(`#letter-${here[0]}`)?.focus(); return; }
    if (Object.keys(found).length) onDetail(found);
    else onDone();
  }

  const chosen = catalogue.topics.filter((t) => e.needs.includes(t.id)), about = chosen.length > 1 ? `${chosen[0].short} and ${chosen.length - 1} more` : chosen[0]?.title ?? "";
  const own = e.budget === OWN_RANGE ? budgetText(e) || OWN_RANGE : "", like = catalogue.works.find((w) => w.slug === e.like);
  const done = [e.name.trim().length > 1, e.needs.length, e.message.trim().length > 9, e.budget, /.@.+\../.test(e.email) || e.phone.replace(/\D/g, "").length > 6].filter(Boolean).length;
  return (
    <form ref={sheet} onSubmit={onSubmit} onFocus={(ev) => { ev.currentTarget.dataset.straight = ""; ahead(getReview); }} noValidate className={styles.sheet} data-post="still" aria-label="Your letter to us" aria-describedby="form-status">
      <Creases done={busy ? 5 : done} className={styles.creases} />
      <p className={styles.hello}>Hello VandLabs,</p>
      {begun === "kept" ? (
        <p className={`${styles.note} ${styles.kept}`} data-skip>
          Your letter from last time.{" "}
          <button type="button" onClick={() => { onBlank(); sheet.current!.querySelector("input")!.focus(); }}>Start with a blank sheet</button>
        </p>
      ) : null}

      <div className={styles.line}>
        <label htmlFor="letter-name">my name is</label>{" "}
        <Blank shows={e.name || "your full name"}><input {...field("name")} autoComplete="name" required maxLength={LIMITS.name} placeholder="your full name" /></Blank>
        {error("name")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-company">and I write for</label>{" "}
        <Blank shows={e.company || "a company, if there is one"}><input {...field("company")} autoComplete="organization" maxLength={LIMITS.company} placeholder="a company, if there is one" /></Blank>
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-needs">It is about</label>{" "}
        <Blank shows={about || "choose a service"}>
          <select {...marks("needs")} name="service" required value={about} data-empty={about ? undefined : ""} onChange={(ev) => { const t = catalogue.topics.find((x) => x.title === ev.target.value); if (t) change({ needs: [t.id] }); }}>
            <option value="" disabled>choose a service</option>
            {chosen.length > 1 ? <option>{about}</option> : null}
            {([["service", "Services"], ["product", "Products"], ["other", "Something else"]] as const).map(([kind, name]) => (
              <optgroup key={kind} label={name}>{catalogue.topics.filter((t) => t.kind === kind).map((t) => <option key={t.id}>{t.title}</option>)}</optgroup>
            ))}
          </select>
        </Blank>
        {like ? (
          <span className={styles.note} data-skip>
            Inspired by our work for {like.title}. <button type="button" className={styles.small} onClick={() => change({ like: "" })}>Leave this out</button>
          </span>
        ) : null}
        {error("needs")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-message">What we want to achieve, and what gets in the way:</label>
        <textarea {...field("message")} required maxLength={LIMITS.message} rows={5} placeholder="Write it as you would tell a colleague." />
        {begun === "marked" ? <span className={styles.note} data-skip>We began with what you marked. Change anything you like.</span> : null}
        {error("message")}
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-budget">Our budget is</label>{" "}
        <Blank shows={own || e.budget || "open, or choose a range"}>
          <select {...field("budget")} data-empty={e.budget ? undefined : ""}>
            <option value="">open, or choose a range</option>
            {BUDGETS.map((o) => <option key={o}>{o}</option>)}
            {own ? <option value={OWN_RANGE}>{own}</option> : null}
          </select>
        </Blank>
      </div>
      <div className={styles.line}>
        <label htmlFor="letter-email">Please answer to</label>{" "}
        <Blank shows={e.email || "you@company.com"}><input {...field("email")} type="email" autoComplete="email" maxLength={LIMITS.email} placeholder="you@company.com" /></Blank>{" "}
        <label htmlFor="letter-phone">or call<span className="sr-only"> or write on WhatsApp to</span></label>{" "}
        <Blank shows={e.phone || "+1 555 010 0000"}><input {...field("phone")} type="tel" autoComplete="tel" maxLength={LIMITS.phone} placeholder="+1 555 010 0000" /></Blank>
        {error("email")}{error("phone")}
      </div>
      <div className={styles.sign}><Signature name={e.name} /></div>

      <div className={styles.foot}>
        <div className={styles.ways}>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "One moment" : "Make my project brief"}</button>
          <button type="button" className="btn btn-ghost" disabled={busy} onPointerEnter={() => ahead(getPages)} onFocus={() => ahead(getPages)} onClick={() => onDetail()}>Add more detail</button>
        </div>
        <p>Nothing is sent yet. Your project brief is generated privately on your device. Information is shared only when you choose a communication method. See our <Link href="/privacy">privacy policy</Link>.</p>
      </div>
      <div id="form-status" role="alert" aria-live="assertive" data-skip>
        {failure ? <p className={styles.failure}>{failure} <a href={`mailto:${channels.email}`}>Email {channels.email}</a></p> : null}
      </div>
    </form>
  );
}

/**
 * Where the letter lies, and the whole way of an enquiry: the letter or its detailed pages, then the brief that is made from them.
 * When the brief is asked for, the sheet folds itself and flies, and the brief is left behind. Nothing leaves the device here.
 */
export function Letter({ known, catalogue }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLFormElement>(null);
  const [e, setE] = useState<Enquiry>(EMPTY);
  const [view, setView] = useState<"letter" | "pages" | "brief">("letter");
  const [back, setBack] = useState<"letter" | "pages">("letter"); // where "Edit details" leads
  const [seen, setSeen] = useState(false);
  const [code, setCode] = useState("");
  const [flies, setFlies] = useState(false);
  const [busy, setBusy] = useState(false);
  const [begun, setBegun] = useState<"" | "marked" | "kept">("");
  const [found, setFound] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const change: Change = (patch) => setE((v) => ({ ...v, ...patch }));

  // Arriving from another page brings along what it was about (lib/client-connect/context.ts) and what sounded familiar there (&said=).
  // A letter that was begun earlier is there again, if the visitor agreed to have it kept.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), context = readContext(q, catalogue), said = readSaid(known, q.get("service"), q.get("said")), old = before(catalogue);
    if (!Object.keys(context).length && !said.length && !old) return;
    const marked = said.length ? `This sounds like us:\n${said.map((s) => `– ${s}`).join("\n")}` : "", message = old?.message ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL and the browser's storage once on the client
    setE((v) => (v !== EMPTY ? v : { ...EMPTY, ...old, ...context, message: !marked || message.includes(marked) ? message : `${message.trim() ? `${message.trimEnd()}\n\n` : ""}${marked}\n\n` }));
    setBegun(old ? "kept" : said.length ? "marked" : "");
  }, [known, catalogue]);

  const choice = useChoice();
  useEffect(() => {
    if (!choice?.preferences || e === EMPTY) return;
    keepLetter({ name: e.name, company: e.company, service: catalogue.topics.find((t) => t.id === e.needs[0])?.title ?? "", message: e.message, budget: e.budget === OWN_RANGE ? "" : e.budget, email: e.email, phone: e.phone });
  }, [choice, e, catalogue]);

  /** The next view begins where the last one began, not where its button was. */
  const top = () => { if (place.current!.getBoundingClientRect().top < 0) place.current!.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" }); };
  const show = (next: typeof view) => { place.current!.style.minHeight = ""; setSeen(true); setFailure(""); setView(next); requestAnimationFrame(top); };

  const detail = (errors: Errors = {}) => { setFound(errors); setBusy(true); getPages().then(() => { ahead(getPages); show("pages"); }, lost).finally(() => setBusy(false)); };
  const lost = () => { setBusy(false); setFailure("This part of the page did not load. Please check your connection and try again."); };

  const finish = async (from: "letter" | "pages") => {
    setBusy(true);
    setFailure("");
    try { await getReview(); } catch { lost(); return; }
    ahead(getReview);
    const box = place.current!, form = sheet.current!;
    box.style.minHeight = `${box.offsetHeight}px`;
    let left = false;
    const leave = (flown: boolean) => {
      if (left) return;
      left = true;
      setCode((c) => c || makeCode()); setBack(from); setFlies(flown); setBusy(false); setSeen(true); setView("brief");
      requestAnimationFrame(top);
    };
    if (still() || !detectWebGL()) { leave(false); return; }
    try {
      const k = await import("./post");
      await k.send(form, k.copy(form), () => leave(true));
    } catch {
      leave(false);
    }
  };
  const again = () => { forgetLetter(); setE({ ...EMPTY }); setCode(""); setBegun(""); setFound({}); show("letter"); };

  return (
    <div ref={place} className={styles.place}>
      {view === "letter" ? (
        <Sheet sheet={sheet} e={e} change={change} catalogue={catalogue} begun={begun} arrives={!seen} busy={busy} failure={failure}
          onBlank={() => { setE({ ...EMPTY }); setBegun(""); }} onDetail={detail} onDone={() => finish("letter")} />
      ) : null}
      {view === "pages" ? <Part get={getPages} wanted onFail={() => show("letter")} props={{ sheet, e, change, catalogue, found, busy, failure, onBack: () => show("letter"), onDone: () => finish("pages") }} /> : null}
      {view === "brief" ? <Part get={getReview} wanted props={{ e, catalogue, code, flies, onEdit: () => show(back), onAgain: again }} onFail={() => show(back)} /> : null}
    </div>
  );
}
