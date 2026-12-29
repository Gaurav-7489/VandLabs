import { channels } from "./channels.ts";

/** What the letter on /contact asks for. It becomes one short message, which the visitor sends by WhatsApp or by email. */
export type Enquiry = { name: string; company: string; service: string; message: string; budget: string };
export type Errors = Partial<Record<keyof Enquiry, string>>;
export const EMPTY: Enquiry = { name: "", company: "", service: "", message: "", budget: "" };
/** The message is kept short, so that it always fits into a link. */
export const LIMITS = { name: 120, company: 160, message: 1000 } as const;

export function validate(e: Enquiry): Errors {
  const errors: Errors = {};
  if (e.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!e.service) errors.service = "Please choose what it is about. “Not sure yet” is fine.";
  if (e.message.trim().length < 10) errors.message = "Please tell us a little more, one sentence is enough.";
  return errors;
}

/** The message, the same for WhatsApp and email. `like` is the case study the visitor came from. */
export function messageOf(e: Enquiry, like = ""): string {
  const who = `Hello VandLabs, I’m ${e.name.trim()}${e.company.trim() ? ` from ${e.company.trim()}` : ""}.`;
  const about = e.service === "Not sure yet" ? "I’m not sure yet which service I need." : `It’s about ${e.service}.`;
  return [
    `${who} ${about}${like ? ` I like your work for ${like}.` : ""}`,
    e.message.trim(),
    e.budget && e.budget !== "Prefer to discuss" ? `Budget: ${e.budget}` : "",
  ].filter(Boolean).join("\n\n");
}

export const whatsappLink = (text: string) => `https://wa.me/${channels.whatsapp.digits}?text=${encodeURIComponent(text)}`;
/** Mail programs want line ends as CR LF. */
export const emailLink = (e: Enquiry, text: string) =>
  `mailto:${channels.email}?subject=${encodeURIComponent(`Project enquiry from ${e.company.trim() || e.name.trim()}`)}&body=${encodeURIComponent(text.replace(/\r?\n/g, "\r\n"))}`;
