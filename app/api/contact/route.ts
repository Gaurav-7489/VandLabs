import { createHash } from "node:crypto";
import { NextResponse, after } from "next/server";
import { validateContact, escapeHtml, type ContactInput } from "@/lib/contact-schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { redis } from "@/lib/redis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW = 10 * 60 * 1000;
const limiter = rateLimit("contact", 5, WINDOW); // 5 submissions / 10 min / visitor

/** The same letter sent again, by a second click or after a lost connection. Only a fingerprint of it is kept, for ten minutes. */
const delivered = new Map<string, { reference: string; until: number }>();
const letterKey = (d: ContactInput) => `vl:letter:${createHash("sha256").update(JSON.stringify([d.name, d.email, d.company, d.service, d.budget, d.message])).digest("base64url")}`;
async function alreadyDelivered(key: string): Promise<string | undefined> {
  const here = delivered.get(key);
  if (here && here.until > Date.now()) return here.reference;
  const there = await redis("GET", key);
  return typeof there === "string" ? there : undefined;
}
function rememberDelivery(key: string, reference: string) {
  for (const [k, v] of delivered) if (v.until <= Date.now()) delivered.delete(k);
  delivered.set(key, { reference, until: Date.now() + WINDOW });
  after(() => redis("SET", key, reference, "PX", WINDOW));
}

async function sendEmail(payload: { from: string; to: string[]; reply_to?: string; subject: string; html: string; text: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Email provider responded ${res.status}: ${detail.slice(0, 300)}`);
  }
  return (await res.json().catch(() => ({}))) as { id?: string };
}

function enquiryEmail(d: ContactInput) {
  const rows: [string, string][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Company", d.company || "—"],
    ["Service", d.service],
    ["Budget", d.budget],
  ];
  const html = `<div style="font-family:system-ui,sans-serif;color:#111">
  <h2 style="margin:0 0 16px">New enquiry from vandlabs.com</h2>
  <table cellpadding="6" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#666">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join("")}</table>
  <p style="white-space:pre-wrap;border-top:1px solid #ddd;padding-top:16px;margin-top:16px">${escapeHtml(d.message)}</p>
</div>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${d.message}`;
  return { html, text };
}

export async function POST(req: Request) {
  const rl = await limiter(clientIp(req));
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please try again in a few minutes or email hello@vandlabs.com." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const result = validateContact(body);
  if (!result.ok) {
    if (result.spam) {
      // Do not reveal spam detection details; do not report success either.
      return NextResponse.json({ ok: false, error: "Your message could not be sent. Please email hello@vandlabs.com." }, { status: 400 });
    }
    return NextResponse.json({ ok: false, error: "Please correct the highlighted fields.", fields: result.errors }, { status: 422 });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error("[contact] Email delivery is not configured (RESEND_API_KEY / CONTACT_TO_EMAIL / CONTACT_FROM_EMAIL).");
    return NextResponse.json(
      { ok: false, error: "Our enquiry service is temporarily unavailable. Please email hello@vandlabs.com directly." },
      { status: 503 },
    );
  }

  const d = result.data, key = letterKey(d);
  try {
    const before = await alreadyDelivered(key);
    if (before !== undefined) return NextResponse.json({ ok: true, reference: before || null });

    const { html, text } = enquiryEmail(d);
    const sent = await sendEmail({
      from: CONTACT_FROM_EMAIL,
      to: [CONTACT_TO_EMAIL],
      reply_to: d.email,
      subject: `New enquiry: ${d.service} — ${d.name}`,
      html,
      text,
    });

    // Confirmation to the enquirer is best-effort and never affects the primary result.
    if (process.env.CONTACT_SEND_CONFIRMATION !== "false") {
      const first = escapeHtml(d.name.split(" ")[0] || d.name);
      // after() keeps the serverless function alive until this finishes, without delaying the response.
      after(() => sendEmail({
        from: CONTACT_FROM_EMAIL,
        to: [d.email],
        subject: "We received your enquiry — VandLabs",
        html: `<div style="font-family:system-ui,sans-serif;color:#111"><p>Hi ${first},</p><p>Thank you for reaching out to VandLabs. We have received your enquiry about <strong>${escapeHtml(d.service)}</strong> and will be in touch soon.</p><p>— VandLabs<br/><a href="https://www.vandlabs.com">vandlabs.com</a></p></div>`,
        text: `Hi ${d.name.split(" ")[0]},\n\nThank you for reaching out to VandLabs. We have received your enquiry about ${d.service} and will be in touch soon.\n\n— VandLabs`,
      }).then(
        () => undefined,
        (err) => console.warn("[contact] confirmation email failed:", err instanceof Error ? err.message : err),
      ));
    }

    const reference = sent.id?.slice(0, 8) ?? "";
    rememberDelivery(key, reference);
    return NextResponse.json({ ok: true, reference: reference || null });
  } catch (err) {
    console.error("[contact] delivery failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { ok: false, error: "We couldn't deliver your message right now. Please try again or email hello@vandlabs.com." },
      { status: 502 },
    );
  }
}

export function GET() {
  return NextResponse.json({ ok: false, error: "Method not allowed." }, { status: 405 });
}
