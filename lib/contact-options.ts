/* What the contact form offers to choose from. Kept apart from contact-schema.ts, whose validation only the server needs. */

export const SERVICE_OPTIONS = [
  "Brand Identity and Design",
  "Website Design and Development",
  "Custom Software and Digital Products",
  "AI Engineering and Automation",
  "Data and Business Intelligence",
  "Search and Discovery",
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
  "search-discovery": "Search and Discovery",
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

export type FieldErrors = Partial<Record<"name" | "email" | "company" | "service" | "budget" | "message" | "website" | "startedAt", string>>;
