/* Client Connect: an enquiry is written once (Enquiry), turned into one document (Brief), and every form in which it can be
   shared (picture, PDF, WhatsApp text, email) is made from that document. All of it happens in the visitor's browser. */

export type Division = "studio" | "intelligence";

/** Something an enquiry can be about. The list is made on the server from lib/content.ts (catalogue.ts). */
export type Topic = {
  id: string;
  title: string;
  short: string;
  kind: "service" | "product" | "other";
  division?: Division;
  /** what can be asked for within it: the capabilities of a service or product, by name */
  wants: string[];
};
export type Catalogue = { topics: Topic[]; works: { slug: string; title: string }[] };

export type Answer = string | string[];

export type Enquiry = {
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  /** ISO code, see countries.ts */
  country: string;
  website: string;
  /** ids of topics, in the order in which they were chosen */
  needs: string[];
  /** capabilities asked for, as "topic/capability" */
  wants: string[];
  message: string;
  outcome: string;
  /** answers to questions.ts, by the id of the question */
  answers: Record<string, Answer>;
  /** one of BUDGETS (money.ts) */
  budget: string;
  currency: string;
  budgetFrom: string;
  budgetTo: string;
  timeline: string;
  launch: string;
  reach: string;
  meetDate: string;
  meetTime: string;
  meetZone: string;
  /** where the visitor came from */
  division: Division | "";
  like: string;
  source: string;
};

export const EMPTY: Enquiry = {
  name: "", company: "", role: "", email: "", phone: "", country: "", website: "", needs: [], wants: [], message: "", outcome: "", answers: {},
  budget: "", currency: "USD", budgetFrom: "", budgetTo: "", timeline: "", launch: "", reach: "", meetDate: "", meetTime: "", meetZone: "",
  division: "", like: "", source: "",
};

export type TemplateId = "studio" | "intelligence" | "software" | "website" | "product" | "partnership" | "consultation" | "general";

export type Block =
  /** short answers, side by side */
  | { is: "facts"; items: [label: string, value: string][] }
  /** the two or three that matter most, larger */
  | { is: "cards"; items: [label: string, value: string][] }
  | { is: "text"; label?: string; value: string }
  | { is: "tags"; label?: string; items: string[] }
  | { is: "topics"; items: { id: string; title: string }[] }
  /** what the client has chosen, drawn as steps. Never something we made up. */
  | { is: "flow"; steps: { label: string; value: string }[]; note: string };

export type Section = { id: string; title: string; blocks: Block[] };

export type Brief = {
  template: TemplateId;
  title: string;
  reference: string;
  date: string;
  source: string;
  client: { name: string; initials: string; company: string; role: string; country: string; countryCode: string; contacts: [label: string, value: string][] };
  sections: Section[];
};
