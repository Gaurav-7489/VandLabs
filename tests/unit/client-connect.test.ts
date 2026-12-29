import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SERVICE_BY_SLUG } from "../../lib/contact-options.ts";
import { buildBrief, dayText, initials, questionsFor } from "../../lib/client-connect/brief.ts";
import { catalogue } from "../../lib/client-connect/catalogue.ts";
import { readContext } from "../../lib/client-connect/context.ts";
import { COUNTRIES } from "../../lib/client-connect/countries.ts";
import { briefText, emailLink, subjectOf, whatsappLink } from "../../lib/client-connect/message.ts";
import { budgetText, OWN_RANGE } from "../../lib/client-connect/money.ts";
import { QUESTIONS } from "../../lib/client-connect/questions.ts";
import { chooseTemplate, fileName, makeCode, TEMPLATES } from "../../lib/client-connect/templates.ts";
import { EMPTY, type Enquiry } from "../../lib/client-connect/types.ts";
import { clean, isAddress, isEmail, isPhone, validate } from "../../lib/client-connect/validation.ts";
import { services } from "../../lib/content.ts";

const quick: Enquiry = { ...EMPTY, name: "Alex Morgan", email: "alex@example.com", needs: ["ai-automation"], message: "Our operations depend on manual spreadsheets." };
const day = new Date("2026-12-29T12:00:00Z");
const make = (e: Partial<Enquiry>) => buildBrief({ ...quick, ...e }, catalogue, "7A92X", day);

test("the catalogue offers what the site offers, and nothing that is only planned", () => {
  assert.deepEqual(catalogue.topics.filter((t) => t.kind === "service").map((t) => t.title), services.map((s) => s.title));
  for (const t of catalogue.topics.filter((x) => x.kind !== "other")) assert.equal(t.title, SERVICE_BY_SLUG[t.id]);
  assert.ok(!catalogue.topics.some((t) => t.wants.includes("AI-assisted operations")));
  for (const t of catalogue.topics.filter((x) => x.kind === "service")) assert.ok(QUESTIONS[t.id]?.length, `no questions for ${t.id}`);
});

test("a quick enquiry needs a name, one way to answer, a topic and a sentence", () => {
  assert.deepEqual(validate(quick), {});
  assert.deepEqual(validate({ ...quick, email: "", phone: "+44 20 7946 0000" }), {});
  assert.deepEqual(Object.keys(validate(EMPTY)).sort(), ["email", "message", "name", "needs"]);
  assert.ok(validate({ ...quick, email: "nope" }).email);
  assert.ok(validate({ ...quick, phone: "12" }).phone);
  assert.ok(validate({ ...quick, website: "not an address" }).website);
});

test("an undecided budget never stops anybody, a wrong range does", () => {
  for (const budget of ["", "Not decided yet", "Prefer to discuss", "Open to recommendations"]) assert.deepEqual(validate({ ...quick, budget }), {});
  assert.ok(validate({ ...quick, budget: OWN_RANGE }).budgetFrom);
  assert.ok(validate({ ...quick, budget: OWN_RANGE, budgetFrom: "9000", budgetTo: "4000" }).budgetTo);
  assert.ok(validate({ ...quick, budget: OWN_RANGE, budgetFrom: "a lot" }).budgetFrom);
});

test("emails, numbers and addresses as people write them", () => {
  for (const ok of ["a@b.co", "first.last+tag@sub.example.com"]) assert.ok(isEmail(ok), ok);
  for (const no of ["a@b", "a b@c.de", "a@b..de", "@b.de"]) assert.ok(!isEmail(no), no);
  for (const ok of ["+91 79073 80419", "(020) 7946-0000"]) assert.ok(isPhone(ok), ok);
  for (const no of ["call me", "123", "+1234567890123456"]) assert.ok(!isPhone(no), no);
  for (const ok of ["company.com", "https://www.example.co.uk/a?b=c", "münchen.de"]) assert.ok(isAddress(ok), ok);
  for (const no of ["company", "javascript:alert(1)", "a b.com"]) assert.ok(!isAddress(no), no);
});

test("budgets keep their currency and their amounts", () => {
  const own = (currency: string, budgetFrom: string, budgetTo: string) => budgetText({ budget: OWN_RANGE, currency, budgetFrom, budgetTo });
  assert.equal(budgetText({ budget: "$5k – $15k", currency: "INR", budgetFrom: "", budgetTo: "" }), "USD 5,000 – 15,000");
  assert.equal(own("INR", "400000", "1200000"), "INR 4,00,000 – 12,00,000");
  assert.equal(own("EUR", "8 000", "12,000"), "EUR 8,000 – 12,000");
  assert.equal(own("GBP", "5000", ""), "From GBP 5,000");
  assert.equal(own("GBP", "", "5000"), "Up to GBP 5,000");
});

test("each kind of enquiry gets its document", () => {
  const of = (needs: string[], division: Enquiry["division"] = "") => chooseTemplate({ needs, division }, catalogue.topics);
  assert.equal(of(["visual-branding"]), "studio");
  assert.equal(of(["web-design-development"]), "website");
  assert.equal(of(["custom-software", "unsure"]), "software");
  assert.equal(of(["ai-automation", "data-intelligence"]), "intelligence");
  assert.equal(of(["visual-branding", "web-design-development"]), "studio");
  assert.equal(of(["custom-software", "ai-automation"]), "general");
  assert.equal(of(["sales-buddy"]), "product");
  assert.equal(of(["sales-buddy", "ai-automation"]), "general");
  assert.equal(of(["partnership", "custom-software"]), "partnership");
  assert.equal(of(["consultation"]), "consultation");
  assert.equal(of(["unsure"]), "general");
  assert.equal(of(["unsure"], "intelligence"), "intelligence");
});

test("references are readable, and files are named after them", () => {
  for (let i = 0; i < 200; i++) assert.match(makeCode(), /^[2-9A-HJKMNP-Z]{5}$/);
  assert.equal(make({}).reference, "VL-INT-7A92X");
  assert.equal(fileName("intelligence", "VL-INT-7A92X", "png"), "VandLabs-Project-Brief-VL-INT-7A92X.png");
  assert.equal(fileName("studio", "VL-STU-4B21K", "png"), "VandLabs-Creative-Brief-VL-STU-4B21K.png");
  assert.equal(fileName("product", "VL-PRD-8D32M", "png"), "VandLabs-Product-Enquiry-VL-PRD-8D32M.png");
  assert.equal(new Set(Object.values(TEMPLATES).map((t) => t.code)).size, 8);
});

test("only what was given is mentioned", () => {
  const b = make({}), text = briefText(b, "whatsapp");
  assert.deepEqual(b.sections.map((s) => s.id), ["topics", "message"]);
  assert.doesNotMatch(text, /undefined|null|NaN|Budget|Timeline|Company|Country/);
  assert.match(text, /^\*VANDLABS — AI ENGINEERING AND AUTOMATION\*/);
  assert.match(text, /Name: Alex Morgan\nEmail: alex@example.com/);
  assert.match(text, /Reference: VL-INT-7A92X/);
  assert.doesNotMatch(briefText(b, "plain"), /\*/);
});

test("every answer of a detailed brief is in its text", () => {
  const b = make({
    company: "Morgan Enterprises", role: "COO", country: "GB", phone: "+44 20 7946 0000", outcome: "One report for everybody.", wants: ["ai-automation/AI agents"],
    answers: { stage: "Ready to start", systems: "Excel, Outlook", integrations: "Our CRM", "ai.volume": "60 a day", "web.pages": "Up to 5" },
    budget: "$5k – $15k", timeline: "4 to 8 weeks", launch: "2027-02-01", reach: "WhatsApp", meetDate: "2027-01-11", meetTime: "10:30", meetZone: "Europe/London", like: "simplyes",
  });
  const text = briefText(b, "plain");
  for (const x of ["Morgan Enterprises", "COO", "United Kingdom", "One report", "- AI agents", "Ready to start", "Today: Excel, Outlook\nRequested: AI agents\nTo be connected: Our CRM", "Illustrative", "60 a day", "Client budget: USD 5,000 – 15,000", "1 February 2027", "10:30, Europe/London", "Requested, not confirmed", "SimplYes (VandLabs case study)", "Not a quotation"]) assert.ok(text.includes(x), x);
  assert.ok(!text.includes("Up to 5"), "an answer to a topic that is no longer chosen");
});

test("questions follow the topics and the answers, and none is asked twice", () => {
  const ids = (needs: string[], answers = {}) => questionsFor({ needs, answers, wants: [] }, catalogue.topics).flatMap((g) => g.questions.map((q) => q.id));
  const all = ids(["custom-software", "ai-automation", "data-intelligence"]);
  assert.equal(new Set(all).size, all.length);
  assert.ok(!ids(["web-design-development"]).includes("web.shop"));
  assert.ok(ids(["web-design-development"], { "web.type": "Online shop" }).includes("web.shop"));
  assert.ok(ids(["sales-buddy"]).includes("product.ask"));
  assert.deepEqual(ids(["unsure"]), []);
});

test("links carry the message, and shorten it when it is too long", () => {
  const b = make({ message: "Preise & Größen: 50% + mehr? #1\nZweite Zeile" });
  const wa = whatsappLink(b, "917900000000");
  assert.ok(wa.whole && wa.href.startsWith("https://wa.me/917900000000?text="));
  assert.equal(new URL(wa.href).searchParams.get("text"), briefText(b, "whatsapp"));
  assert.ok(whatsappLink(b, "").href.startsWith("https://wa.me/?text="));
  const mail = new URL(emailLink(b).href);
  assert.equal(mail.pathname, "hello@vandlabs.com");
  assert.equal(new URLSearchParams(mail.search.replace(/\+/g, "%2B")).get("subject"), subjectOf(b));
  for (const message of ["Many words. ".repeat(400), "बहुत सारे शब्द ".repeat(300)]) {
    const long = make({ message, outcome: message.slice(0, 2000), answers: { "ai.flow": message.slice(0, 1500) } });
    for (const [link, most] of [[whatsappLink(long), 6000], [emailLink(long), 1900]] as const) {
      assert.ok(!link.whole && link.href.length <= most, `${link.href.length}`);
      assert.ok(decodeURIComponent(link.href).includes("Shortened to fit"));
      assert.ok(decodeURIComponent(link.href).includes("VL-INT-7A92X"));
    }
  }
});

test("a link from a page says what it was about, and nothing else gets in", () => {
  const read = (q: string) => readContext(new URLSearchParams(q), catalogue);
  assert.deepEqual(read("service=data-intelligence"), { needs: ["data-intelligence"], source: "Service page, Data and Business Intelligence" });
  assert.deepEqual(read("service=sales-buddy"), { needs: ["sales-buddy"], source: "Product page, Sales Buddy" });
  assert.deepEqual(read("like=simplyes"), { like: "simplyes", source: "Case study, SimplYes" });
  assert.deepEqual(read("division=studio"), { division: "studio", source: "VandLabs Studio" });
  assert.deepEqual(read("service=<script>&like=x&division=y&from=z"), {});
});

test("names, days and hidden characters", () => {
  assert.equal(initials("Ada Lovelace"), "AL");
  assert.equal(initials("Prince"), "P");
  assert.equal(initials("Henry Ford II"), "HF");
  assert.equal(initials("José (Pepe) Álvarez"), "JÁ");
  assert.equal(dayText("2027-02-01"), "1 February 2027");
  assert.equal(dayText("soon"), "");
  assert.equal(clean("a\u202Eb\u0000c\r\nd\n\n\n\ne "), "abc\nd\n\ne");
});

test("every country has its flag", () => {
  for (const code of Object.keys(COUNTRIES)) assert.ok(existsSync(`public/flags/${code}.svg`), code);
});

test("the new workflow calls no server and needs no secret", () => {
  for (const f of ["brief", "catalogue", "context", "image", "message", "money", "motifs", "pdf", "questions", "share", "templates", "validation"].map((n) => `lib/client-connect/${n}.ts`).concat("components/contact/Letter.tsx", "components/client-connect/Pages.tsx", "components/client-connect/Review.tsx")) {
    const code = readFileSync(f, "utf8");
    assert.doesNotMatch(code, /\/api\/|RESEND|sendBeacon|XMLHttpRequest|gtag|console\./, f);
    if (!f.endsWith("pdf.ts")) assert.doesNotMatch(code, /\bfetch\(/, f); // the PDF fetches its two fonts from this site
  }
});
