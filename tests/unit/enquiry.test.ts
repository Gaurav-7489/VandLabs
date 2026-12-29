import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY, emailLink, LIMITS, messageOf, validate, whatsappLink, type Enquiry } from "../../lib/enquiry.ts";

const e: Enquiry = { ...EMPTY, name: "Alex Morgan", service: "AI Engineering and Automation", message: "Our operations depend on manual spreadsheets." };

test("an enquiry needs a name, a topic and a sentence", () => {
  assert.deepEqual(validate(e), {});
  assert.deepEqual(Object.keys(validate(EMPTY)), ["name", "service", "message"]);
});

test("the message is short, and mentions only what was given", () => {
  assert.equal(messageOf(e), "Hello VandLabs, I’m Alex Morgan. It’s about AI Engineering and Automation.\n\nOur operations depend on manual spreadsheets.");
  assert.equal(
    messageOf({ ...e, company: "Morgan Ltd", service: "Not sure yet", budget: "Under $5k" }, "SimplYes"),
    "Hello VandLabs, I’m Alex Morgan from Morgan Ltd. I’m not sure yet which service I need. I like your work for SimplYes.\n\nOur operations depend on manual spreadsheets.\n\nBudget: Under $5k",
  );
  assert.ok(!messageOf({ ...e, budget: "Prefer to discuss" }).includes("Budget"));
});

test("the links go to VandLabs and carry the whole message", () => {
  const text = messageOf({ ...e, message: "50% + mehr? #1 & Größe\nZweite Zeile" }), wa = new URL(whatsappLink(text)), mail = emailLink(e, text);
  assert.equal(wa.origin + wa.pathname, "https://wa.me/4915216627596");
  assert.equal(wa.searchParams.get("text"), text);
  assert.ok(mail.startsWith("mailto:hello@vandlabs.com?subject=Project%20enquiry%20from%20Alex%20Morgan&body="));
  assert.equal(decodeURIComponent(mail.split("&body=")[1]), text.replace(/\n/g, "\r\n"));
  assert.ok(emailLink(e, messageOf({ ...e, message: "Many words. ".repeat(100).slice(0, LIMITS.message) })).length < 1900);
});
