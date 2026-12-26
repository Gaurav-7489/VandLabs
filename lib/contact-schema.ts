import { z } from "zod";

export const SERVICE_OPTIONS = [
  "Brand Identity and Design",
  "Website Design and Development",
  "Custom Software and Digital Products",
  "AI Engineering and Automation",
  "Data and Business Intelligence",
  "Automotive Intelligence",
  "VandLabs Intelligence",
  "Sales Buddy",
  "Not sure yet",
] as const;

/** ?service=<slug> on the contact page preselects the matching option. */
export const SERVICE_BY_SLUG: Record<string, (typeof SERVICE_OPTIONS)[number]> = {
  "visual-branding": "Brand Identity and Design",
  "web-design-development": "Website Design and Development",
  "custom-software": "Custom Software and Digital Products",
  "ai-automation": "AI Engineering and Automation",
  "data-intelligence": "Data and Business Intelligence",
  "automotive-intelligence": "Automotive Intelligence",
  "organizational-intelligence": "VandLabs Intelligence",
  "sales-buddy": "Sales Buddy",
};

export const BUDGET_OPTIONS = [
  "Under $5k",
  "$5k – $15k",
  "$15k – $40k",
  "$40k+",
  "Prefer to discuss",
] as const;

/** Minimum time (ms) between form render and submit. Faster submissions are almost always bots. */
export const MIN_FILL_TIME_MS = 2500;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120, "Name is too long."),
  email: z.string().trim().max(200, "Email is too long.").pipe(z.email("Please enter a valid email address.")),
  company: z.string().trim().max(160, "Company name is too long.").optional().default(""),
  service: z.enum(SERVICE_OPTIONS, { message: "Please choose a service." }),
  budget: z.enum(BUDGET_OPTIONS, { message: "Please choose a budget range." }),
  message: z
    .string()
    .trim()
    .min(20, "Tell us a little more (at least 20 characters).")
    .max(5000, "Message is too long (5000 characters max)."),
  // Honeypot: must stay empty. Real users never see this field.
  website: z.string().max(0).optional().default(""),
  // Render timestamp (ms since epoch), used for a minimum fill-time check.
  startedAt: z.coerce.number().int().positive(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type FieldErrors = Partial<Record<keyof ContactInput, string>>;

export function validateContact(data: unknown, now = Date.now()):
  | { ok: true; data: ContactInput }
  | { ok: false; spam: boolean; errors: FieldErrors } {
  const parsed = contactSchema.safeParse(data);
  if (!parsed.success) {
    const errors: FieldErrors = {};
    let spam = false;
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactInput;
      if (key === "website") spam = true;
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return { ok: false, spam, errors };
  }
  const elapsed = now - parsed.data.startedAt;
  if (elapsed < MIN_FILL_TIME_MS || elapsed > 1000 * 60 * 60 * 24) {
    return { ok: false, spam: true, errors: {} };
  }
  return { ok: true, data: parsed.data };
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
