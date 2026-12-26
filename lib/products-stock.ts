/**
 * The ageing rules of VandLabs Automotive Intelligence, as the product applies them to a car in stock
 * (stock-model.ts there). Same limits, same order, same words.
 */
export const BAND_LIMITS = [30, 60, 90] as const;
export const LOOKBACK_DAYS = 30;
export const PRICE_REVIEW_AFTER_DAYS = 21;
export const bandLabels = ["0–30 days", "31–60 days", "61–90 days", "Over 90 days"] as const;

export type Car = {
  /** days in stock */
  age: number;
  /** enquiries in the last 30 days */
  enquiries: number;
  openEnquiries: number;
  /** days since the price was last changed, or null if it never was */
  sincePriceChange: number | null;
  reserved?: boolean;
  issues?: string[];
};
export type Prompt = { action: "Complete record" | "Follow up" | "Review price"; reason: string; evidence: string[] };

export const bandOf = (age: number) => (age <= BAND_LIMITS[0] ? 0 : age <= BAND_LIMITS[1] ? 1 : age <= BAND_LIMITS[2] ? 2 : 3);

export function reviewPrompts({ age, enquiries, openEnquiries, sincePriceChange, reserved = false, issues = [] }: Car): Prompt[] {
  const aged = bandOf(age) >= 1;
  const out: Prompt[] = [];
  if (issues.length) out.push({ action: "Complete record", reason: "Record is incomplete", evidence: issues });
  if (aged && openEnquiries > 0) out.push({ action: "Follow up", reason: "Open enquiries on aged stock", evidence: [`${openEnquiries} open ${openEnquiries === 1 ? "enquiry" : "enquiries"}`] });
  if (aged && !reserved && enquiries === 0 && (sincePriceChange === null || sincePriceChange >= PRICE_REVIEW_AFTER_DAYS))
    out.push({
      action: "Review price",
      reason: "No enquiries in the activity window",
      evidence: [`${age} days in stock`, `0 enquiries in ${LOOKBACK_DAYS} days`, sincePriceChange === null ? "No recorded price change" : `Last price change ${sincePriceChange} days ago`, "Compare with permitted market evidence before changing price"],
    });
  return out;
}
