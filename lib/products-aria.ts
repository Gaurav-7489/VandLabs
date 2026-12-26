/**
 * How Sales Buddy answers when it has no internet: its own rules (agent.py, knowledge.py and
 * compliance.py there), so that a reader can be the customer on this page. No model and no server: what
 * is typed is matched against the same patterns, and prices and facts come from one sample brochure of a
 * made-up company. Checked against the product on thousands of random conversations.
 */
export type Lang = "english" | "hinglish" | "hindi";
export type Slot = { at: string; label: string };
export type Line = { who: "aria" | "you"; text: string };
export type Call = {
  lang: Lang;
  stage: "discovery" | "close" | "ended";
  score: number;
  needs: string[];
  worries: string[];
  slots: Slot[];
  meeting: (Slot & { topic: string }) | null;
  outcome: "meeting_booked" | "not_interested" | "callback" | "interested" | "follow_up" | null;
  ended: boolean;
  turns: number;
  tries: number;
  focus: string;
  lines: Line[];
};

const LEAD = { first: "Rajesh", company: "Mehta Motors", service: "Enquiry desk", info: "Car dealership in Pune, 2 showrooms, tracks leads in Excel" };
const SERVICES = [
  { name: "Enquiry desk", desc: "One place for stock, enquiries and follow-ups, with WhatsApp built in.", from: "Rs 60,000" },
  { name: "Booking page", desc: "Customers pick a free time on their own phone.", from: "Rs 25,000" },
  { name: "Billing helper", desc: "Sends bills and reminders without typing them twice.", from: "Rs 40,000" },
  { name: "Live reports", desc: "Sales, stock and pro\ufb01t on one page.", from: "Rs 35,000" },
];
/** the brochure, in the pieces the product cuts it into */
const PIECES = [
  "Northwind\nNorthwind builds simple software so small businesses can answer every customer.\nSERVICES\n- Enquiry desk: One place for stock, enquiries and follow-ups, with WhatsApp built in.\n- Booking page: Customers pick a free time on their own phone.\n- Billing helper: Sends bills and reminders without typing them twice.\n- Live reports: Sales, stock and pro\ufb01t on one page.\nWHO WE HELP\n- Car and bike dealerships\n- Clinics\n- Shops and distributors\n- Small businesses that still run on Excel, paper or WhatsApp",
  "PRICING\n- Enquiry desk starts from Rs 60,000.\n- Booking page starts from Rs 25,000.\n- Billing helper starts from Rs 40,000.\n- Live reports starts from Rs 35,000.\nOBJECTION ANSWERS\n- Too expensive: Start with one part and add the rest when it has paid for itself.\n- We already use Excel: We import your sheets, so nothing is lost.\n- Send details on WhatsApp: Happy to, and a 20 minute demo shows more than a brochure.\nFAQ\nQ: How long does a project take?\nA: Most projects go live in 3 to 6 weeks.\nQ: Do you give support after launch?\nA: Yes, every project includes 3 months of support.\nQ: Will it work on my phone?\nA: Yes, it works on phones, tablets and computers.\nRULES FOR THE SALES AGENT",
  "- Always say you are an AI assistant at the start of the call.\n- Never o\ufb00er discounts or promise delivery dates on the phone.\n- If the person is not interested, thank them and end the call.\n- The goal of every call is a 20 minute meeting with the team.",
];

const SAY: Record<Lang, Record<string, string>> = {
  "english": {
    "opening": "Hi {name}, this is {agent}, an AI assistant calling on behalf of {company}. This call may be recorded. Do you have two minutes?",
    "discovery": "Thank you! We help businesses like {biz} save time with simple software. How do you manage your customer enquiries and follow-ups today?",
    "pitch": "That's very common. {pitch} Would a short demo with our team be useful? I can do {s1} or {s2}.",
    "price": "{price} The exact cost depends on what you need, so our team gives a proper quote in the meeting. Would {s1} or {s2} work?",
    "details": "Sure, I'll send the details on WhatsApp. A quick call with our team will help even more. Would {s1} or {s2} work?",
    "already": "Good that you have something in place. We usually connect those tools and remove the manual work. Is a short demo worth it? {s1} or {s2}?",
    "busy": "No problem at all. I'll ask our team to call you at a better time. Thank you and have a great day!",
    "booked": "Done! I've booked {slot} with our team. You'll get a confirmation on WhatsApp. Thank you, {name}!",
    "optout": "Understood, sorry for the disturbance. We won't call you again. Have a good day!",
    "ask_slot": "Which works better for you, {s1} or {s2}?",
    "dontknow": "Good question. Our team will confirm that exactly in the meeting.",
    "goodbye": "Thank you for your time, {name}. I'll send our details on WhatsApp. Have a great day!",
    "human": "Of course, I'll ask a member of our sales team to call you right away. Thank you!",
    "more": "Could you tell me a bit more about how that works today?",
    "service": "Our {svc} can help: {desc}"
  },
  "hinglish": {
    "opening": "Namaste {name} ji, main {agent} hoon, {company} ki taraf se ek AI assistant. Yeh call record ho sakti hai. Kya aapke paas do minute hain?",
    "discovery": "Thank you! Hum {biz} jaise businesses ka time bachane ke liye simple software banate hain. Abhi aap customer enquiries aur follow-ups kaise manage karte hain?",
    "pitch": "Yeh bahut common hai. {pitch} Kya hamari team ke saath ek chhota demo useful rahega? {s1} ya {s2}?",
    "price": "{price} Exact cost aapki zaroorat pe depend karti hai, isliye team meeting mein sahi quote degi. {s1} ya {s2} chalega?",
    "details": "Bilkul, main WhatsApp pe details bhej dungi. Lekin team ke saath ek chhoti call zyada helpful rahegi. {s1} ya {s2}?",
    "already": "Achha hai ki aapke paas kuch system hai. Hum aksar un tools ko connect karke manual kaam hata dete hain. Ek chhota demo dekh lein? {s1} ya {s2}?",
    "busy": "Koi baat nahi. Main team ko bolungi ki aapko sahi time pe call karein. Dhanyavaad!",
    "booked": "Ho gaya! {slot} ko hamari team ke saath meeting book kar di hai. WhatsApp pe confirmation aa jayega. Thank you {name} ji!",
    "optout": "Samajh gayi, disturb karne ke liye sorry. Hum aapko dobara call nahi karenge. Dhanyavaad!",
    "ask_slot": "Aapke liye kaunsa better hai, {s1} ya {s2}?",
    "dontknow": "Achha sawaal hai. Yeh hamari team meeting mein exactly confirm kar degi.",
    "goodbye": "Aapke time ke liye thank you {name} ji. Main WhatsApp pe details bhej deti hoon. Have a great day!",
    "human": "Zaroor, main abhi hamari sales team se aapko call karwati hoon. Thank you!",
    "more": "Thoda aur bataiye, abhi yeh kaam kaise hota hai?",
    "service": "Hamara {svc} isme help karega: {desc}"
  },
  "hindi": {
    "opening": "नमस्ते {name} जी, मैं {agent} हूँ, {company} की ओर से एक AI असिस्टेंट। यह कॉल रिकॉर्ड हो सकती है। क्या आपके पास दो मिनट हैं?",
    "discovery": "धन्यवाद! हम {biz} जैसे बिज़नेस का समय बचाने के लिए आसान software बनाते हैं। अभी आप ग्राहकों की पूछताछ और follow-up कैसे संभालते हैं?",
    "pitch": "यह बहुत आम बात है। {pitch} क्या हमारी टीम के साथ एक छोटा demo उपयोगी रहेगा? {s1} या {s2}?",
    "price": "{price} सही कीमत आपकी ज़रूरत पर निर्भर है, इसलिए टीम मीटिंग में quote देगी। {s1} या {s2} ठीक रहेगा?",
    "details": "ज़रूर, मैं WhatsApp पर जानकारी भेज दूँगी। टीम के साथ एक छोटी कॉल और भी मददगार होगी। {s1} या {s2}?",
    "already": "अच्छा है कि आपके पास पहले से कुछ है। हम उन tools को जोड़कर manual काम कम करते हैं। एक छोटा demo देखें? {s1} या {s2}?",
    "busy": "कोई बात नहीं। मैं टीम से कहूँगी कि आपको सही समय पर कॉल करें। धन्यवाद!",
    "booked": "हो गया! {slot} को हमारी टीम के साथ मीटिंग बुक कर दी है। WhatsApp पर confirmation आ जाएगा। धन्यवाद {name} जी!",
    "optout": "समझ गई, परेशान करने के लिए माफ़ी। हम आपको दोबारा कॉल नहीं करेंगे। धन्यवाद!",
    "ask_slot": "आपके लिए कौन सा बेहतर है, {s1} या {s2}?",
    "dontknow": "अच्छा सवाल है। यह हमारी टीम मीटिंग में पक्का बता देगी।",
    "goodbye": "आपके समय के लिए धन्यवाद {name} जी। मैं WhatsApp पर जानकारी भेज देती हूँ।",
    "human": "ज़रूर, मैं अभी हमारी sales टीम से आपको कॉल करवाती हूँ। धन्यवाद!",
    "more": "थोड़ा और बताइए, अभी यह काम कैसे होता है?",
    "service": "हमारा {svc} इसमें मदद करेगा: {desc}"
  }
};

const NEEDS: [RegExp, string][] = [
  [/excel|spreadsheet|sheet/, "Manages data in Excel"],
  [/whatsapp/, "Handles enquiries on WhatsApp"],
  [/miss|forget|bhool|lost lead|chhoot/, "Leads and follow-ups get missed"],
  [/manual|paper|register|diary|haath se|notebook/, "Lots of manual paperwork"],
  [/website|online presence|google/, "Needs a better online presence"],
  [/inventory|stock|godown/, "Inventory is hard to track"],
  [/report|analytics|dashboard|numbers|data/, "Wants clearer reports"],
  [/bill|invoice|payment/, "Billing and invoices take time"],
  [/staff|time|busy team|employees/, "Team spends too much time on routine work"],
];
const WORRIES: [RegExp, "price" | "details" | "already", string][] = [
  [/price|cost|how much|kitna|kitne|charges|budget|expensive|mehenga|mehnga|afford|fees|kimat|कीमत/, "price", "Price"],
  [/send (me )?(the )?details|whatsapp pe bhej|email|brochure|send info|details bhej/, "details", "Wants details first"],
  [/already (have|use|using)|pehle se|we use|humare paas|existing (system|software)|पहले से/, "already", "Already has a solution"],
];
/** a whole word, also next to letters outside ASCII */
const word = (alts: string, more = "") => new RegExp(`(?:^|[^\\p{L}\\p{N}_${more}])(?:${alts})(?![\\p{L}\\p{N}_${more}])`, "u");
const whole = (alts: string) => word(alts, "\\u0900-\\u097F");
const BUSY = [word("busy"), /call (me )?later|baad mein|abhi nahi|not now|meeting mein|driving|call back|callback/];
const HUMAN = [word("human"), /real person|talk to (someone|a person)|insaan|manager se baat/];
const YES = whole("yes|yeah|yup|sure|ok|okay|haan|han|ha|ji|theek|thik|fine|chalega|done|go ahead|bolo|tell me|perfect|works|great|bilkul|हाँ|हां|ठीक|बोलिए|चलेगा");
const NO_SLOT = /neither|none|not (those|these)|dono nahi|koi aur|another (day|time)|different time/;
const ASKS = /\?|^(what|how|do|does|can|is|are|which|who|where|why|kya|kaise|kaun|kitna)(?![\p{L}\p{N}_])/u;
const ABOUT = /about|baare|kya hai|kaun|who|बारे/;
const FIRST = whole("first|pehla|pehli|pehle wala|1st|पहला|पहले");
const SECOND = whole("second|dusra|doosra|dusri|2nd|दूसरा|दूसरे");
const OPT_OUT = ["not interested", "no interest", "don't call", "dont call", "do not call", "stop calling", "remove my number", "unsubscribe", "never call", "no thanks", "no thank you", "interest nahi", "interested nahi", "call mat", "phone mat", "band karo", "mat karo call", "nahi chahiye", "रुचि नहीं", "कॉल मत"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const any = (r: RegExp[], t: string) => r.some((x) => x.test(t));

/** The next free times: working days from tomorrow, at eleven and at four. */
function nextSlots(count: number, now: Date): Slot[] {
  const out: Slot[] = [];
  for (let n = 1; n <= 30 && out.length < count; n++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    for (const [at, time] of [["11", "11:00 AM"], ["16", "4:00 PM"]])
      if (out.length < count) out.push({ at: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}T${at}`, label: `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}, ${time}` });
  }
  return out;
}

// ---------- looking it up in the brochure
const STOP = new Set("a an the and or of to in on for with is are be by we our you your it this that as at from can do does will what how which who about have has i me my us they them their kya hai ka ki ke ko se".split(" "));
const tokens = (text: string) => (text.match(/[a-zA-Z0-9\u0900-\u097F₹]+/g) ?? []).map((w) => w.toLowerCase()).filter((w) => !STOP.has(w) && w.length > 1);
const PIECE_TOKENS = PIECES.map(tokens);
const AVERAGE = PIECE_TOKENS.reduce((n, t) => n + t.length, 0) / PIECES.length;

function search(question: string, k: number) {
  const q = tokens(question), n = PIECES.length;
  return PIECES.map((text, i) => {
    const t = PIECE_TOKENS[i];
    let s = 0;
    for (const w of q) {
      const tf = t.filter((x) => x === w).length;
      if (!tf) continue;
      const df = PIECE_TOKENS.filter((x) => x.includes(w)).length;
      s += (Math.log(1 + (n - df + 0.5) / (df + 0.5)) * tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * t.length) / AVERAGE));
    }
    return { text, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k);
}

/** The sentence that fits best. An answer inherits the score of the question printed above it. */
function lookUp(question: string): string | null {
  const q = new Set(tokens(question));
  let best = "", most = 0;
  for (const hit of search(question, 2)) {
    let above = 0;
    for (const raw of hit.text.replace(/([.!?])\s+/g, "$1\n").split("\n")) {
      let s = raw.replace(/^[ \-•]+|[ \-•]+$/g, "");
      const shared = new Set(tokens(s).filter((w) => q.has(w))).size;
      if (s.endsWith("?") || /^(Q|Question)[:.]/i.test(s)) {
        above = shared;
        continue;
      }
      s = s.replace(/^(A|Answer)[:.]\s*/i, "");
      const score = shared + above;
      above = 0;
      if (s.length > 25 && s.length < 260 && score > most) {
        best = s;
        most = score;
      }
    }
  }
  if (best && !/[.!?]$/.test(best)) best += ".";
  return most >= 1 ? best : null;
}

// ---------- the call
const fill = (lang: Lang, key: string, v: Record<string, string> = {}) => SAY[lang][key].replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);

export function startCall(lang: Lang): Call {
  return {
    lang, stage: "discovery", score: 10, needs: [], worries: [], slots: [], meeting: null, outcome: null, ended: false, turns: 0, tries: 0, focus: "",
    lines: [{ who: "aria", text: fill(lang, "opening", { name: LEAD.first, agent: "Aria", company: "Northwind" }) }],
  };
}

function pickService(c: Call) {
  const said = c.lines.filter((l) => l.who === "you").map((l) => l.text);
  const all = [LEAD.service, LEAD.info, c.needs.join(" "), said.join(" ")].join(" ").toLowerCase();
  const latest = (said[said.length - 1] ?? "").toLowerCase();
  const words = (t: string) => [...new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? [])];
  const names = SERVICES.map((s) => words(s.name));
  const own = names.map((ws, i) => ws.filter((w) => !names.some((o, j) => j !== i && o.includes(w))));
  const named = own.map((ws) => ws.filter((w) => latest.includes(w.slice(0, 6))).length);
  const asked = named.indexOf(Math.max(...named));
  if (named[asked]) c.focus = SERVICES[asked].name;
  const score = SERVICES.map((s) => (s.name === c.focus ? 1000 : (s.name.toLowerCase().includes(LEAD.service.toLowerCase()) ? 5 : 0) + words(`${s.name} ${s.desc} `).filter((w) => all.includes(w)).length));
  return SERVICES[score.indexOf(Math.max(...score))];
}

function offer(c: Call, now: Date, fresh = false) {
  if (fresh || !c.slots.length) {
    const had = fresh ? c.slots.map((s) => s.at) : [];
    const pool = nextSlots(2 + had.length, now);
    const free = pool.filter((s) => !had.includes(s.at)).slice(0, 2);
    c.slots = free.length ? free : pool.slice(0, 2);
  }
  const [a, b = a] = c.slots;
  return { s1: a.label, s2: b.label };
}

function pickedSlot(c: Call, t: string): Slot | null {
  for (const [i, s] of c.slots.entries()) {
    const label = s.label.toLowerCase();
    const hour = label.split(",").pop()!.trim().split(":")[0];
    const hour24 = label.includes("pm") && hour !== "12" ? String(Number(hour) + 12) : hour;
    if (t.includes(label.split(" ")[0]) || word(`${hour}|${hour24}`).test(t)) return s;
    if ((i === 0 && FIRST.test(t)) || (i === 1 && SECOND.test(t))) return s;
  }
  if (!c.slots.length || DAYS.some((d) => t.includes(d.toLowerCase()))) return null;
  return YES.test(t) ? c.slots[0] : null;
}

function answer(c: Call, text: string, now: Date): { say: string; end?: boolean } {
  const t = text.toLowerCase();
  const s = (key: string, v?: Record<string, string>) => fill(c.lang, key, { name: LEAD.first, ...v });
  for (const [r, need] of NEEDS) if (r.test(t)) c.needs = add(c.needs, need);
  if (YES.test(t)) c.score += 6;
  if (any(HUMAN, t)) {
    c.outcome = "interested";
    c.score = Math.max(c.score, 60);
    return { say: s("human"), end: true };
  }
  if (any(BUSY, t) && c.stage === "discovery") {
    c.outcome = "callback";
    return { say: s("busy"), end: true };
  }
  if (c.stage === "close") {
    const slot = NO_SLOT.test(t) ? null : pickedSlot(c, t);
    if (slot) {
      c.meeting = { ...slot, topic: `Demo: ${pickService(c).name}` };
      c.score = Math.max(c.score, 85);
      c.outcome = "meeting_booked";
      c.stage = "ended";
      return { say: s("booked", { slot: slot.label }), end: true };
    }
    if (NO_SLOT.test(t)) {
      c.tries += 1;
      return { say: s("ask_slot", offer(c, now, true)) };
    }
  }
  for (const [r, key, label] of WORRIES) {
    if (!r.test(t)) continue;
    c.worries = add(c.worries, label);
    c.score = Math.max(10, c.score - 2);
    c.stage = "close";
    c.tries += 1;
    const times = offer(c, now);
    if (key !== "price") return { say: s(key, times) };
    const v = pickService(c);
    return { say: s("price", { price: c.lang === "english" ? `${v.name} starts from ${v.from}.` : `${v.name} ${v.from} se start hota hai.`, ...times }).trim() };
  }
  if (c.stage === "discovery" && c.turns === 1) {
    const ask = s("discovery", { biz: LEAD.company });
    const found = ABOUT.test(t) || !ASKS.test(t) ? null : lookUp(text);
    return { say: found ? `${found} ${ask}` : ask };
  }
  if (ASKS.test(t)) {
    const found = lookUp(text);
    const then = c.stage !== "discovery" ? s("ask_slot", offer(c, now)) : s("more");
    if (c.stage !== "discovery") c.stage = "close";
    return { say: `${found ?? s("dontknow")} ${then}` };
  }
  if (c.stage === "discovery") {
    if (!c.needs.length && c.turns < 3) {
      c.score += 4;
      return { say: s("more") };
    }
    const v = pickService(c);
    c.stage = "close";
    c.score = Math.min(75, c.score + 10 + 4 * c.needs.length);
    return { say: s("pitch", { pitch: s("service", { svc: v.name, desc: v.desc }), ...offer(c, now) }) };
  }
  c.tries += 1;
  if (c.tries >= 4) {
    c.outcome = "follow_up";
    return { say: s("goodbye"), end: true };
  }
  return { say: s("ask_slot", offer(c, now)) };
}

/** What Aria says back. The call that comes in is left as it was. */
export function reply(call: Call, said: string, now = new Date()): Call {
  const text = said.trim();
  if (call.ended || !text) return call;
  const c: Call = { ...call, lines: [...call.lines, { who: "you", text }], turns: call.turns + 1 };
  const speak = (t: string) => { c.lines = [...c.lines, { who: "aria", text: t }]; };
  let end = true;
  if (OPT_OUT.some((p) => text.toLowerCase().includes(p))) {
    c.outcome = "not_interested";
    speak(fill(c.lang, "optout"));
  } else {
    const r = answer(c, text, now);
    speak(r.say);
    end = !!r.end;
    if (!end && c.turns >= 16) {
      speak(fill(c.lang, "goodbye", { name: LEAD.first }));
      end = true;
    }
  }
  if (end) {
    c.ended = true;
    c.stage = "ended";
    c.outcome ??= c.score >= 45 ? "interested" : "follow_up";
  }
  return c;
}

/** The message she leaves for a person to check and send. */
export const draft = (c: Call) =>
  c.meeting
    ? `Hi ${LEAD.first}, thanks for speaking with Aria from Northwind today! Confirming your meeting on ${c.meeting.label}. Reply here if you need to change the time.`
    : `Hi ${LEAD.first}, thanks for your time today. As promised, here are the details about ${LEAD.service}. Happy to set up a short demo whenever it suits you.`;
