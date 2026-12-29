"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Creases } from "@/components/contact/Creases";
import { channels } from "@/lib/channels";
import { questionsFor } from "@/lib/client-connect/brief";
import { COUNTRIES } from "@/lib/client-connect/countries";
import { BUDGETS, CURRENCIES, OWN_RANGE } from "@/lib/client-connect/money";
import { REACH, STAGES, TIMELINES } from "@/lib/client-connect/questions";
import type { Answer, Catalogue, Enquiry } from "@/lib/client-connect/types";
import { LIMITS, validate, type Errors } from "@/lib/client-connect/validation";
import letter from "@/components/contact/Letter.module.css";
import styles from "./Pages.module.css";

const PAGES = ["About you", "What you need", "The project", "Budget and timing"];
/** Where an error can be put right. */
const PAGE_OF: Partial<Record<keyof Enquiry, number>> = { name: 0, email: 0, phone: 0, website: 0, needs: 1, message: 2, budgetFrom: 3, budgetTo: 3 };

const firstOf = (f: Errors) => (Object.keys(PAGE_OF) as (keyof Enquiry)[]).filter((k) => f[k]).sort((a, b) => PAGE_OF[a]! - PAGE_OF[b]!)[0];
const at = (form: HTMLElement | null, field?: keyof Enquiry) => (field ? form?.querySelector<HTMLElement>(`#d-${field}, [name="d-${field}"]`) : null);

type Props = {
  sheet: RefObject<HTMLFormElement | null>;
  e: Enquiry; change: (patch: Partial<Enquiry>) => void; catalogue: Catalogue;
  found: Errors; busy: boolean; failure: string;
  onBack: () => void; onDone: () => void;
};

/** One field with its label over it. */
function Field({ id, label, hint, error, wide, children }: { id: string; label: string; hint?: string; error?: string; wide?: boolean; children: (marks: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode }) {
  const about = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className={styles.field} data-wide={wide ? "" : undefined}>
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": about || undefined })}
      {hint ? <small id={`${id}-hint`}>{hint}</small> : null}
      {error ? <span id={`${id}-error`} className={letter.error}>{error}</span> : null}
    </div>
  );
}

/** Answers to tick. With `one`, only one of them; ticking it again takes it back. */
function Picks({ name, label, of, value, one, error, onChange }: { name: string; label: string; of: (string | { value: string; label: string })[]; value: string[]; one?: boolean; error?: string; onChange: (v: string[]) => void }) {
  return (
    <fieldset className={styles.picks} aria-describedby={error ? `${name}-error` : undefined}>
      <legend>{label}</legend>
      <div>
        {of.map((o) => {
          const v = typeof o === "string" ? o : o.value, on = value.includes(v);
          return (
            <label key={v} className={styles.pick}>
              <input type={one ? "radio" : "checkbox"} name={name} value={v} checked={on}
                onChange={() => onChange(one ? [v] : on ? value.filter((x) => x !== v) : [...value, v])}
                onClick={one && on ? () => onChange([]) : undefined} />
              <span>{typeof o === "string" ? o : o.label}</span>
            </label>
          );
        })}
      </div>
      {error ? <span id={`${name}-error`} className={letter.error}>{error}</span> : null}
    </fieldset>
  );
}

/** The detailed brief: the same letter, on four pages. Only a name, an address, a topic and a sentence are needed. */
export function Pages({ sheet, e, change, catalogue, found, busy, failure, onBack, onDone }: Props) {
  const [page, setPage] = useState(() => PAGE_OF[firstOf(found) ?? "name"]!);
  const [errors, setErrors] = useState<Errors>(found);
  const title = useRef<HTMLHeadingElement>(null);

  /** Takes the visitor to the first thing that has to be put right. */
  const toError = (f: Errors) => {
    const first = firstOf(f);
    if (!first) return;
    setPage(PAGE_OF[first]!);
    requestAnimationFrame(() => requestAnimationFrame(() => at(sheet.current, first)?.focus()));
  };
  // opened: at the title, or at what the letter has found
  const began = useRef(found);
  useEffect(() => { (at(sheet.current, firstOf(began.current)) ?? title.current)?.focus({ preventScroll: true }); }, [sheet]);

  const go = (to: number) => {
    setPage(to);
    requestAnimationFrame(() => { title.current?.focus({ preventScroll: true }); if (sheet.current!.getBoundingClientRect().top < 0) sheet.current!.scrollIntoView({ block: "start" }); });
  };
  const next = () => {
    const f = validate(e), here = Object.fromEntries(Object.entries(f).filter(([k]) => PAGE_OF[k as keyof Enquiry] === page)) as Errors;
    setErrors(here);
    if (Object.keys(here).length) toError(here); else go(page + 1);
  };
  const finish = () => { const f = validate(e); setErrors(f); if (Object.keys(f).length) toError(f); else onDone(); };

  const input = (name: "name" | "company" | "role" | "email" | "phone" | "website", more: React.InputHTMLAttributes<HTMLInputElement>) => function Input(marks: object) {
    return <input {...marks} name={name} value={e[name]} maxLength={LIMITS[name]} onChange={(ev) => change({ [name]: ev.target.value })} {...more} />;
  };
  const select = (name: "country" | "timeline" | "currency" | "budget", empty: string | null, of: [string, string][]) => function Select(marks: object) {
    return (
      <select {...marks} name={name} value={e[name]} onChange={(ev) => change({ [name]: ev.target.value })}>
        {empty === null ? null : <option value="">{empty}</option>}
        {of.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    );
  };
  const answer = (id: string, a: Answer) => change({ answers: { ...e.answers, [id]: a } });
  const line = (id: string) => (typeof e.answers[id] === "string" ? (e.answers[id] as string) : "");
  const need = (needs: string[]) => {
    const order = [...e.needs.filter((n) => needs.includes(n)), ...needs.filter((n) => !e.needs.includes(n))];
    change({ needs: order, wants: e.wants.filter((w) => order.includes(w.split("/")[0])) });
  };
  const chosen = catalogue.topics.filter((t) => e.needs.includes(t.id)), asked = questionsFor(e, catalogue.topics), like = catalogue.works.find((w) => w.slug === e.like);
  const project = chosen.some((t) => t.kind === "service") || !chosen.length || e.needs.includes("unsure");
  const same = (list: readonly string[]): [string, string][] => list.map((x) => [x, x]);

  return (
    <form ref={sheet} noValidate className={`${letter.sheet} ${styles.sheet}`} data-post="" data-straight="" aria-label="Your detailed project brief" onSubmit={(ev) => { ev.preventDefault(); if (page < PAGES.length - 1) next(); else finish(); }}>
      <Creases done={busy ? 5 : page + 1} className={letter.creases} />
      <nav aria-label="Pages of your brief" data-skip>
        <ol className={styles.steps}>
          {PAGES.map((p, i) => <li key={p}><button type="button" aria-current={i === page ? "step" : undefined} data-done={i < page ? "" : undefined} onClick={() => go(i)}><span className="sr-only">{`Page ${i + 1}: `}</span>{p}</button></li>)}
        </ol>
      </nav>
      <h2 ref={title} tabIndex={-1} className={letter.hello}>{PAGES[page]}</h2>

      {page === 0 ? (
        <div className={styles.grid}>
          <Field id="d-name" label="Full name" error={errors.name}>{input("name", { autoComplete: "name", required: true })}</Field>
          <Field id="d-company" label="Company">{input("company", { autoComplete: "organization" })}</Field>
          <Field id="d-role" label="Your role">{input("role", { autoComplete: "organization-title" })}</Field>
          <Field id="d-country" label="Country">{select("country", "Choose, if you like", Object.entries(COUNTRIES))}</Field>
          <Field id="d-email" label="Email" hint="An email address or a phone number is enough." error={errors.email}>{input("email", { type: "email", autoComplete: "email" })}</Field>
          <Field id="d-phone" label="Phone or WhatsApp" hint="With the country code" error={errors.phone}>{input("phone", { type: "tel", autoComplete: "tel" })}</Field>
          <Field id="d-website" label="Your website today" wide error={errors.website}>{input("website", { inputMode: "url", autoComplete: "url", placeholder: "company.com" })}</Field>
        </div>
      ) : null}

      {page === 1 ? (
        <div className={styles.stack}>
          <p className={styles.say}>Choose as many as you like.</p>
          {([["service", "Services"], ["product", "Our products"], ["other", "Something else"]] as const).map(([kind, name]) => (
            <Picks key={kind} name="d-needs" label={name} of={catalogue.topics.filter((t) => t.kind === kind).map((t) => ({ value: t.id, label: t.title }))} value={e.needs} onChange={need} error={kind === "other" ? errors.needs : undefined} />
          ))}
          {chosen.filter((t) => t.wants.length).map((t) => (
            <Picks key={t.id} name={`d-wants-${t.id}`} label={`${t.title}: which parts?`} of={t.wants.map((w) => ({ value: `${t.id}/${w}`, label: w }))} value={e.wants} onChange={(wants) => change({ wants })} />
          ))}
          {like ? <p className={letter.note}>Inspired by our work for {like.title}. <button type="button" className={letter.small} onClick={() => { change({ like: "" }); title.current?.focus(); }}>Leave this out</button></p> : null}
        </div>
      ) : null}

      {page === 2 ? (
        <div className={styles.stack}>
          <Field id="d-message" label="What is the problem today?" error={errors.message}>{(m) => <textarea {...m} name="message" rows={3} required maxLength={LIMITS.message} value={e.message} onChange={(ev) => change({ message: ev.target.value })} placeholder="Write it as you would tell a colleague." />}</Field>
          <Field id="d-outcome" label="What should be different afterwards?">{(m) => <textarea {...m} name="outcome" rows={2} maxLength={LIMITS.outcome} value={e.outcome} onChange={(ev) => change({ outcome: ev.target.value })} />}</Field>
          {project ? <Picks one name="d-stage" label="Where does the project stand?" of={STAGES} value={[line("stage")]} onChange={([v = ""]) => answer("stage", v)} /> : null}
          {asked.map(({ topic, questions }) => (
            <section key={topic.id} className={styles.topic} aria-label={topic.title}>
              <h3>{topic.title}</h3>
              <p className={styles.say}>Answer what you can. Anything may stay open.</p>
              {questions.map((q) => {
                const id = `d-${q.id.replace(".", "-")}`, a = e.answers[q.id];
                if (q.kind === "one" || q.kind === "many") return <Picks key={q.id} name={id} label={q.ask} of={q.of!} one={q.kind === "one"} value={Array.isArray(a) ? a : a ? [a] : []} onChange={(v) => answer(q.id, q.kind === "one" ? v[0] ?? "" : v)} />;
                return (
                  <Field key={q.id} id={id} label={q.ask} hint={q.hint}>
                    {(m) => (q.kind === "lines"
                      ? <textarea {...m} rows={2} maxLength={LIMITS.lines} value={line(q.id)} onChange={(ev) => answer(q.id, ev.target.value)} />
                      : <input {...m} maxLength={LIMITS.line} value={line(q.id)} onChange={(ev) => answer(q.id, ev.target.value)} />)}
                  </Field>
                );
              })}
            </section>
          ))}
        </div>
      ) : null}

      {page === 3 ? (
        <div className={styles.stack}>
          <p className={styles.say}>None of this is needed. If you don’t know yet, we work it out together.</p>
          <div className={styles.grid}>
            <Field id="d-budget" label="Budget">{select("budget", "Leave open", [...same(BUDGETS), [OWN_RANGE, OWN_RANGE]])}</Field>
            <Field id="d-timeline" label="Timeline">{select("timeline", "Leave open", same(TIMELINES))}</Field>
            {e.budget === OWN_RANGE ? (
              <div className={styles.range} data-wide="">
                <Field id="d-currency" label="Currency">{select("currency", null, same(CURRENCIES))}</Field>
                {(["budgetFrom", "budgetTo"] as const).map((k) => <Field key={k} id={`d-${k}`} label={k === "budgetFrom" ? "From" : "Up to"} error={errors[k]}>{(m) => <input {...m} inputMode="decimal" maxLength={18} value={e[k]} onChange={(ev) => change({ [k]: ev.target.value })} />}</Field>)}
              </div>
            ) : null}
            <Field id="d-launch" label="Target launch">{(m) => <input {...m} type="date" value={e.launch} onChange={(ev) => change({ launch: ev.target.value })} />}</Field>
          </div>
          <Picks one name="d-reach" label="How should we get back to you?" of={REACH} value={[e.reach]} onChange={([reach = ""]) => change({ reach })} />
          <section className={styles.topic} aria-label="A first meeting">
            <h3>A first meeting</h3>
            <p className={styles.say}>Suggest a time, if you like. It is a request: we confirm it in our reply.</p>
            <div className={styles.grid}>
              <Field id="d-meetDate" label="Requested date">{(m) => <input {...m} type="date" value={e.meetDate} onChange={(ev) => change({ meetDate: ev.target.value, meetZone: e.meetZone || Intl.DateTimeFormat().resolvedOptions().timeZone })} />}</Field>
              <Field id="d-meetTime" label="Requested time">{(m) => <input {...m} type="time" value={e.meetTime} onChange={(ev) => change({ meetTime: ev.target.value, meetZone: e.meetZone || Intl.DateTimeFormat().resolvedOptions().timeZone })} />}</Field>
              <Field id="d-meetZone" label="Your time zone" wide>{(m) => <input {...m} maxLength={60} value={e.meetZone} onChange={(ev) => change({ meetZone: ev.target.value })} placeholder="Europe/London" />}</Field>
            </div>
          </section>
        </div>
      ) : null}

      <div className={styles.foot} data-skip>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "One moment" : page < PAGES.length - 1 ? "Next page" : "Make my project brief"}</button>
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => (page ? go(page - 1) : onBack())}>{page ? "Back" : "Back to the letter"}</button>
        {page && page < PAGES.length - 1 ? <button type="button" className={styles.enough} disabled={busy} onClick={finish}>That is enough, make my brief</button> : null}
        <p>Nothing is sent yet. Your project brief is generated privately on your device. Please leave out passwords and keys.</p>
      </div>
      <div role="alert" data-skip>{failure ? <p className={letter.failure}>{failure} <a href={`mailto:${channels.email}`}>Email {channels.email}</a></p> : null}</div>
    </form>
  );
}
