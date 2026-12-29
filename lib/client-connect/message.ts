import { channels } from "../channels.ts";
import { DISCLAIMER } from "./brief.ts";
import type { Block, Brief } from "./types.ts";

type Style = "whatsapp" | "plain";
/* a • or ━ takes nine signs in a link, and a mailto link has to stay short */
const RULE = { whatsapp: "━━━━━━━━━━━━━━━━", plain: "----------------" }, DOT = { whatsapp: "•", plain: "-" };

function blockText(b: Block, style: Style): string {
  const list = (items: string[]) => items.map((i) => `${DOT[style]} ${i}`).join("\n");
  switch (b.is) {
    case "facts":
    case "cards": return b.items.map(([k, v]) => `${k}: ${v}`).join("\n");
    case "text": return b.label ? `${b.label}:\n${b.value}` : b.value;
    case "tags": return (b.label ? `${b.label}:\n` : "") + list(b.items);
    case "topics": return list(b.items.map((t) => t.title));
    case "flow": return `${b.steps.map((s) => `${s.label}: ${s.value}`).join("\n")}\n(${b.note})`;
  }
}

/** The whole brief in words. WhatsApp shows *this* bold and _this_ in italics; elsewhere headings are plain capitals. */
export function briefText(b: Brief, style: Style): string {
  const head = (t: string) => (style === "whatsapp" ? `*${t.toUpperCase()}*` : t.toUpperCase()), c = b.client;
  const facts: [string, string][] = [["Name", c.name], ["Company", c.company], ["Role", c.role], ["Country", c.country], ...c.contacts];
  const parts = [
    head(`VandLabs — ${b.title}`),
    RULE[style],
    `${head("Client information")}\n\n${facts.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}`,
    ...b.sections.map((s) => `${head(s.title)}\n\n${s.blocks.map((x) => blockText(x, style)).join("\n\n")}`),
    RULE[style],
    `Reference: ${b.reference}\nSource: ${b.source}`,
    style === "whatsapp" ? "_I would like to discuss this project with the VandLabs team._" : `I would like to discuss this project with the VandLabs team.\n\n${DISCLAIMER}`,
  ];
  return parts.join("\n\n");
}

export const subjectOf = (b: Brief) => `${b.title}: ${b.client.company || b.client.name} (${b.reference})`;

/** An address can only be so long before an app cuts it off or refuses it (Windows passes about 2,000 signs to a mail program). */
const ROOM = { whatsapp: 6000, email: 1900 };

/**
 * A link that holds the message. If the brief is too long for one, its longest texts are shortened until it fits, and the
 * message says so; `whole` tells the page to say so too. The full text can always be copied.
 */
function fitted(b: Brief, style: Style, room: number, url: (text: string) => string): { href: string; whole: boolean } {
  const full = url(briefText(b, style));
  if (full.length <= room) return { href: full, whole: true };
  const note = "(Shortened to fit. The full brief is in the attached document, or I can send it.)";
  const cut = (t: string, most: number) => { const signs = Array.from(t); return signs.length > most ? `${signs.slice(0, most).join("").replace(/\s+\S*$/, "")} …` : t; };
  const at = (most: number, blocks = true): Brief => ({
    ...b,
    sections: b.sections.filter((s) => blocks || ["topics", "message", "commercial"].includes(s.id)).map((s) => ({ ...s, blocks: s.blocks.map((x) => (x.is === "text" ? { ...x, value: cut(x.value, most) } : x.is === "facts" ? { ...x, items: x.items.map(([k, v]) => [k, cut(v, most)] as [string, string]) } : x)) })),
  });
  for (const [most, all] of [[600, true], [300, true], [150, true], [300, false], [150, false], [60, false], [20, false]] as const) {
    const href = url(`${briefText(at(most, all), style)}\n\n${note}`);
    if (href.length <= room) return { href, whole: false };
  }
  return { href: url(`${b.title}\n${cut(b.client.name, 60)}\n${b.client.contacts.map(([, v]) => v).join("\n")}\n${b.reference}\n\n${note}`), whole: false };
}

/** Opens the VandLabs chat; without a confirmed number (lib/channels.ts) WhatsApp asks for the chat. */
export const whatsappLink = (b: Brief, number: string = channels.whatsapp) => fitted(b, "whatsapp", ROOM.whatsapp, (t) => `https://wa.me/${number}?text=${encodeURIComponent(t)}`);
/** Mail programs want line ends as CR LF. */
export const emailLink = (b: Brief) => fitted(b, "plain", ROOM.email, (t) => `mailto:${channels.email}?subject=${encodeURIComponent(subjectOf(b))}&body=${encodeURIComponent(t.replace(/\n/g, "\r\n"))}`);
