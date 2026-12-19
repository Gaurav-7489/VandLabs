"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { BUDGET_OPTIONS, SERVICE_BY_SLUG, SERVICE_OPTIONS, type FieldErrors } from "@/lib/contact-schema";
import { site } from "@/lib/content";
import { SplitHeading } from "@/components/motion";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; reference: string | null } | { kind: "error"; message: string };

const fieldBase =
  "mt-2 w-full border-0 border-b border-line-2 bg-transparent px-0 py-3 text-[17px] text-fg transition-colors placeholder:text-soft focus:border-accent aria-[invalid=true]:border-danger";

/** A checkmark that draws itself inside a square when the message is delivered. */
function CheckDraw() {
  return (
    <svg viewBox="0 0 48 48" className="check-draw size-12 text-accent" aria-hidden>
      <rect x="1" y="1" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ ["--len" as string]: 184 }} />
      <path
        d="M14 25 L21 32 L35 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
        style={{ ["--len" as string]: 32, ["--d" as string]: "350ms" }}
      />
    </svg>
  );
}

export function ContactForm() {
  const [startedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [service, setService] = useState("");

  // Arriving from a service or product page preselects it (?service=<slug>).
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("service");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the URL once on the client
    if (slug && SERVICE_BY_SLUG[slug]) setService(SERVICE_BY_SLUG[slug]);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus({ kind: "sending" });
    setErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, startedAt }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: FieldErrors; reference?: string | null };
      if (res.ok && json.ok) {
        setStatus({ kind: "sent", reference: json.reference ?? null });
        form.reset();
        setService("");
        return;
      }
      if (json.fields) {
        setErrors(json.fields);
        const first = Object.keys(json.fields)[0];
        if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      }
      setStatus({ kind: "error", message: json.error || "Something went wrong. Please try again." });
    } catch {
      setStatus({ kind: "error", message: "Network error. Please check your connection and try again." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="border border-line bg-ink-2 p-8 md:p-12">
        <CheckDraw />
        <SplitHeading className="t-h2 mt-8" text="Thank you. Your message was delivered." />
        <p className="mt-4 max-w-md text-[16px] leading-relaxed text-mute">
          We&apos;ve received your enquiry and will be in touch soon.
          {status.reference ? <span className="label mt-6 block">Reference {status.reference}</span> : null}
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="btn btn-ghost mt-10">
          Send another message
        </button>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-2 text-[14px] font-medium text-danger">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof FieldErrors) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10" aria-describedby="form-status">
      <div className="grid gap-10 sm:grid-cols-2">
        <label className="block">
          <span className="text-[15px] font-medium text-fg">Full name *</span>
          <input name="name" autoComplete="name" required minLength={2} maxLength={120} className={fieldBase} placeholder="Your name" {...aria("name")} />
          {err("name")}
        </label>
        <label className="block">
          <span className="text-[15px] font-medium text-fg">Email *</span>
          <input name="email" type="email" autoComplete="email" required maxLength={200} className={fieldBase} placeholder="you@company.com" {...aria("email")} />
          {err("email")}
        </label>
      </div>
      <label className="block">
        <span className="text-[15px] font-medium text-fg">Company</span>
        <input name="company" autoComplete="organization" maxLength={160} className={fieldBase} placeholder="Company or organization" {...aria("company")} />
        {err("company")}
      </label>
      <div className="grid gap-10 sm:grid-cols-2">
        <label className="block">
          <span className="text-[15px] font-medium text-fg">Service *</span>
          <select name="service" required value={service} onChange={(e) => setService(e.target.value)} className={`${fieldBase} appearance-none`} {...aria("service")}>
            <option value="" disabled className="bg-ink">
              Choose a service
            </option>
            {SERVICE_OPTIONS.map((o) => (
              <option key={o} value={o} className="bg-ink">
                {o}
              </option>
            ))}
          </select>
          {err("service")}
        </label>
        <label className="block">
          <span className="text-[15px] font-medium text-fg">Budget *</span>
          <select name="budget" required defaultValue="" className={`${fieldBase} appearance-none`} {...aria("budget")}>
            <option value="" disabled className="bg-ink">
              Choose a range
            </option>
            {BUDGET_OPTIONS.map((o) => (
              <option key={o} value={o} className="bg-ink">
                {o}
              </option>
            ))}
          </select>
          {err("budget")}
        </label>
      </div>
      <label className="block">
        <span className="text-[15px] font-medium text-fg">Project details *</span>
        <textarea
          name="message"
          required
          minLength={20}
          maxLength={5000}
          rows={6}
          className={`${fieldBase} resize-y`}
          placeholder="What are you trying to achieve? What's getting in the way?"
          {...aria("message")}
        />
        {err("message")}
      </label>

      {/* Honeypot: hidden from people and assistive technology */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-[14px] leading-relaxed text-mute">
          We use your details only to reply to this enquiry. See our{" "}
          <Link href="/privacy" className="text-mute underline underline-offset-4 hover:text-fg">
            privacy policy
          </Link>
          .
        </p>
        <button type="submit" className="btn btn-primary justify-center disabled:opacity-60" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? (
            <>
              Sending <Loader2 className="size-4 animate-spin" aria-hidden />
            </>
          ) : (
            <>
              Send your enquiry
            </>
          )}
        </button>
      </div>
      <div id="form-status" role="alert" aria-live="assertive" className="min-h-6">
        {status.kind === "error" ? (
          <p className="border border-danger/50 bg-danger/5 px-4 py-3 text-[14px] text-fg">
            {status.message}{" "}
            <a className="underline underline-offset-4" href={`mailto:${site.email}`}>
              Email {site.email}
            </a>
          </p>
        ) : null}
      </div>
    </form>
  );
}
