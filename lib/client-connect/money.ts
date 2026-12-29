import { BUDGET_OPTIONS } from "../contact-options.ts";

/** What the ranges of the letter mean, written so that nobody has to guess the currency. */
const BANDS: Record<string, string> = {
  "Under $5k": "Under USD 5,000",
  "$5k – $15k": "USD 5,000 – 15,000",
  "$15k – $40k": "USD 15,000 – 40,000",
  "$40k+": "USD 40,000 or more",
  "Prefer to discuss": "Prefer to discuss privately",
};
export const OWN_RANGE = "Our own range";
export const BUDGETS = [...BUDGET_OPTIONS, "Not decided yet", "Open to recommendations"] as const;
export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "AED", "AUD", "CAD", "CHF", "SGD"] as const;

/** "12 000", "12,000" and "12000.50" as a number; null if it isn't one. */
export function amount(text: string): number | null {
  const plain = text.replace(/[\s,’']/g, "");
  return /^\d{1,12}(\.\d{1,2})?$/.test(plain) ? Number(plain) : null;
}
/** Grouped the way the currency is written at home: INR 4,00,000 but USD 400,000. */
const grouped = (n: number, currency: string) => new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { maximumFractionDigits: 2 }).format(n);

export function budgetText(e: { budget: string; currency: string; budgetFrom: string; budgetTo: string }): string {
  if (e.budget !== OWN_RANGE) return BANDS[e.budget] ?? e.budget;
  const from = amount(e.budgetFrom), to = amount(e.budgetTo);
  if (from !== null && to !== null) return from === to ? `${e.currency} ${grouped(from, e.currency)}` : `${e.currency} ${grouped(from, e.currency)} – ${grouped(to, e.currency)}`;
  if (from !== null) return `From ${e.currency} ${grouped(from, e.currency)}`;
  if (to !== null) return `Up to ${e.currency} ${grouped(to, e.currency)}`;
  return "";
}
