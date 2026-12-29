import { amount, OWN_RANGE } from "./money.ts";
import type { Enquiry } from "./types.ts";

export type Errors = Partial<Record<keyof Enquiry, string>>;
export const LIMITS = { name: 120, company: 160, role: 120, email: 200, phone: 40, website: 300, message: 5000, outcome: 2000, line: 300, lines: 1500 } as const;

export const isEmail = (t: string) => /^[^\s@<>()",;:]+@[^\s@.,;:]+(\.[^\s@.,;:]+)+$/.test(t.trim()) && t.trim().length <= LIMITS.email;
export const isPhone = (t: string) => { const n = t.replace(/\D/g, "").length; return n >= 7 && n <= 15 && /^[+(\d][\d\s().\-/]*$/.test(t.trim()); };
/** An address as people write it, "company.com", or one with https:// in front. */
export const isAddress = (t: string) => /^(https?:\/\/)?([\p{L}\d-]+\.)+\p{L}{2,}(:\d+)?([/?#]\S*)?$/iu.test(t.trim());

/** What has to be right before there is a brief. Everything else may stay open: an undecided client is a client. */
export function validate(e: Enquiry): Errors {
  const errors: Errors = {};
  if (e.name.trim().length < 2) errors.name = "Please enter your name.";
  if (e.email.trim() && !isEmail(e.email)) errors.email = "Please check this email address.";
  if (e.phone.trim() && !isPhone(e.phone)) errors.phone = "Please check this number. It should begin with the country code.";
  if (!e.email.trim() && !e.phone.trim()) errors.email = "Please leave an email address or a phone number.";
  if (e.website.trim() && !isAddress(e.website)) errors.website = "Please check this address, for example company.com.";
  if (!e.needs.length) errors.needs = "Please choose what it is about. “Not sure yet” is fine.";
  if (e.message.trim().length < 10) errors.message = "Please tell us a little more, one sentence is enough.";
  if (e.budget === OWN_RANGE) {
    const from = amount(e.budgetFrom), to = amount(e.budgetTo);
    if (from === null && e.budgetFrom.trim()) errors.budgetFrom = "Please enter a plain number.";
    if (to === null && e.budgetTo.trim()) errors.budgetTo = "Please enter a plain number.";
    if (from !== null && to !== null && from > to) errors.budgetTo = "This should be the higher number.";
    if (!e.budgetFrom.trim() && !e.budgetTo.trim()) errors.budgetFrom = "Please enter an amount, or choose another answer.";
  }
  return errors;
}

/** Takes out what can't be seen and would break a document: control characters, and signs that turn the direction of a text. */
export const clean = (t: string) => t.replace(/\r\n?/g, "\n").replace(/\t/g, " ").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").replace(/\n{3,}/g, "\n\n").trim();
