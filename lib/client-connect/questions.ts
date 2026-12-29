import type { Answer } from "./types.ts";

/**
 * What the detailed brief asks for each topic. Every question is optional. A question that several topics share has one id
 * and is asked once. `when` hides a question until another answer makes it useful.
 */
export type Question = {
  id: string;
  ask: string;
  /** how the brief calls the answer */
  name: string;
  kind: "line" | "lines" | "one" | "many";
  of?: string[];
  hint?: string;
  when?: (answers: Record<string, Answer>, wants: string[]) => boolean;
};

const OPEN = "Not decided yet", ADVISE = "Open to recommendations";

const systems: Question = { id: "systems", ask: "Which tools and systems do you use today?", name: "Systems today", kind: "line", hint: "Excel, a CRM, an accounting tool" };
const integrations: Question = { id: "integrations", ask: "What has to be connected?", name: "To be connected", kind: "line", hint: "WhatsApp, our CRM, a payment provider" };
const technical: Question = { id: "technical", ask: "Are there technical requirements?", name: "Technical requirements", kind: "line", hint: "Hosting, languages, security rules. Please leave out passwords and keys." };
const references: Question = { id: "references", ask: "Anything you like the look of?", name: "References", kind: "line", hint: "Links or names" };

/** by the id of the topic; every product uses "product" */
export const QUESTIONS: Record<string, Question[]> = {
  "visual-branding": [
    { id: "brand.now", ask: "What is there already?", name: "Brand today", kind: "one", of: ["Nothing yet", "A logo only", "A brand to refresh", "Guidelines to extend"] },
    { id: "brand.use", ask: "Where will people meet the brand?", name: "Used on", kind: "many", of: ["Website", "Social media", "Print and stationery", "Packaging", "Signs and spaces", "App or product"] },
    { id: "brand.content", ask: "Which content needs direction?", name: "Art direction for", kind: "many", of: ["Photography", "Illustration", "Motion"], when: (_, wants) => wants.includes("visual-branding/Art direction") },
    { id: "brand.audience", ask: "Who should it speak to?", name: "Audience", kind: "line" },
    { id: "brand.style", ask: "How should it feel?", name: "Character", kind: "line", hint: "Calm, precise, playful" },
    references,
  ],
  "web-design-development": [
    { id: "web.new", ask: "A new website, or a new version?", name: "New or redesign", kind: "one", of: ["New website", "Redesign", OPEN] },
    { id: "web.type", ask: "What kind of website?", name: "Kind of website", kind: "one", of: ["Company website", "Online shop", "Campaign page", "Portfolio", "Customer portal", OPEN] },
    { id: "web.shop", ask: "What does the shop need?", name: "Shop", kind: "many", of: ["Card payments", "Stock", "Delivery", "Subscriptions", "Moving an existing shop"], when: (a) => a["web.type"] === "Online shop" },
    { id: "web.pages", ask: "About how many pages?", name: "Pages", kind: "one", of: ["Up to 5", "6 to 15", "16 to 50", "More than 50", OPEN] },
    { id: "web.features", ask: "What should it be able to do?", name: "Features", kind: "many", of: ["Enquiry forms", "Bookings", "Several languages", "News or blog", "Search", "Customer login", "Motion and 3D"] },
    { id: "web.content", ask: "Are texts and pictures ready?", name: "Content", kind: "one", of: ["Ready", "Partly", "We need help", OPEN] },
    { id: "web.cms", ask: "Who will update it?", name: "Updates by", kind: "one", of: ["Our team", "We would like help", ADVISE] },
    references,
  ],
  "custom-software": [
    { id: "soft.concept", ask: "What is the product, in a sentence or two?", name: "Product concept", kind: "lines" },
    { id: "soft.users", ask: "Who will use it?", name: "Users", kind: "line" },
    { id: "soft.modules", ask: "Which parts does it need?", name: "Modules", kind: "line", hint: "Orders, stock, invoices" },
    { id: "soft.stage", ask: "How far is it?", name: "Development stage", kind: "one", of: ["An idea", "Designed", "A prototype", "In use already", OPEN] },
    { id: "soft.platforms", ask: "Where should it run?", name: "Platforms", kind: "many", of: ["Web", "iPhone and iPad", "Android", "Desktop", ADVISE] },
    { id: "soft.release", ask: "What should come first?", name: "First release", kind: "one", of: ["A first version (MVP)", "The complete product", ADVISE] },
    systems, integrations, technical,
  ],
  "ai-automation": [
    { id: "ai.flow", ask: "How is the work done by hand today?", name: "Workflow today", kind: "lines", hint: "Step by step, as you would explain it to somebody new" },
    { id: "ai.repeat", ask: "Which steps repeat the most?", name: "Repetitive tasks", kind: "line" },
    { id: "ai.volume", ask: "Roughly how much of it, if you know?", name: "Volume", kind: "line", hint: "About 60 enquiries a day" },
    systems, integrations, technical,
  ],
  "data-intelligence": [
    { id: "data.sources", ask: "Where is the data now?", name: "Data sources", kind: "many", of: ["Spreadsheets", "Accounting", "CRM", "ERP", "Database", "Online shop", "Website statistics"] },
    { id: "data.reports", ask: "How do you report today?", name: "Reporting today", kind: "line" },
    { id: "data.metrics", ask: "Which numbers matter most?", name: "Business metrics", kind: "line" },
    { id: "data.views", ask: "What do you need to see?", name: "Reporting needs", kind: "many", of: ["Dashboards", "Scheduled reports", "Alerts", "One-off analysis"] },
    { id: "data.quality", ask: "What is wrong with the data?", name: "Data quality", kind: "line", hint: "Duplicates, gaps, different numbers" },
    systems, integrations, technical,
  ],
  product: [
    { id: "product.ask", ask: "What would you like?", name: "Request", kind: "one", of: ["A demo", "To use it in our business", "An answer to a question"] },
    { id: "product.use", ask: "What would you use it for?", name: "Business use case", kind: "lines" },
    { id: "product.size", ask: "How many people work with you?", name: "Organisation size", kind: "one", of: ["1 to 10", "11 to 50", "51 to 200", "More than 200"] },
    systems,
  ],
  partnership: [
    { id: "partner.kind", ask: "What kind of collaboration?", name: "Kind of collaboration", kind: "many", of: ["White-label delivery", "Extra capacity", "Referrals", "A joint project"] },
    { id: "partner.needs", ask: "What would you need from us?", name: "Delivery requirements", kind: "lines" },
    { id: "partner.volume", ask: "How much work do you expect?", name: "Potential volume", kind: "line", hint: "Two or three projects a quarter" },
    { id: "partner.model", ask: "How would you like to work?", name: "Engagement model", kind: "one", of: ["Per project", "Monthly retainer", ADVISE] },
  ],
};

export const STAGES = ["Exploring solutions", "Requirements are clear", "Ready to start", "Already under way", OPEN];
export const TIMELINES = ["As soon as possible", "Within 4 weeks", "4 to 8 weeks", "2 to 4 months", "Longer than 4 months", OPEN, ADVISE];
export const REACH = ["Email", "WhatsApp", "Phone call", "Video call"];
