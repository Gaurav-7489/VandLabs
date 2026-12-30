/**
 * Single source of truth for site content.
 *
 * Content policy (see docs/CONTENT-AUDIT.md):
 * - Copy, case studies and testimonials come from the live VandLabs site (Framer project
 *   "VandLabs Studio", published at www.vandlabs.com) or from the project brief.
 * - No results, statistics or testimonials are invented. Where a fact is not verified,
 *   the field is left empty and the UI omits it.
 */

import { channels } from "./channels.ts";

export const site = {
  name: "VandLabs",
  legalName: "VandLabs Studio",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.vandlabs.com").replace(/\/$/, ""),
  email: channels.email,
  location: "Newark, Delaware, United States",
  tagline: "Innovate. Create. Solve.",
  headline: "Building systems that think.",
  description:
    "VandLabs is an independent digital engineering studio. We design brands, build websites and software, and automate business operations with AI and data.",
  // Only verified profiles go here. The previous site linked to generic platform
  // homepages (instagram.com, linkedin.com, x.com), which are not real profiles,
  // so they are intentionally omitted until the real handles are confirmed.
  socials: [] as { label: string; href: string }[],
} as const;

/** Primary navigation. "Expertise" opens the menu built from expertiseMenu below. */
export const nav = [
  { label: "Expertise", href: "/services" },
  { label: "Work", href: "/works" },
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export type Division = "studio" | "intelligence";

export type Capability = { id: string; title: string; body: string };
export type Faq = { q: string; a: string };

export type Service = {
  slug: string;
  index: string;
  title: string;
  /** shorter label for tight UI (tabs, footer) */
  short: string;
  division: Division;
  /** one-line proposition */
  proposition: string;
  intro: string;
  /** The operational problem this capability addresses */
  problem: string;
  problems: string[];
  audience: string[];
  approach: string[];
  deliverables: string[];
  /** Named capabilities; each has an anchor (/services/[slug]#id) used by the navigation */
  capabilities: Capability[];
  technologies: string[];
  faqs: Faq[];
  related: string[];
  /** studio render in public/images/disciplines */
  image: { src: string; alt: string };
  /** Short label for the 3D environment and what it represents */
  environment: { label: string; meaning: string };
};

const FAQ_START: Faq = {
  q: "How does a project start?",
  a: "With a conversation about the problem you are trying to solve, not a list of features. We then propose a scope, an approach and a cost in writing, so you can decide before any work begins.",
};
const FAQ_SIZE: Faq = {
  q: "Do you work with smaller businesses?",
  a: "Yes. Our clients range from growing local businesses to international teams. We size the work to the problem, and we will tell you if something is not worth building yet.",
};

export const services: Service[] = [
  {
    slug: "visual-branding",
    index: "01",
    title: "Brand Identity and Design",
    short: "Brand identity",
    division: "studio",
    proposition: "Identities that make a business easy to understand and easy to trust.",
    intro:
      "A brand is how people understand you before they ever speak to you. We build identities as systems: strategy, mark, typography, color and voice that hold together on every screen, document and sign.",
    problem:
      "Businesses grow faster when people understand them instantly. Inconsistent identities create friction, erode trust and make every new channel harder to launch.",
    problems: [
      "The business has outgrown a logo made in a hurry",
      "Every channel looks slightly different, so nothing feels established",
      "New hires and agencies have no rules to work from",
    ],
    audience: ["Founders preparing to launch or raise", "Established businesses repositioning", "Teams adding a new product or division"],
    approach: [
      "Discovery anchored in business goals and market position",
      "Identity architecture: mark, typography, color and grid as one system",
      "Voice, tone and art direction aligned with how customers decide",
      "Guidelines built to scale across digital, print and environment",
    ],
    deliverables: ["Brand strategy and positioning", "Logo and mark system", "Typography and color systems", "Art direction", "Brand guidelines"],
    capabilities: [
      { id: "brand-strategy", title: "Brand strategy", body: "Positioning, audience and message hierarchy, written down before anything is drawn." },
      { id: "identity-systems", title: "Visual identity", body: "Mark, typography, color and layout rules that work together from a business card to a website." },
      { id: "art-direction", title: "Art direction", body: "Photography, illustration and motion guidance so every piece of content looks like it belongs." },
      { id: "guidelines", title: "Brand guidelines", body: "A practical reference your team and partners can apply without asking us every time." },
    ],
    technologies: ["Identity systems", "Type and color specification", "Design tokens for digital products"],
    faqs: [
      FAQ_START,
      { q: "Can you refresh an existing brand instead of starting over?", a: "Often that is the better choice. We look at what already carries recognition and keep it, then fix what is inconsistent or missing." },
      FAQ_SIZE,
    ],
    related: ["web-design-development", "custom-software"],
    image: { src: "/images/disciplines/branding-a.webp", alt: "Brand identity stationery: letterhead, business cards and an embossed mark" },
    environment: { label: "Construction geometry", meaning: "Concentric rings and grid lines resolve into a mark: identity as engineered structure, not decoration." },
  },
  {
    slug: "web-design-development",
    index: "02",
    title: "Website Design and Development",
    short: "Websites",
    division: "studio",
    proposition: "Websites that explain the business clearly, load fast and are easy to update.",
    intro:
      "Your website is the place most customers meet you first. We design and build sites that communicate credibility, guide people to a decision and stay easy to maintain as the business changes.",
    problem:
      "Outdated websites fail to communicate credibility, bury important information and become expensive to change. Growth stalls behind a static presence.",
    problems: ["Visitors cannot tell what the business does within a few seconds", "Every content change needs a developer", "The site is slow, hard to use on a phone or invisible in search"],
    audience: ["Businesses replacing an outdated or template site", "Companies entering new markets", "Teams that need to publish without developers"],
    approach: [
      "Information architecture and user journeys defined before visuals",
      "Interface design systems with motion and interaction built in",
      "Engineering for performance, accessibility and search visibility",
      "A content management system so your team can publish on its own",
    ],
    deliverables: ["UX strategy and information architecture", "Interface and interaction design", "Front-end and WebGL engineering", "CMS architecture", "Performance and SEO foundations"],
    capabilities: [
      { id: "ux-design", title: "UI/UX design", body: "Site structure, user journeys and interface design tested against what visitors actually need to do." },
      { id: "development", title: "Website development", body: "Fast, accessible, search-friendly front ends built with modern frameworks." },
      { id: "cms", title: "Content management", body: "A CMS shaped around your content, so publishing a project or a page takes minutes." },
      { id: "interactive", title: "Interactive and 3D experiences", body: "WebGL and motion where they explain something better than a static page can." },
    ],
    technologies: ["Next.js and React", "TypeScript", "Three.js and WebGL", "Headless CMS", "Core Web Vitals and technical SEO"],
    faqs: [
      FAQ_START,
      { q: "Will we be able to update the site ourselves?", a: "Yes. We set up a content management system around the content you change most, and hand it over with a short walkthrough." },
      { q: "Do you redesign existing sites?", a: "Yes, and we keep what already works: your URLs, your search visibility and the content people rely on." },
    ],
    related: ["visual-branding", "custom-software"],
    image: { src: "/images/disciplines/web-a.webp", alt: "Layered website screens floating in a dark studio" },
    environment: { label: "Layered interface planes", meaning: "Stacked translucent layers separate into structure, content and interaction: the architecture beneath the surface." },
  },
  {
    slug: "custom-software",
    index: "03",
    title: "Custom Software and Digital Products",
    short: "Custom software",
    division: "studio",
    proposition: "Software built around how your business actually works.",
    intro:
      "When spreadsheets and off-the-shelf tools stop fitting, we design and build the software in between: customer portals, internal tools, mobile apps and digital products, designed as carefully as a website and engineered to last.",
    problem:
      "Teams lose hours moving information between tools that were never designed to work together, and products stall when design and engineering are handled by different people.",
    problems: ["Work runs on spreadsheets, email and copy-paste", "Off-the-shelf software forces the business to work around it", "A product idea needs both design and engineering to become real"],
    audience: ["Operations-heavy businesses", "Founders building a first product", "Teams replacing a patchwork of tools"],
    approach: [
      "Map the workflow and the people in it before designing screens",
      "Design the product and its data model together",
      "Build in small, usable releases you can test with real users",
      "Support, measure and extend after launch",
    ],
    deliverables: ["Product discovery", "UX and interface design", "Web and mobile applications", "APIs and integrations", "Ongoing development"],
    capabilities: [
      { id: "digital-products", title: "Digital products", body: "From first idea to a product people pay for: discovery, design, build and iteration." },
      { id: "internal-tools", title: "Custom software", body: "Dashboards, records and workflow tools built for the way your team operates." },
      { id: "mobile-apps", title: "Mobile applications", body: "Apps for customers or field teams, designed for small screens first." },
      { id: "integrations", title: "Integrations", body: "Connecting your new software to the tools you already use, so data moves on its own." },
    ],
    technologies: ["TypeScript and React", "Node.js APIs", "Relational databases", "Cloud hosting", "Third-party API integrations"],
    faqs: [
      FAQ_START,
      { q: "Should we build custom software or buy a tool?", a: "If a tool already fits your workflow, buy it. We build when the workflow is your advantage, or when connecting several tools costs more than building one." },
      FAQ_SIZE,
    ],
    related: ["ai-automation", "web-design-development"],
    image: { src: "/images/disciplines/engineering.webp", alt: "A circuit board with modular chips and a central processor lit in orange" },
    environment: { label: "Modular system", meaning: "Modules click into a grid and connect: separate parts becoming one working system." },
  },
  {
    slug: "ai-automation",
    index: "04",
    title: "AI Engineering and Automation",
    short: "AI and automation",
    division: "intelligence",
    proposition: "AI and automation that take repetitive work off your team, with people kept in charge.",
    intro:
      "Most businesses have hours of work hidden in repetitive steps: reading enquiries, copying details, chasing follow-ups. We find where AI and automation help, then build systems that work reliably inside your real processes.",
    problem:
      "Manual, repetitive processes consume skilled time, introduce errors and slow decisions. Most AI initiatives fail because they start with tools instead of operations.",
    problems: ["Enquiries wait hours or days for a first response", "Staff re-type the same information into several systems", "AI experiments never reach day-to-day use"],
    audience: ["Teams handling high volumes of enquiries or documents", "Businesses with repetitive back-office work", "Companies that tried AI tools without lasting results"],
    approach: [
      "Operational audit to find the highest-value opportunities",
      "Workflow design with people in the loop where judgement matters",
      "AI agents, assistants and integrations engineered for reliability",
      "Monitoring and improvement after launch",
    ],
    deliverables: ["Automation opportunity assessment", "AI assistants and agents", "Workflow automation", "System integrations", "Ongoing optimization"],
    capabilities: [
      { id: "ai-engineering", title: "AI engineering", body: "Language models applied to specific tasks such as classifying, extracting and drafting, with checks on every output." },
      { id: "ai-agents", title: "AI agents", body: "Assistants that complete multi-step tasks across your tools and hand over to a person when a decision needs judgement." },
      { id: "business-automation", title: "Business automation", body: "The repetitive steps between your systems, handled automatically: routing, updating records, reminders and reports." },
      { id: "integrations", title: "System integrations", body: "Your CRM, inbox, spreadsheets and databases connected so information is entered once." },
    ],
    technologies: ["Large language model APIs", "Python and TypeScript", "Workflow orchestration", "CRM and messaging integrations", "Evaluation and monitoring"],
    faqs: [
      FAQ_START,
      { q: "Will AI replace our staff?", a: "That is not how we design. We automate the repetitive steps and leave decisions, relationships and exceptions with your team." },
      { q: "What about our data?", a: "We design around the data you are comfortable sharing, keep access to the minimum each step needs, and agree on where data is stored before building." },
    ],
    related: ["data-intelligence", "custom-software"],
    image: { src: "/images/disciplines/ai-a.webp", alt: "A glass orb holding a glowing neural network" },
    environment: { label: "Neural signal network", meaning: "Nodes pass signals along weighted paths: decisions moving through a system without manual hand-offs." },
  },
  {
    slug: "data-intelligence",
    index: "05",
    title: "Data and Business Intelligence",
    short: "Data and BI",
    division: "intelligence",
    proposition: "One clear, current view of how your business is performing.",
    intro:
      "Decisions are only as good as the information behind them. We connect your data sources, structure them, and build the dashboards and reports that answer the questions you actually ask.",
    problem:
      "Data trapped across disconnected tools leads to slow reporting, conflicting numbers and decisions made on instinct rather than evidence.",
    problems: ["Reports are assembled by hand at the end of every month", "Different teams quote different numbers", "Nobody can see what is happening this week"],
    audience: ["Management teams who need regular reporting", "Businesses with data spread across several tools", "Operations teams tracking performance"],
    approach: [
      "Map data sources, flows and the decisions they should inform",
      "Build a connected, documented data foundation",
      "Design dashboards around real questions",
      "Set up governance so the numbers stay trustworthy",
    ],
    deliverables: ["Data infrastructure design", "Business intelligence dashboards", "Connected enterprise systems", "Reporting automation", "Data governance"],
    capabilities: [
      { id: "data-engineering", title: "Data engineering", body: "Pipelines that collect, clean and combine data from your tools into one reliable source." },
      { id: "analytics", title: "Data and analytics", body: "Analysis that explains what changed and why, in language a manager can act on." },
      { id: "business-intelligence", title: "Business intelligence", body: "Dashboards built around the decisions they support, updated automatically." },
      { id: "reporting", title: "Reporting automation", body: "The monthly report that used to take two days, produced on schedule without anyone assembling it." },
    ],
    technologies: ["SQL and data warehouses", "ETL and pipeline tooling", "Dashboarding platforms", "Python for analysis", "Access control and governance"],
    faqs: [
      FAQ_START,
      { q: "Our data is messy. Is that a problem?", a: "It is the normal starting point. Part of the work is deciding which sources to trust and cleaning them so the dashboards are worth reading." },
      FAQ_SIZE,
    ],
    related: ["ai-automation", "custom-software"],
    image: { src: "/images/disciplines/data-a.webp", alt: "A field of data columns with the highest values lit" },
    environment: { label: "Data terrain", meaning: "A field of columns rises and settles as values change: raw records becoming a readable landscape." },
  },
];

/**
 * The sixth service. It has a page of its own (app/services/search-discovery) and stands apart from `services`,
 * because each of those is also drawn as a scene, and this one is not.
 */
export const discovery: Service = {
  slug: "search-discovery",
  index: "06",
  title: "Search and Discovery",
  short: "Search and discovery",
  division: "studio",
  proposition: "Be found wherever people ask: in search, in AI answers and on social media.",
  intro:
    "People no longer look in one place. They search, ask an assistant, scroll a feed or open a map. We make your business easy to find and to understand in each of them, and turn the visit into an enquiry.",
  problem:
    "A good business stays invisible when machines cannot read its website, when its facts differ from place to place, or when nothing it publishes answers what people ask.",
  problems: ["We only appear when somebody types our exact name", "AI assistants recommend our competitors, not us", "People visit the website and leave without asking"],
  audience: ["Local businesses that depend on being found", "Online shops with products worth searching for", "Companies launching a new site or entering a new market"],
  approach: [
    "Measure where you are found today, and for which questions",
    "Fix what keeps search engines and assistants from reading the site",
    "Publish clear answers to the questions customers ask",
    "Measure enquiries, not only visits, and improve from there",
  ],
  deliverables: ["Visibility audit", "Technical search foundations", "Content and answer plan", "Structured data", "Conversion review and reporting"],
  capabilities: [
    { id: "search-visibility", title: "Search visibility", body: "The base for everything else: a fast, readable site with one clear page for each thing you offer." },
    { id: "ai-visibility", title: "AI visibility", body: "Clear, consistent facts that an assistant can find, understand and name you for." },
    { id: "answer-visibility", title: "Answer visibility", body: "Short, direct answers to real questions, marked up so that machines recognise them as answers." },
    { id: "social-visibility", title: "Social visibility", body: "Profiles, titles and captions written in the words people search for inside each platform." },
    { id: "conversion-intelligence", title: "Conversion intelligence", body: "What happens after the click: we find where visitors hesitate and make the next step obvious." },
  ],
  technologies: ["Google Search Console", "Bing Webmaster Tools", "schema.org structured data", "Core Web Vitals", "Google Business Profile", "consent-based analytics"],
  faqs: [
    { q: "What is the difference between SEO, GEO and AEO?", a: "SEO helps a page rank in search engines such as Google and Bing. GEO helps a business get named and cited in answers written by AI assistants such as ChatGPT, Gemini and Claude. AEO helps a page become the direct answer to a question, for example in Google’s AI Overviews or a voice assistant. They share one base: a readable site with clear, consistent facts." },
    { q: "Can you guarantee a first place, or a mention in ChatGPT?", a: "No, and nobody honestly can. Search engines and AI companies decide what they show. We work on what can be influenced: how readable, clear and trustworthy your information is, and we measure what changes." },
    { q: "Do we need all of it?", a: "Rarely. A local business may need maps and search first, an online shop its product pages. We start with where your customers look and leave out the rest." },
    { q: "How long does it take?", a: "Technical fixes can be made in days. Search engines then need time to visit the site again, and trust grows over months, so we agree on what to measure before we begin." },
  ],
  related: ["web-design-development", "ai-automation"],
  image: { src: "/images/disciplines/web-a.webp", alt: "Layered website screens floating in a dark studio" },
  environment: { label: "Points finding their focus", meaning: "Scattered points gather into one clear place: a business that can be found." },
};

/** What each kind of optimisation is, by the part of the service (the id of its capability) it belongs to. */
export const discoveryTerms: Record<string, { short: string; name: string; what: string }[]> = {
  "search-visibility": [
    { short: "SEO", name: "Search engine optimisation", what: "Ranking in Google and Bing." },
    { short: "MEO", name: "Map engine optimisation", what: "Being found on Google Maps and in local searches." },
    { short: "E-commerce SEO", name: "Product search", what: "Products that show up in search and on marketplaces." },
    { short: "PR SEO", name: "Digital PR", what: "Mentions and links from sites people trust." },
    { short: "ASO", name: "App store optimisation", what: "Being found in the App Store and on Google Play." },
  ],
  "ai-visibility": [
    { short: "GEO", name: "Generative engine optimisation", what: "Being named and cited in answers by ChatGPT, Gemini and Claude." },
    { short: "LLMO", name: "Large language model optimisation", what: "Helping language models understand who you are and what you do." },
    { short: "AIO", name: "Artificial intelligence optimisation", what: "Content that AI-driven discovery can read and use." },
    { short: "AISO", name: "AI search optimisation", what: "Visibility across search platforms that run on AI." },
  ],
  "answer-visibility": [
    { short: "AEO", name: "Answer engine optimisation", what: "Being the direct answer, as in Google’s AI Overviews." },
    { short: "VSO", name: "Voice search optimisation", what: "Being the answer that Alexa, Siri or Google Assistant reads out." },
  ],
  "social-visibility": [
    { short: "SCO", name: "Social search optimisation", what: "Being found inside Instagram, TikTok and YouTube." },
    { short: "YouTube SEO", name: "Video search", what: "Videos that are found and recommended." },
  ],
  "conversion-intelligence": [
    { short: "CRO", name: "Conversion rate optimisation", what: "Turning more visitors into customers." },
    { short: "SXO", name: "Search experience optimisation", what: "A page that keeps the promise the search result made." },
  ],
};

export const divisions = {
  studio: {
    name: "VandLabs Studio",
    line: "Identities, websites and digital products that help businesses communicate and grow.",
    body:
      "Studio is the design and product side of VandLabs: brand strategy, visual identity, UI/UX design, websites, custom software and mobile applications. It shapes how a business is seen and builds the interfaces people use to choose it.",
    disciplines: ["Brand strategy", "Visual identity", "UI/UX design", "Website development", "Custom software", "Digital products", "Mobile applications"],
  },
  intelligence: {
    name: "VandLabs Intelligence",
    line: "AI, automation and data systems that help businesses work efficiently and decide better.",
    body:
      "Intelligence is the engineering side of VandLabs that improves how a business runs behind the interface: AI engineering and agents, business process automation, data engineering, business intelligence and analytics.",
    disciplines: ["Artificial intelligence", "AI agents", "Business process automation", "Data engineering", "Business intelligence", "Analytics and dashboards"],
  },
} as const;

/** The Expertise menu: every item lands on a real page or a named section of one. */
export const expertiseMenu: { division: Division; href: string; items: { label: string; href: string }[] }[] = [
  {
    division: "studio",
    href: "/studio",
    items: [
      { label: "Visual Branding", href: "/services/visual-branding" },
      { label: "UI/UX Design", href: "/services/web-design-development#ux-design" },
      { label: "Website Development", href: "/services/web-design-development" },
      { label: "Digital Products", href: "/services/custom-software#digital-products" },
      { label: "Custom Software", href: "/services/custom-software" },
      { label: "Search and Discovery", href: "/services/search-discovery" },
    ],
  },
  {
    division: "intelligence",
    href: "/intelligence",
    items: [
      { label: "AI Engineering", href: "/services/ai-automation" },
      { label: "AI Agents", href: "/services/ai-automation#ai-agents" },
      { label: "Business Automation", href: "/services/ai-automation#business-automation" },
      { label: "Data and Analytics", href: "/services/data-intelligence" },
      { label: "Business Intelligence", href: "/services/data-intelligence#business-intelligence" },
    ],
  },
];

export type WorkImage = { src: string; alt: string; width: number; height: number };

export type Work = {
  slug: string;
  title: string;
  client: string;
  industry: string;
  year?: string;
  services: string[];
  /** Capability pages this work relates to */
  serviceSlugs: string[];
  summary: string;
  challenge: string[];
  solution: string[];
  technologies: string[];
  /** Only outcomes confirmed by the client. Empty = not shown. */
  outcomes: string[];
  cover?: WorkImage;
  gallery: WorkImage[];
  /** short editorial answers for the homepage and archive */
  brief?: { problem: string; delivered: string; approach: string };
  /** where the cover's subject sits, so crops never cut the brand (CSS object-position) */
  focus?: string;
  /** true when the full case study is published */
  published: boolean;
  externalUrl?: string;
};

const img = (name: string, alt: string, width: number, height: number): WorkImage => ({
  src: `/images/work/${name}.webp`,
  alt,
  width,
  height,
});

export const works: Work[] = [
  {
    slug: "bhoomi-builders",
    brief: {
      problem: "A construction company whose old website did not reflect the quality of the buildings it delivers.",
      delivered: "A new website with a structured project portfolio and a CMS the team updates themselves.",
      approach: "Architectural photography, generous type and a calm grid, so the buildings carry the page.",
    },
    focus: "50% 62%",
    title: "Bhoomi Builders",
    client: "Bhoomi Builders",
    industry: "Construction & Real Estate",
    year: "2026",
    services: ["Website Design", "CMS Architecture"],
    serviceSlugs: ["web-design-development"],
    summary:
      "Bhoomi Builders is a premium construction and real estate company focused on delivering high-quality residential and commercial developments. VandLabs crafted a modern digital presence that reflects the company’s commitment to quality, transparency, and architectural excellence while establishing a strong foundation for future growth.",
    challenge: [
      "The construction industry often relies on outdated websites that fail to communicate credibility, craftsmanship, or the quality of completed projects. Bhoomi Builders required a digital experience that could build trust instantly while showcasing their portfolio in a structured and engaging manner.",
      "The challenge was to simplify complex project information without losing the premium perception expected from a modern construction company.",
    ],
    solution: [
      "VandLabs designed a clean, architecture-inspired digital experience focused on clarity, confidence, and visual storytelling.",
      "Every section was carefully structured to guide visitors through the company’s expertise, completed projects, and core values. A scalable CMS enables the Bhoomi Builders team to publish new developments, update project information, and manage content efficiently as the business expands.",
    ],
    technologies: ["Website design system", "Content management system", "Responsive front-end"],
    outcomes: [],
    cover: img("bhoomi-cover", "Bhoomi Builders website displayed on a desktop monitor in a high-rise office", 1536, 1024),
    gallery: [
      img("bhoomi-challenge", "Bhoomi Builders search listing shown on a smartphone", 1536, 1024),
      img("bhoomi-1", "Bhoomi Builders 'Building Tomorrow' campaign display in an airport terminal", 1536, 1024),
      img("bhoomi-2", "Bhoomi Builders brand application", 1536, 1024),
      img("bhoomi-3", "Bhoomi Builders brand application", 1536, 1024),
      img("bhoomi-4", "Bhoomi Builders design detail", 1402, 1122),
      img("bhoomi-6", "Bhoomi Builders design detail", 1402, 1122),
      img("bhoomi-7", "Bhoomi Builders design detail", 1402, 1122),
      img("bhoomi-8", "Bhoomi Builders design detail", 1402, 1122),
    ],
    published: true,
  },
  {
    slug: "simplyes",
    brief: {
      problem: "Legal and administrative services that customers find confusing and intimidating.",
      delivered: "A brand identity, a service platform design and a scalable CMS architecture.",
      approach: "Plain language, clear service categories and a friendly identity that still reads as professional.",
    },
    focus: "50% 45%",
    title: "SimplYes",
    client: "SimplYes",
    industry: "Legal & Administrative Services",
    year: "2026",
    services: ["Brand Experience", "Website Design", "Business Development"],
    serviceSlugs: ["visual-branding", "web-design-development"],
    summary:
      "SimplYes is a modern digital platform that simplifies documentation, legal paperwork, and business registration services for individuals and businesses. VandLabs designed the complete brand experience from strategy and UX to interface design and scalable web architecture, creating a platform that transforms traditionally complex processes into a seamless digital journey.",
    challenge: [
      "Traditional documentation and compliance services are often fragmented, difficult to understand, and built around paperwork instead of user experience. SimplYes needed to establish trust immediately while making complex legal and administrative processes feel approachable, transparent, and effortless.",
      "The platform also had to communicate professionalism without appearing intimidating, balancing premium visual design with exceptional usability for users from every background.",
    ],
    solution: [
      "Rather than designing another service website, VandLabs created a digital ecosystem centered around clarity and confidence.",
      "Every interaction was designed to reduce friction, from intuitive navigation and structured service categorization to thoughtful visual hierarchy and motion design. A scalable CMS architecture allows the SimplYes team to expand services without compromising consistency, while maintaining a premium brand identity across every touchpoint.",
    ],
    technologies: ["Brand system", "UX & interface design", "Scalable CMS architecture", "Motion design"],
    outcomes: [],
    cover: img("simplyes-cover", "SimplYes campaign on a large building billboard at dusk", 1535, 1024),
    gallery: [
      img("simplyes-challenge", "SimplYes website on a foldable tablet", 1402, 1122),
      img("simplyes-1", "SimplYes branded document folder with passports on a family table", 1536, 1024),
      img("simplyes-2", "SimplYes brand application", 1402, 1122),
      img("simplyes-3", "SimplYes brand application", 1536, 1024),
      img("simplyes-4", "SimplYes brand application", 1402, 1122),
      img("simplyes-6", "SimplYes brand application", 2000, 1500),
      img("simplyes-8", "SimplYes brand application", 2000, 1500),
    ],
    published: true,
  },
];

export type Testimonial = { quote: string; name: string; role: string; company: string };

/**
 * Testimonials as they appear on the live site, attributed to named client contacts.
 * The quantitative claim in the SimplYes quote ("2.5x increase in engagement velocity")
 * was removed because it could not be verified. Confirm both quotes with the clients
 * before launch (see docs/CONTENT-AUDIT.md).
 */
export const testimonials: Testimonial[] = [
  {
    quote:
      "VandLabs didn’t just redesign our interface; they reconstructed our entire brand logic. The transition from a static presence to a high-fidelity digital ecosystem has fundamentally accelerated our user engagement.",
    name: "Vishnu K Salim",
    role: "Managing Partner",
    company: "Bhoomi Builders",
  },
  {
    quote:
      "VandLabs understands the currency of speed and intuition in the digital era. Their systematic approach to branding allowed us to scale rapidly without losing our visual soul.",
    name: "Vishnu Rajesh",
    role: "Founder",
    company: "SimplYes",
  },
];

export const clients = ["Bhoomi Builders", "SimplYes"];

export const methodology = [
  {
    index: "01",
    title: "Understand",
    body: "We identify your business challenges and define what success looks like.",
    detail: "Conversations with the people involved, a look at how work flows today, and a written definition of success before anything is designed.",
    state: "Scattered information",
  },
  {
    index: "02",
    title: "Design",
    body: "We map the experience, technology and strategy around your goals.",
    detail: "User journeys, information architecture, interface design and the technical plan, reviewed with you at each step.",
    state: "Blueprint",
  },
  {
    index: "03",
    title: "Build",
    body: "We design, develop and test your solution.",
    detail: "Small, working releases you can use and react to, tested for accessibility, performance and reliability.",
    state: "Connected system",
  },
  {
    index: "04",
    title: "Scale",
    body: "We launch, measure and continuously improve it.",
    detail: "Launch, then measure what people actually do and improve it: new features, automation and refinements as the business grows.",
    state: "System in use",
  },
];

/** One working day, as an illustration of what connected systems do. Not a client and not a result. */
export const dayStory = {
  title: "A day that runs itself.",
  note: "An illustration of how we build, not a client.",
  moments: [
    { id: "dawn", at: "06:40", title: "Before you open", body: "Overnight enquiries are already read, sorted and waiting in order." },
    { id: "morning", at: "09:30", title: "Doors open", body: "The website takes the bookings while your team looks after the people in front of them." },
    { id: "noon", at: "13:15", title: "The busy hour", body: "One sale updates the stock, the books and the follow-up list in a single step." },
    { id: "dusk", at: "18:20", title: "Closing up", body: "The day arrives as a short summary, with anything unusual flagged for a person to decide." },
    { id: "night", at: "23:00", title: "Lights out", body: "Records are backed up, reports are ready, and tomorrow is already in order." },
  ],
  /** The same street after closing time: one late customer meets all five services. */
  night: {
    title: "Five ways we help a business grow.",
    steps: [
      { slug: "visual-branding", at: "23:04", body: "The shop is closed. Its name still brings someone across the street." },
      { slug: "web-design-development", at: "23:05", body: "The door is locked. The website is open, and it takes the order." },
      { slug: "custom-software", at: "23:06", body: "One order updates the stock, the packing list and the books. Nobody types it twice." },
      { slug: "ai-automation", at: "23:12", body: "A question is answered at once, from the packing list. An unusual one waits for a person." },
      { slug: "data-intelligence", at: "06:40", body: "The numbers show when the red one sells. That is why it stays on all night." },
    ],
  },
};

export const pillars = [
  {
    title: "Business First",
    body: "Every decision begins with measurable business objectives, not visual preferences.",
  },
  {
    title: "Systems Thinking",
    body: "We engineer connected digital ecosystems that work together as one.",
  },
  {
    title: "Built for Scale",
    body: "Every solution is designed to evolve with your organization, technology, and market.",
  },
];

export const manifesto = [
  "We begin long before the first interface is designed. Every engagement starts with observation. We study the business, operations, customer behavior, communication, and digital infrastructure to understand how every part contributes to the whole before making a single creative decision.",
  "With that foundation established, we define the system behind the experience. User journeys, information architecture, operational workflows, and technical requirements are organized into a scalable framework that guides every design and engineering decision.",
  "Design then becomes the visible expression of that structure. Every layout, interaction, animation, and visual element is created to communicate clarity, build trust, and function as part of one connected ecosystem rather than isolated screens.",
  "Engineering transforms that vision into a resilient digital product through scalable architecture, performance optimization, accessibility, and maintainable systems built to evolve alongside the business.",
  "The work continues after launch through continuous refinement, measurement, and iteration, ensuring every digital experience grows with the organization instead of becoming obsolete.",
];

export const principles = [
  "Every project starts with listening. The screens come later.",
  "Behind every polished interface are hundreds of small decisions no one will ever notice.",
  "Our process isn’t built around speed. It’s built around getting it right.",
  "We believe businesses grow faster when people understand them instantly.",
  "Technology changes quickly. Clear thinking doesn’t.",
];

/**
 * Places shown on the homepage globe: the studio itself, and Dubai. Dubai is not a client.
 * Add an entry here for each new place and the globe draws a route to it.
 */
export type Place = { name: string; detail: string; lat: number; lon: number; hq?: boolean };

export const reach: Place[] = [
  { name: "Newark", detail: "Delaware, United States · Studio", lat: 39.68, lon: -75.75, hq: true },
  { name: "Dubai", detail: "United Arab Emirates", lat: 25.2, lon: 55.27 },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const getWork = (slug: string) => works.find((w) => w.slug === slug);

/* ------------------------------------------------------------------ */
/* Product information follows the source repositories; no customer usage or results are claimed. */

/* `problems` and `capabilities` are the products in plain lists. The product pages tell them as stories instead. */
export type ProductCapability = { title: string; body: string };

/** A picture of a product: [file under /images/products, width, height, what it shows]. */
export type ProductPicture = readonly [src: string, w: number, h: number, alt: string];

export const automotive = {
  slug: "automotive-intelligence",
  name: "VandLabs Automotive Intelligence",
  short: "Automotive Intelligence",
  status: "Web platform deployed",
  statusNote: "The dealership web app and sample showroom are deployed. Desktop installers and additional integrations are evolving; AI commentary is planned, not deployed. The product visuals use actual repository screenshots captured with synthetic test data, not live dealership records.",
  url: "https://vandlabs-automobile-intelligence.vercel.app/login",
  problemHeading: "What slows an automotive business down.",
  line: "An operating platform for automotive businesses.",
  follow: "Follow one car from the gate to the handover.",
  cover: ["automotive/screen-cars", 1600, 1000, "The dealership’s cars, with price, cost and days in stock."] as ProductPicture,
  single: false,
  summary:
    "Automotive Intelligence brings a dealership’s inventory, enquiries, sales pipeline and follow-ups into one system, so nothing falls between the cracks and managers can see how the business is doing without assembling a report.",
  problems: [
    { title: "Fragmented inventory", body: "Vehicles tracked across spreadsheets, listing sites and memory." },
    { title: "Disconnected enquiries", body: "Leads arriving by phone, website, marketplaces and messaging, each in a different place." },
    { title: "Missed follow-ups", body: "Interested buyers who never hear back because nobody owned the next step." },
    { title: "Manual reporting", body: "Weekly numbers assembled by hand, already out of date when they are read." },
    { title: "Limited visibility", body: "Managers who cannot see stock age, pipeline value or team activity in one place." },
    { title: "Operational complexity", body: "Sales, service and admin processes that only work because a few people remember them." },
  ],
  capabilities: [
    { title: "Vehicle inventory", body: "Every vehicle, its status, age in stock and listing in one record." },
    { title: "Lead management", body: "Manage leads and conversations alongside the vehicles they relate to." },
    { title: "Sales pipeline", body: "Each opportunity tracked from first contact to handover." },
    { title: "Follow-up management", body: "The next step for every lead scheduled and assigned, with reminders." },
    { title: "Dealership analytics", body: "Overview, stock intelligence, revenue and reporting views for dealership teams." },
    { title: "AI-assisted operations", body: "Planned: AI commentary. The standalone worker is not deployed." },
  ] as ProductCapability[],
};

export type CarStop = { id: string; day: number; tick: string; title: string; body: string; pictures: ProductPicture[] };

/**
 * One car through the product, from the day it arrives to the day it is sold. Every picture is the
 * product's own screen with sample data, and every figure on it was worked out by the product.
 */
export const carStory: CarStop[] = [
  {
    id: "arrives", day: 1, tick: "arrives", title: "It arrives.",
    body: "One record is opened: what was paid, what to ask, how long it has been here. It says for itself what is still missing.",
    pictures: [["automotive/card-record", 900, 649, "Stock record: asking price 38.5 lakh rupees, landed cost 32.7 lakh, 0 days in stock. Attention: cost evidence incomplete, no photo."]],
  },
  {
    id: "checked", day: 2, tick: "checked", title: "Someone checks it.",
    body: "The brake pads are worn. An owner or manager has to approve the report before the car can go on sale.",
    pictures: [["automotive/card-inspect", 900, 1282, "Inspection by Dev Kumar: overall condition good, front brake pads worn, estimated repairs 22,500 rupees, with buttons to approve or reject."]],
  },
  {
    id: "costs", day: 3, tick: "costed", title: "Every rupee is added.",
    body: "Transport, fees, pads, polish. The real cost of the car stands next to what is left at the asking price.",
    pictures: [["automotive/card-ledger", 900, 1156, "Stock ledger: acquisition 32,40,000, transport 18,000, refurbishment 30,500, fees 9,500, landed cost 32,98,000 rupees."]],
  },
  {
    id: "on-sale", day: 4, tick: "on sale", title: "It goes on sale.",
    body: "The same record is now a page that buyers can open. Nobody types it twice.",
    pictures: [["automotive/card-listing", 900, 1073, "Public listing: 2017 BMW 4 Series, 38.50 lakh rupees, 38,200 km, petrol, automatic."]],
  },
  {
    id: "people", day: 6, tick: "people ask", title: "People ask.",
    body: "A website form, a message, a phone call, a listing site. They all stand in one list, each with someone to call them.",
    pictures: [
      ["automotive/card-lead-1", 900, 390, "New enquiry from Meera V. through the website, assigned to Nisha Pai."],
      ["automotive/card-lead-2", 900, 390, "New enquiry from Aarav N. through WhatsApp, assigned to Dev Kumar."],
      ["automotive/card-lead-3", 900, 390, "New enquiry from Zoya H. by phone, assigned to Nisha Pai."],
      ["automotive/card-lead-4", 900, 390, "New enquiry from Nikhil W. through CarDekho, assigned to Dev Kumar."],
    ],
  },
  {
    id: "drive", day: 10, tick: "test drive", title: "One of them drives it.",
    body: "The first message, the call and the test drive stay together, in the order they happened.",
    pictures: [["automotive/card-drive", 900, 1072, "Timeline for one buyer: website enquiry, automatic task to call within 15 minutes, call connected, test drive booked for 12 December at 11:00."]],
  },
  {
    id: "price", day: 12, tick: "agreed", title: "They agree.",
    body: "The lowest price comes from the real cost. Going below it needs a manager. The booking money is written down as it arrives.",
    pictures: [["automotive/card-deal", 900, 1089, "Negotiation: asking 38,50,000, approved minimum 33,63,960, agreed 37,50,000 rupees, booking of 1,00,000 received by UPI."]],
  },
  {
    id: "sold", day: 16, tick: "sold", title: "Sold.",
    body: "₹4.40 lakh is left after everything, worked out from the same record that was opened on the first day.",
    pictures: [["automotive/card-sold", 900, 612, "Sale S-1011, BMW 4 Series: sale 37.5 lakh, landed 33.0 lakh, gross 4.52 lakh, direct costs 0.12 lakh, realised profit 4.40 lakh rupees."]],
  },
];

/** A room of a product: one of its screens, with a name and a line about it. */
export type Room = { id: string; name: string; line: string; picture: ProductPicture };

/** The dealership's building. The screens show sample data; the names and lines follow the product's own. */
export const carRooms: Room[] = [
  { id: "desk", name: "The morning", line: "What needs someone today, before anything else.", picture: ["automotive/screen-desk", 1600, 1000, "Home screen: good afternoon, 13 things need you today, 11 cars on sale, 12 customers waiting for a call or reply."] },
  { id: "cars", name: "Cars", line: "Every car, from the day it is bought to the day it is sold.", picture: ["automotive/screen-cars", 1600, 1000, "Your cars: a wall of cars with price, landed cost and days in stock."] },
  { id: "customers", name: "Customers", line: "Every enquiry, who is following it up, and what happens next.", picture: ["automotive/screen-customers", 1600, 1000, "Customers in columns: new, contacted, qualified, appointment, visited."] },
  { id: "money", name: "Money", line: "What is tied up in cars, and what each sale really left.", picture: ["automotive/screen-money", 1600, 1000, "Money: capital in stock, estimated gross, realised profit and days to sale, with charts by age and by month."] },
  { id: "reports", name: "Reports", line: "Stock, sales and enquiries for any period, counted the same way every time.", picture: ["automotive/screen-reports", 1600, 1000, "Reports for July to December 2026: 23 cars acquired, 10 sales, profit and qualified enquiries."] },
  { id: "showroom", name: "The showroom", line: "The public side, where buyers look. It reads the same records.", picture: ["automotive/screen-showroom", 1600, 1000, "Public showroom: search by brand, model and budget above a row of cars for sale."] },
  { id: "waiting", name: "Waiting too long", line: "How long each car has stood, and the money it ties up. Suggestions only.", picture: ["automotive/screen-waiting", 1600, 1000, "Stock aging: cars grouped from 0 to 30 days up to over 90 days, with a review prompt for each."] },
  { id: "follow", name: "Follow-ups", line: "Rules that turn an enquiry into a task for a person. Nothing is sent to customers.", picture: ["automotive/screen-follow", 1600, 1000, "Automatic follow-ups: call every new enquiry, ask how the test drive went, have a manager check the offer."] },
];
/** Rooms whose light is off: built, and waiting for an account that only the dealership can open. */
export const carDarkRooms = [
  { name: "Messages", line: "WhatsApp and Instagram in one inbox. Needs the dealership’s own accounts." },
  { name: "Ads", line: "Promote a car straight from its record. Needs the dealership’s ad accounts." },
  { name: "Market prices", line: "Needs a licensed data provider. Until then it stays empty and does not guess." },
];
export const carPlanned = { name: "A written summary by AI", line: "Planned. Not built yet." };

export const organizationalIntelligence = {
  slug: "organizational-intelligence",
  name: "VandLabs Intelligence",
  short: "Organizational Intelligence",
  status: "In development",
  statusNote: "Frontend deployed on Vercel. The evidence-to-outcome workflow is implemented and tested locally; the backend is not hosted and this is not production-ready.",
  url: "https://vandlabs-intelligence.vercel.app/",
  line: "Organizational intelligence above existing business systems.",
  follow: "Follow one row from a spreadsheet to a finished job.",
  cover: ["organizational/screen-overview", 1600, 1000, "Overview with four findings, each linked to its evidence."] as ProductPicture,
  single: false,
  problemHeading: "From scattered records to accountable decisions.",
  summary: "An organizational intelligence platform that turns existing business records into evidence-backed insights, decisions, approved actions and verified outcomes.",
  problems: [
    { title: "Scattered records", body: "Commitments and tasks are buried in different spreadsheets and systems." },
    { title: "Unseen risks", body: "Overdue work and operational risks are difficult to spot before they escalate." },
    { title: "Untracked decisions", body: "It is hard to connect a decision to its evidence, approval and eventual outcome." },
  ],
  capabilities: [
    { title: "Spreadsheet ingestion", body: "Upload commitments and task data for background processing." },
    { title: "Evidence-backed insights", body: "Deterministic rules flag risks and retain the evidence behind each insight." },
    { title: "Decision workflow", body: "Review a proposed decision and require approval by a different authorized person." },
    { title: "Approved actions", body: "Create tasks idempotently after approval and verify the result." },
    { title: "Outcome journal", body: "Record outcomes and maintain an auditable history of decisions and actions." },
    { title: "Tenant controls", body: "Locally implemented tenant isolation, role-based permissions and privileged-role MFA gating." },
  ] as ProductCapability[],
};

export const salesBuddy = {
  slug: "sales-buddy",
  name: "Sales Buddy",
  short: "Sales Buddy",
  status: "Works in demo mode",
  statusNote: "Demo calls, the brochure reader, bookings and message drafts work today without internet. Calls over a real phone line need a telephone provider’s account, and the freer answers need a language model’s key.",
  url: "https://salesai-vert.vercel.app",
  line: "A voice agent that reads your brochure, holds the sales call and books the meeting.",
  follow: "Follow one call from hello to a booked meeting.",
  cover: ["sales-buddy/screen-booked", 1600, 1000, "Sales Buddy after a call: score 85, three problems, one worry, and a meeting booked for Monday."] as ProductPicture,
  single: true,
  summary: "An AI caller for small companies. It learns from the brochure, says that it is an AI, answers only what the brochure answers, books a meeting and leaves the follow-up message for a person to send.",
};

export const products = [automotive, organizationalIntelligence, salesBuddy];

/** One call, word for word as the product held it in demo mode with a made-up company. */
export const callStory: { who: "aria" | "you"; text: string }[] = [
  { who: "aria", text: "Hi Rajesh, this is Aria, an AI assistant calling on behalf of Northwind. This call may be recorded. Do you have two minutes?" },
  { who: "you", text: "Yes, go ahead. What is this about?" },
  { who: "aria", text: "Thank you! We help businesses like Mehta Motors save time with simple software. How do you manage your customer enquiries and follow-ups today?" },
  { who: "you", text: "Mostly Excel and WhatsApp. Honestly, we miss a lot of follow-ups." },
  { who: "aria", text: "That’s very common. Our Enquiry desk can help: One place for stock, enquiries and follow-ups, with WhatsApp built in. Would a short demo with our team be useful? I can do Monday 28 Dec, 4:00 PM or Tuesday 29 Dec, 11:00 AM." },
  { who: "you", text: "Sounds useful. But how much will it cost?" },
  { who: "aria", text: "Enquiry desk starts from Rs 60,000. The exact cost depends on what you need, so our team gives a proper quote in the meeting. Would Monday 28 Dec, 4:00 PM or Tuesday 29 Dec, 11:00 AM work?" },
  { who: "you", text: "Okay, the first slot works for me." },
  { who: "aria", text: "Done! I’ve booked Monday 28 Dec, 4:00 PM with our team. You’ll get a confirmation on WhatsApp. Thank you, Rajesh!" },
];
/** what she has understood after each of his answers */
export const callLearned: ProductPicture[] = [
  ["sales-buddy/card-learned-1", 900, 773, "What Aria learned: 10 out of 100, just started."],
  ["sales-buddy/card-learned-2", 900, 773, "What Aria learned: 16 out of 100, getting to know them."],
  ["sales-buddy/card-learned-3", 900, 1012, "What Aria learned: 38 out of 100. Problems: manages data in Excel, handles enquiries on WhatsApp, leads and follow-ups get missed."],
  ["sales-buddy/card-learned-4", 900, 1047, "What Aria learned: 36 out of 100. The same three problems, and one worry: price."],
  ["sales-buddy/card-learned-5", 900, 1047, "What Aria learned: 85 out of 100, super interested. Three problems, one worry: price."],
];
export const callBrochure = { page: 2, title: "Pricing", lines: ["Enquiry desk starts from Rs 60,000.", "Booking page starts from Rs 25,000.", "Billing helper starts from Rs 40,000.", "Live reports starts from Rs 35,000."] };
export const callAfter = {
  meeting: ["sales-buddy/card-meeting", 900, 552, "Meeting booked! Monday 28 Dec, 4:00 PM. Demo: Enquiry desk."] as ProductPicture,
  message: ["sales-buddy/card-message", 900, 822, "To Rajesh Mehta on WhatsApp: a drafted message confirming the meeting, with the buttons send on WhatsApp and skip."] as ProductPicture,
};
/** What she says when it gets difficult. The answers are the product's own. */
export const callHard: { from: string; ask: string; answer: string; why: string; picture: ProductPicture }[] = [
  {
    from: "You ask",
    ask: "Will it work on my phone?",
    answer: "Yes, it works on phones, tablets and computers.",
    why: "It is in the brochure, so she says it. The company also sees on which page she found it.",
    picture: ["sales-buddy/card-ask-known", 900, 808, "Question: will it work on my phone? Aria: yes, it works on phones, tablets and computers. Found in Northwind_brochure.pdf, page 2."],
  },
  {
    from: "You ask",
    ask: "Can I get a discount?",
    answer: "I don’t know that yet. My team would confirm it in the meeting.",
    why: "The brochure says nothing about it, so neither does she.",
    picture: ["sales-buddy/card-ask-unknown", 900, 741, "Question: can I get a discount? Aria: I don’t know that yet. My team would confirm it in the meeting."],
  },
  {
    from: "Somebody else, on a call",
    ask: "I’m not interested.",
    answer: "Understood, sorry for the disturbance. We won’t call you again. Have a good day!",
    why: "The number goes on the do-not-call list at that moment. She checks the list before every call.",
    picture: ["sales-buddy/card-dnc", 900, 706, "Do-not-call list: Aria never calls these numbers. One number, said not interested on a call."],
  },
];
/** The six screens, clockwise on the dial. spot: the piece that shows in the hole, x and y in percent, and how much closer. */
export const callRooms: (Room & { spot: [number, number, number] })[] = [
  { id: "call", name: "The call", spot: [50, 38, 4.2], line: "Her words, his words, and what she makes of them.", picture: ["sales-buddy/screen-call", 1600, 1000, "The call screen during a demo call, with the transcript in the middle and what Aria learned on the right."] },
  { id: "brain", name: "What she knows", spot: [28, 43, 3], line: "Drop in a brochure. She reads it and shows what she took from it.", picture: ["sales-buddy/screen-brain", 1600, 1000, "Brain: a place to drop PDFs, the four services she found with their prices, and a field to ask her a question."] },
  { id: "leads", name: "Customers", spot: [38, 40, 3.4], line: "Everyone she may call, with a score and where things stand.", picture: ["sales-buddy/screen-leads", 1600, 1000, "Leads: seven sample customers with status, score and a call button; one is marked do not call."] },
  { id: "booked", name: "After the call", spot: [88, 82, 4], line: "The meeting is in the book, and she is pleased with herself.", picture: ["sales-buddy/screen-booked", 1600, 1000, "The call screen after the call: a meeting is booked for Monday at four."] },
  { id: "meetings", name: "Meetings", spot: [13, 43, 4], line: "The bookings, the messages to check, and the hours she may offer.", picture: ["sales-buddy/screen-meetings", 1600, 1000, "Meetings: two bookings, message drafts waiting to be sent, and the free times."] },
  { id: "results", name: "Results", spot: [17, 58, 3.6], line: "What came of the calls, and what calling would cost.", picture: ["sales-buddy/screen-results", 1600, 1000, "Results: six sample calls, two meetings, the pipeline, the top worries and a cost calculator."] },
];
export const callStand: Stand[] = [
  { kind: "solid", title: "Works today", body: "Demo calls, talking to her in the browser, reading PDFs, bookings, message drafts and the do-not-call list. All of it also works without internet." },
  { kind: "dashed", title: "Needs an account", body: "Calls over a real phone line need a telephone provider, and freer answers need a language model. A company brings its own keys for both." },
  { kind: "dotted", title: "Needs a permission", body: "Promotional calls are regulated. In India, for example, a company has to register before it may make them." },
];

/** One row of a made-up company's spreadsheet, from the promise in it to the finished work. */
export const orgStory = {
  /** said while the camera is over the sheet */
  sheet: [
    { title: "64 rows went in.", body: "One spreadsheet, as it was on 26 December: what was promised to customers, and the tasks behind each promise." },
    { title: "Four things came out.", body: "" },
    { title: "This was promised to a customer.", body: "It is due in five days. The last cell says what it is waiting for." },
    { title: "And this is what it waits for.", body: "A task that was due four days ago, 22 rows further down. It is still not done." },
    { title: "It says so in one sentence.", body: "With the rows it comes from. These are fixed rules, not a guess: the same sheet always gives the same answer." },
  ],
  /** the rows that light up: [row in the sheet, what is wrong with it] */
  lit: [
    { row: 2, name: "Deliver Acme integration", why: ["Waits for a task that is late"] },
    { row: 9, name: "Legacy migration", why: ["Three days late", "Nobody owns it"] },
    { row: 13, name: "Fire safety certificates", why: ["Nobody owns it"] },
  ],
  observation: ["organizational/card-observation", 895, 543, "Observation: commitment 'Deliver Acme integration' is due 2026-12-31, 5 days from 2026-12-26, but depends on 'Finish API adapter', overdue since 2026-12-22. Sources: csv row 2 and csv row 24."] as ProductPicture,
  /** the thread, after the sheet */
  thread: [
    {
      id: "offer", title: "It offers a way out.", body: "It suggests the next step. It also says what a spreadsheet can’t tell it.",
      pictures: [{ picture: ["organizational/card-options", 895, 1087, "Alternatives and recommendation: take no action, or create a follow-up task (recommended). Risks and uncertainty: based on the uploaded data only; undeclared dependencies are not detected."] as ProductPicture }],
    },
    {
      id: "approve", title: "Nobody approves their own idea.", body: "Mia proposed it, so Mia has no button to press. Noah has to say yes.",
      pictures: [
        { who: "What Mia sees", picture: ["organizational/card-locked", 895, 298, "Actions: you proposed this decision, so someone else must approve it."] as ProductPicture },
        { who: "What Noah sees", picture: ["organizational/card-approve", 895, 478, "Actions: a comment field and the buttons approve, defer and reject."] as ProductPicture },
      ],
    },
    {
      id: "happens", title: "Only then does something happen.", body: "The task is created once. Then it is read back, to check that it is really there.",
      pictures: [
        { picture: ["organizational/card-execute", 895, 298, "Actions: execute approved action."] as ProductPicture },
        { picture: ["organizational/card-verified", 895, 340, "History: approved, execution succeeded, verified, with a link to the task."] as ProductPicture },
      ],
    },
    {
      id: "remembers", title: "And it remembers how it went.", body: "What came of it is written next to the decision, and next to the two rows that started it.",
      pictures: [{ picture: ["organizational/card-history", 895, 512, "History: approved, executed, verified. Outcome: improved. Adapter finished. Delivery is back on track."] as ProductPicture }],
    },
  ],
};

export const orgRooms: Room[] = [
  { id: "knowledge", name: "What goes in", line: "PDF, Word, Excel, CSV and text files. Every record keeps a pointer to its row or page.", picture: ["organizational/screen-knowledge", 1600, 1000, "Knowledge: a place to drop files, and team-plan.csv with 22 commitments and 42 tasks."] },
  { id: "overview", name: "Overview", line: "What is due, what is at risk, and what waits for a yes.", picture: ["organizational/screen-overview", 1600, 1000, "Overview: two high and two medium risks, six commitments due soon, and the upcoming ones by date."] },
  { id: "insight", name: "Findings", line: "Each with the rows it came from, and with what it can’t know.", picture: ["organizational/screen-insight", 1600, 1000, "Insights: four findings, one opened to show its evidence, its uncertainty and a suggested next step."] },
  { id: "approve", name: "A decision", line: "The question, the options, and who has to agree.", picture: ["organizational/screen-approve", 1600, 1000, "Decision awaiting approval: observation, alternatives, and the four steps that follow."] },
  { id: "tasks", name: "Tasks", line: "The ones from the sheet, and the ones a decision created.", picture: ["organizational/screen-tasks", 1600, 1000, "Tasks: the follow-up created by the decision stands first, then the tasks imported from the sheet."] },
  { id: "outcome", name: "What came of it", line: "The same page, after the work was done.", picture: ["organizational/screen-outcome", 1600, 1000, "The decision with its outcome measured."] },
];

/** Where a product stands: finished work is a solid line, the rest is not. */
export type Stand = { kind: "solid" | "dashed" | "dotted"; title: string; body: string };
export const orgStand: Stand[] = [
  { kind: "solid", title: "Built and tested", body: "Reading files, finding risks with their evidence, decisions with a second person’s approval, tasks and outcomes. Each company’s data is kept apart, and people see what their role allows." },
  { kind: "dashed", title: "Not online yet", body: "The interface is published, but the part that does the work is not hosted yet. Until it is, no company can sign in." },
  { kind: "dotted", title: "Not built", body: "Reading scanned paper, and direct connections to the systems a company already uses." },
];

/* ------------------------------------------------------------------ The page with all three products */

const room = (rooms: { id: string; picture: ProductPicture }[], id: string) => rooms.find((r) => r.id === id)!.picture;

/** One line runs through that page: it is a road for a car, then a row of a spreadsheet, then a voice. */
export const oneLine = {
  title: "Software of our own.",
  lead: "Three products we design and build ourselves. Each one follows a single thing from start to finish.",
  /** the row, as it stands in the sample sheet */
  row: { cells: ["2", "Deliver Acme integration", "31 Dec"], waits: "waits for T-1", done: "T-1 is done", alt: "Row 2 of a spreadsheet: Deliver Acme integration, due 31 December, waits for task T-1" },
  things: [
    {
      slug: automotive.slug, name: automotive.short, thing: "One car", link: "Follow the car", single: false,
      body: "For car dealers. One car, from the gate to the handover, with every price, person and date on the way.",
      views: [
        { name: "The cars", picture: room(carRooms, "cars") },
        { name: "The customers", picture: room(carRooms, "customers") },
        { name: "The money", picture: room(carRooms, "money") },
      ],
    },
    {
      slug: organizationalIntelligence.slug, name: organizationalIntelligence.short, thing: "One row", link: "Follow the row", single: false,
      body: "For companies that promise a lot to many people. One row of a spreadsheet, from the warning to the finished job.",
      views: [
        { name: "What goes in", picture: room(orgRooms, "knowledge") },
        { name: "What it finds", picture: room(orgRooms, "insight") },
        { name: "What came of it", picture: room(orgRooms, "outcome") },
      ],
    },
    {
      slug: salesBuddy.slug, name: salesBuddy.short, thing: "One call", link: "Follow the call", single: true,
      body: "For small companies that phone their customers. One call, from hello to a booked meeting.",
      views: [
        { name: "The call", picture: room(callRooms, "call") },
        { name: "What she knows", picture: room(callRooms, "brain") },
        { name: "The meetings", picture: room(callRooms, "meetings") },
      ],
    },
  ],
};

/**
 * A real piece of a product that proves a rule. `cut` is the part of the picture that is shown, from and
 * to in percent of its height (`cutS` on a phone); `mark` is what gets underlined: from, to and height.
 */
export type Proof = {
  by: string;
  line: string;
  single?: boolean;
  picture: ProductPicture;
  cut: readonly [number, number];
  cutS?: readonly [number, number];
  mark: readonly (readonly [from: number, to: number, y: number])[];
};

export const productRules: { title: string; proofs: Proof[] }[] = [
  {
    title: "A person decides.",
    proofs: [
      { by: automotive.short, line: "The inspection waits for a manager.", picture: ["automotive/card-inspect", 900, 1282, "A finished inspection with a decision note and two buttons, Approve and Reject."], cut: [66, 100], cutS: [83.9, 100], mark: [[4.6, 29, 98]] },
      { by: organizationalIntelligence.short, line: "Nobody approves their own idea.", picture: ["organizational/card-locked", 895, 298, "Actions: you proposed this decision, so someone else must approve it."], cut: [0, 100], mark: [[62.6, 88.2, 67], [4.8, 34.4, 85]] },
      { by: salesBuddy.short, line: "The message waits for somebody to send it.", single: true, picture: ["sales-buddy/card-message", 900, 822, "A message to Rajesh Mehta with two buttons, Send on WhatsApp and Skip."], cut: [46, 100], cutS: [76, 100], mark: [[5.6, 66.6, 97.2]] },
    ],
  },
  {
    title: "It shows where it got it.",
    proofs: [
      { by: automotive.short, line: "A figure says how it is worked out.", picture: ["automotive/card-definitions", 900, 800, "Landed cost: acquisition, transport, inspection, refurbishment and purchase fees. Holding and selling costs are separate."], cut: [30.5, 62.5], mark: [[6.2, 70, 47.1], [6.2, 59.6, 54]] },
      { by: organizationalIntelligence.short, line: "A warning names its row.", picture: ["organizational/card-ev-1", 810, 207, "Commitment: Deliver Acme integration, with its source, csv row 2."], cut: [0, 100], mark: [[4.2, 37.4, 83]] },
      { by: salesBuddy.short, line: "An answer names its page.", single: true, picture: ["sales-buddy/card-ask-known", 900, 808, "Will it work on my phone? Yes, it works on phones, tablets and computers. Found in Northwind_brochure.pdf, page 2."], cut: [33.5, 94], cutS: [54.4, 93], mark: [[11.2, 83.6, 88.4]] },
    ],
  },
  {
    title: "It says when it does not know.",
    proofs: [
      { by: automotive.short, line: "No market data, so no market prices.", picture: ["automotive/card-market", 900, 848, "Setup required: market data is not connected. Nothing here is estimated or simulated."], cut: [6, 76], cutS: [46.6, 76], mark: [[44.4, 91.4, 60], [8.1, 31.8, 66.9]] },
      { by: organizationalIntelligence.short, line: "It names what it can’t see.", picture: ["organizational/card-options", 895, 1087, "Risks and uncertainty: based on the uploaded data only. The file may be out of date, and undeclared dependencies are not detected."], cut: [61, 86.4], mark: [[4.8, 85.2, 84.8]] },
      { by: salesBuddy.short, line: "She does not make up a discount.", single: true, picture: ["sales-buddy/card-ask-unknown", 900, 741, "Can I get a discount? I don’t know that yet. My team would confirm it in the meeting."], cut: [36.5, 94], cutS: [59.4, 94], mark: [[11.2, 52.4, 78.8]] },
    ],
  },
];

/** Where each of the three stands, in the order of the page. */
export const productStand: Stand[] = [
  { kind: "solid", title: automotive.short, body: "The web platform is online, with a sample dealership in it. Messages, adverts and market prices need accounts with other companies." },
  { kind: "dotted", title: organizationalIntelligence.short, body: "In development. The whole way from a spreadsheet to a finished job works on our own machines. It is not online for customers yet." },
  { kind: "dashed", title: salesBuddy.short, body: "Works today in demo mode, also without internet. Calls over a real phone line need a telephone provider’s account." },
];

/* ------------------------------------------------------------------ Projects on the Work page */

export type ProjectKind = "Websites" | "Products" | "Showrooms" | "Lab";

/**
 * Everything on the Work page beside the two full case studies. The words come from each project's own
 * repository. `state` says plainly what it is (a redesign, a demo, a template, a college project), and
 * nothing here claims a result, a user count or a client relationship that has not been confirmed.
 * Pictures are captures of the real software; where a screen shows records, they are sample data.
 */
export type Project = {
  slug: string;
  name: string;
  kind: ProjectKind;
  /** what it honestly is */
  state: string;
  line: string;
  about: string;
  made: string[];
  live?: string;
  /** a page of its own on this site, opened instead of the sheet */
  href?: string;
  image: string;
  alt: string;
  phone?: string;
  /** further screens, for the panels that scroll inside their frame */
  more?: string[];
  /** the project's own world: background, text, secondary text */
  tone?: { bg: string; fg: string; mute: string };
};

const shot = (name: string) => `/images/projects/${name}.webp`;

export const projects: Project[] = [
  {
    slug: "bhoomi-builders",
    name: "Bhoomi Builders",
    kind: "Websites",
    state: "Case study",
    line: "A construction company in Thrissur, shown through its buildings.",
    about: "A full-screen photographic opening, project pages, services and an enquiry route for a design and construction company.",
    made: ["Next.js", "TypeScript", "Motion"],
    live: "https://bhoomibuilders.vercel.app",
    href: "/works/bhoomi-builders",
    image: shot("bhoomi"),
    alt: "Bhoomi Builders website: a tiled Kerala house behind the words Building on solid ground",
    phone: shot("bhoomi-phone"),
  },
  {
    slug: "simplyes",
    name: "SimplYes",
    kind: "Websites",
    state: "Case study",
    line: "Passport, e-OCI and visa paperwork for Indians in Germany, in plain language.",
    about: "Brand and website for a private documentation service: eight service categories, appointments, urgent help and clear next steps.",
    made: ["Next.js", "TypeScript", "Motion"],
    live: "https://simpleyes.vercel.app",
    href: "/works/simplyes",
    image: shot("simplyes"),
    alt: "SimplYes website: Indian passport, e-OCI and visa help in Germany, made simpler",
    phone: shot("simplyes-phone"),
  },
  {
    slug: "sck-aviation",
    name: "SCK Aviation",
    kind: "Websites",
    state: "Website, preview build",
    line: "Private aviation told as an arrival, with an aircraft you can turn in your hands.",
    about: "An editorial site around the Black Star aircraft. It opens on approach through cloud, lands, and hands over to a 3D inspection of the aircraft, its materials, the atelier and an access request.",
    made: ["Next.js", "Three.js", "GSAP", "Lenis"],
    live: "https://sckaviation3d.vercel.app",
    image: shot("sck-aviation"),
    alt: "SCK Aviation website: a black private jet above the Alps with the words Attitude With Altitude",
    phone: shot("sck-aviation-phone"),
    more: [shot("sck-aviation-2"), shot("sck-aviation-3")],
    tone: { bg: "#07080a", fg: "#f1efe9", mute: "#a9a69e" },
  },
  {
    slug: "best-education-abroad",
    name: "Best Education Abroad",
    kind: "Websites",
    state: "Redesign of besteducationabroad.in",
    line: "Two audiences, students and universities, each with a clear way in.",
    about: "A redesign for a study-abroad consultancy. Separate journeys for students and for universities, destination pages, and an assessment form that is never far away.",
    made: ["Next.js", "Tailwind CSS", "Motion", "Lenis"],
    live: "https://besteducationabroad.vercel.app",
    image: shot("best-education-abroad"),
    alt: "Best Education Abroad website: Your dream university abroad starts here, with two students in front of a globe",
    phone: shot("best-education-abroad-phone"),
    more: [shot("best-education-abroad-2")],
    tone: { bg: "#0b3fa8", fg: "#ffffff", mute: "#d3e0ff" },
  },
  {
    slug: "rev-tarot",
    name: "REV",
    kind: "Websites",
    state: "Website and booking",
    line: "Private tarot readings, entered like a dark room.",
    about: "An atmospheric site for one-to-one readings, with sign-in, booking and a private dashboard behind it.",
    made: ["Next.js", "Supabase", "Framer Motion"],
    image: shot("rev-tarot"),
    alt: "REV website: Come with your question, set in tall serif letters on black",
    phone: shot("rev-tarot-phone"),
    more: [shot("rev-tarot-2"), shot("rev-tarot-3")],
    tone: { bg: "#1a0b08", fg: "#f3e6d3", mute: "#c0a78a" },
  },
  {
    slug: "automotive-intelligence",
    name: "Automotive Intelligence",
    kind: "Products",
    state: "In-house product",
    line: "Stock, pricing evidence, advertising and leads for a used-car dealership, in one workspace.",
    about: "Our own product for dealerships.",
    made: ["Next.js", "PostgreSQL", "Tauri desktop app"],
    href: "/products/automotive-intelligence",
    image: "/images/products/automotive/screen-cars-dark.webp",
    alt: "A dealership’s cars with price, landed cost and days in stock, showing sample data",
  },
  {
    slug: "sales-buddy",
    name: "Sales Buddy",
    kind: "Products",
    state: "In-house product, demo mode",
    line: "A voice agent that reads your brochure, holds the sales call and books the meeting.",
    about: "It answers only from the documents you give it, says that it is an AI, checks calling hours and the do-not-call list, and hands the lead over with a transcript. It speaks English, Hinglish and Hindi.",
    made: ["Python", "Speech", "Twilio or Plivo"],
    href: "/products/sales-buddy",
    image: "/images/products/sales-buddy/screen-booked.webp",
    alt: "Sales Buddy after a call: the agent has booked a meeting with a sample customer",
  },
  {
    slug: "extrovert",
    name: "Extrovert",
    kind: "Products",
    state: "Web app",
    line: "Meet people nearby, with one account for social life and optional dating.",
    about: "Discovery, plans, matches and chat. Face and area checks are optional signals of trust, and nobody ever sees another person’s exact position.",
    made: ["Next.js", "Supabase", "MediaPipe"],
    live: "https://extroverts.in",
    image: shot("extrovert"),
    alt: "Extrovert app: Meet. Match. Vibe. in white and pink on black",
    phone: shot("extrovert-phone"),
  },
  {
    slug: "easywork",
    name: "EasyWork",
    kind: "Products",
    state: "Interactive demo",
    line: "Hotel shifts, the ride there and the pay afterwards, planned together.",
    about: "A pilot for hospitality staffing seen from three sides: the worker, the hotel and the control room. Payments, transport and attendance are simulated.",
    made: ["React", "Vite", "Motion"],
    live: "https://easywork-khaki.vercel.app",
    image: shot("easywork"),
    alt: "EasyWork worker home: nearby shifts and the next payout, with demonstration figures",
    phone: shot("easywork-phone"),
  },
  {
    slug: "organizational-intelligence",
    name: "VandLabs Intelligence",
    kind: "Products",
    state: "In-house product, in development",
    line: "Turns scattered company records into evidence, decisions and follow-through.",
    about: "Our own platform.",
    made: ["React", "Python", "PostgreSQL"],
    href: "/products/organizational-intelligence",
    image: "/images/products/organizational/screen-overview-dark.webp",
    alt: "Overview of a sample company: four risks, the commitments that are due next, and decisions waiting for approval",
  },
  {
    slug: "vluce",
    name: "VLuce",
    kind: "Showrooms",
    state: "Dealership template",
    line: "A luxury showroom that can run alone or on our dealership platform.",
    about: "Collection search by price, brand, fuel and year, full car pages with an installment estimate, and every enquiry tagged with where it came from.",
    made: ["Next.js", "PostgreSQL"],
    live: "https://templete-one-vluce.vercel.app",
    image: shot("vluce"),
    alt: "VLuce showroom: Exceptional cars, extraordinary journeys, over a dark coupé at speed",
    phone: shot("vluce-phone"),
  },
  {
    slug: "luxe-motors",
    name: "Luxe Motors",
    kind: "Showrooms",
    state: "Showroom front end, sample stock",
    line: "Pre-owned cars presented like a magazine.",
    about: "A quiet, editorial showroom with a filterable fleet, a dossier for each car and a staged publishing flow for the dealer.",
    made: ["Next.js", "Tailwind CSS", "Framer Motion"],
    live: "https://vandlabsv1.vercel.app",
    image: shot("luxe-motors"),
    alt: "Luxe Motors homepage: Cars worth owning, in a large serif beside a dark coupé",
    phone: shot("luxe-motors-phone"),
  },
  {
    slug: "used-car-platform",
    name: "Dealer Desk",
    kind: "Showrooms",
    state: "Demo platform, sample data",
    line: "The first version of our dealership system: storefront outside, leads inside.",
    about: "A public storefront joined to a dealer dashboard, with a pipeline from new enquiry to sale, appointments and stock analytics.",
    made: ["Next.js", "TypeScript"],
    live: "https://used-car-platform-tawny.vercel.app",
    image: shot("used-car-platform"),
    alt: "Dealer dashboard with sample leads, a lead funnel and stock needing attention",
    phone: shot("used-car-platform-phone"),
  },
  {
    slug: "car-showroom",
    name: "Car showroom demo",
    kind: "Showrooms",
    state: "Demonstration site, built with Framer",
    line: "An inventory you can filter by body, condition, year and price.",
    about: "A demonstration dealership site with inventory, trade-in, financing and a blog, exported from Framer and hosted on its own. The cars are invented.",
    made: ["Framer", "Self-hosted"],
    live: "https://car-dealership-orcin-ten.vercel.app",
    image: shot("car-showroom"),
    alt: "Demonstration inventory page with filters and two cars",
  },
  {
    slug: "valmont-realty",
    name: "Valmont Realty",
    kind: "Websites",
    state: "Showcase site, built with Framer",
    line: "A property site that opens under a clear sky.",
    about: "Listings, agents and a journal for a sample real estate brand, exported from Framer as a fast static site.",
    made: ["Framer", "Static hosting"],
    live: "https://valmont-realty.vercel.app",
    image: shot("valmont-realty"),
    alt: "Valmont Realty website: a curved timber house under a blue sky",
    phone: shot("valmont-realty-phone"),
    tone: { bg: "#7ab1d4", fg: "#0d1b26", mute: "#1f3646" },
  },
  {
    slug: "seatlock",
    name: "SeatLock",
    kind: "Lab",
    state: "Hackathon entry",
    line: "Choose a cinema or bus seat in 3D, and see the view from it first.",
    about: "A live 3D hall and coach, a five-minute hold on the seats you pick, and an assistant that suggests but never books. It is built to stay calm when the booking service is slow or a seat is taken.",
    made: ["React", "Three.js", "Zod"],
    live: "https://hackathon-byteforce-gaurav-7489s-projects.vercel.app",
    image: shot("seatlock"),
    alt: "SeatLock home: pick a ride or a show, with a bus on one side and a cinema on the other",
    phone: shot("seatlock-phone"),
  },
  {
    slug: "ai-hr",
    name: "AI HR",
    kind: "Lab",
    state: "College project",
    line: "A practice interview with someone sitting across the desk.",
    about: "You walk into an office, hand over a résumé and talk. The interviewer listens, follows up, and writes a report that points to what you actually said. Anything it could not judge is marked as not assessed.",
    made: ["Next.js", "Three.js", "Groq", "Prisma"],
    live: "https://rev-ai-interviwer.vercel.app",
    image: shot("ai-hr"),
    alt: "AI HR: Interview with Maya, a generated interviewer seated at an office desk",
    phone: shot("ai-hr-phone"),
  },
  {
    slug: "skillbridge",
    name: "SkillBridge AI",
    kind: "Lab",
    state: "Final-year project",
    line: "Shows what stands between a résumé and a job, then plans the way there.",
    about: "Résumé reading, job matching with the reasons shown, a learning roadmap, mock interviews and an application tracker. The language models run locally, so it needs no paid service.",
    made: ["React", "FastAPI", "PostgreSQL", "scikit-learn"],
    live: "https://skillbridge-ai-amber.vercel.app",
    image: shot("skillbridge"),
    alt: "SkillBridge AI: Close the gap between your skills and the job you want",
    phone: shot("skillbridge-phone"),
  },
  {
    slug: "skill-gap",
    name: "Skill Gap",
    kind: "Lab",
    state: "Interface concept",
    line: "The distance between you and your next role, drawn as a shape.",
    about: "A landing page concept for a skills platform, built around one animated chart that compares a person with a role.",
    made: ["React", "Vite", "Framer Motion"],
    live: "https://skillgap-eight-pi.vercel.app",
    image: shot("skill-gap"),
    alt: "Skill Gap: a radar chart compares a sample profile with a target role",
    phone: shot("skill-gap-phone"),
  },
  {
    slug: "study-planner",
    name: "AI Study Planner",
    kind: "Lab",
    state: "Final-year project",
    line: "A timetable that rearranges itself when a day goes wrong.",
    about: "Enter subjects, exam dates and free hours. It plans each day, and plans again when a session is missed or a quiz falls below 60%.",
    made: ["Django", "React", "SQLite"],
    live: "https://ai-study-planner-snowy-rho.vercel.app",
    image: shot("study-planner"),
    alt: "AI Study Planner dashboard in its demo preview, with upcoming exams",
    phone: shot("study-planner-phone"),
  },
  {
    slug: "talkwise",
    name: "TalkWise",
    kind: "Lab",
    state: "Semester project",
    line: "Find someone who understands what you want to learn, and talk it through.",
    about: "Members list what they can teach and what they want to learn. Rules you can read match them, and a session runs over chat, voice or video.",
    made: ["Next.js", "Radix UI", "Zod"],
    image: shot("talkwise"),
    alt: "TalkWise sign-in: Learn together. Grow together.",
    phone: shot("talkwise-phone"),
  },
  {
    slug: "ranker",
    name: "Ranker",
    kind: "Lab",
    state: "Demo",
    line: "Résumé screening that explains the score.",
    about: "Applicants check one résumé against a role. Recruiters compare several. Scoring is rule-based and runs on your own machine.",
    made: ["React", "FastAPI"],
    live: "https://resume-scanner-ai-one.vercel.app",
    image: shot("ranker"),
    alt: "Ranker: Resume screening and role matching",
    phone: shot("ranker-phone"),
  },
  {
    slug: "second-vision",
    name: "Second Vision",
    kind: "Lab",
    state: "Prototype",
    line: "A phone camera that tells a blind person what is in front of them.",
    about: "Voice first: it describes the scene, reads text aloud, and names banknotes, colors and objects.",
    made: ["React", "TensorFlow.js", "Capacitor"],
    live: "https://quadcore-one.vercel.app",
    image: shot("second-vision"),
    alt: "Second Vision start screen with a demo mode and a blind mode",
    phone: shot("second-vision-phone"),
  },
  {
    slug: "reel-studio",
    name: "Reel Studio",
    kind: "Lab",
    state: "Tool",
    line: "Type a script and get animated captions for a short video.",
    about: "A caption editor in the browser with headline and word-by-word modes, animation styles and full control of the type.",
    made: ["JavaScript", "CSS 3D"],
    live: "https://subtitle-maker-platform.vercel.app",
    image: shot("reel-studio"),
    alt: "Reel Studio: a caption script on the left and the animated line on the right",
    phone: shot("reel-studio-phone"),
  },
];
