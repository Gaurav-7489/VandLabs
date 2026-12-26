/**
 * Single source of truth for site content.
 *
 * Content policy (see docs/CONTENT-AUDIT.md):
 * - Copy, case studies and testimonials come from the live VandLabs site (Framer project
 *   "VandLabs Studio", published at www.vandlabs.com) or from the project brief.
 * - No results, statistics or testimonials are invented. Where a fact is not verified,
 *   the field is left empty and the UI omits it.
 */

export const site = {
  name: "VandLabs",
  legalName: "VandLabs Studio",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://vandlabs.com").replace(/\/$/, ""),
  email: "hello@vandlabs.com",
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
      "Bhoomi Builders is a premium construction and real estate company focused on delivering high-quality residential and commercial developments. VandLabs crafted a modern digital presence that reflects the company's commitment to quality, transparency, and architectural excellence while establishing a strong foundation for future growth.",
    challenge: [
      "The construction industry often relies on outdated websites that fail to communicate credibility, craftsmanship, or the quality of completed projects. Bhoomi Builders required a digital experience that could build trust instantly while showcasing their portfolio in a structured and engaging manner.",
      "The challenge was to simplify complex project information without losing the premium perception expected from a modern construction company.",
    ],
    solution: [
      "VandLabs designed a clean, architecture-inspired digital experience focused on clarity, confidence, and visual storytelling.",
      "Every section was carefully structured to guide visitors through the company's expertise, completed projects, and core values. A scalable CMS enables the Bhoomi Builders team to publish new developments, update project information, and manage content efficiently as the business expands.",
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
      "VandLabs didn't just redesign our interface; they reconstructed our entire brand logic. The transition from a static presence to a high-fidelity digital ecosystem has fundamentally accelerated our user engagement.",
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
  "Our process isn't built around speed. It's built around getting it right.",
  "We believe businesses grow faster when people understand them instantly.",
  "Technology changes quickly. Clear thinking doesn't.",
];

/**
 * Places shown on the homepage globe. Only verified locations: the studio itself and
 * clients whose location is public (Bhoomi Builders lists Thrissur, Kerala on its site).
 * Add an entry here for each new client country and the globe draws a route to it.
 */
export type Place = { name: string; detail: string; lat: number; lon: number; hq?: boolean };

export const reach: Place[] = [
  { name: "Newark", detail: "Delaware, United States · Studio", lat: 39.68, lon: -75.75, hq: true },
  { name: "Kerala", detail: "India · Bhoomi Builders", lat: 10.52, lon: 76.21 },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const getWork = (slug: string) => works.find((w) => w.slug === slug);

/* ------------------------------------------------------------------ */
/* Product information follows the source repositories; no customer usage or results are claimed. */

export type ProductCapability = { title: string; body: string };

export const automotive = {
  slug: "automotive-intelligence",
  name: "VandLabs Automotive Intelligence",
  short: "Automotive Intelligence",
  status: "Web platform deployed",
  statusNote: "The dealership web app and sample showroom are deployed. Desktop installers and additional integrations are evolving; AI commentary is planned, not deployed. The product visuals use actual repository screenshots captured with synthetic test data, not live dealership records.",
  url: "https://vandlabs-automobile-intelligence.vercel.app/login",
  problemHeading: "What slows an automotive business down.",
  line: "An operating platform for automotive businesses.",
  summary:
    "Automotive Intelligence brings a dealership's inventory, enquiries, sales pipeline and follow-ups into one system, so nothing falls between the cracks and managers can see how the business is doing without assembling a report.",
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

export const organizationalIntelligence = {
  slug: "organizational-intelligence",
  name: "VandLabs Intelligence",
  short: "Organizational Intelligence",
  status: "In development",
  statusNote: "Frontend deployed on Vercel. The evidence-to-outcome workflow is implemented and tested locally; the backend is not hosted and this is not production-ready.",
  url: "https://vandlabs-intelligence.vercel.app/",
  line: "Organizational intelligence above existing business systems.",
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

export const products = [automotive, organizationalIntelligence];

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
    slug: "mypharma",
    name: "Mypharma Laboratories",
    kind: "Websites",
    state: "Redesign of mypharma.org.in",
    line: "A dermatology company's catalogue, made as clear as its formulations.",
    about: "A ground-up redesign for a Kerala dermatology company. Two product lines, prescription and cosmeceutical, are searchable by range, with a route for doctors, distributors and applicants.",
    made: ["React", "Vite", "Motion"],
    live: "https://mypharma-phi.vercel.app",
    image: shot("mypharma"),
    alt: "Mypharma Laboratories website: Dermatology formulations from Kerala, over folds of pale blue light",
    phone: shot("mypharma-phone"),
    more: [shot("mypharma-2"), shot("mypharma-3")],
    tone: { bg: "#d9e6fb", fg: "#071a3a", mute: "#3a4f76" },
  },
  {
    slug: "asian-automobiles",
    name: "Asian Automobiles",
    kind: "Websites",
    state: "Website",
    line: "A multi-brand workshop in Irinjalakuda that gets you to the right service quickly.",
    about: "A multi-page site for an independent car service centre: servicing, repairs, AC, alignment, tyres and spare parts, each leading to a call, a booking or directions.",
    made: ["Next.js", "Tailwind CSS", "Framer Motion"],
    live: "https://asian-automobiles.vercel.app",
    image: shot("asian-automobiles"),
    alt: "Asian Automobiles website: Precision for every drive, beside a lit tail lamp in a dark workshop",
    phone: shot("asian-automobiles-phone"),
    more: [shot("asian-automobiles-2"), shot("asian-automobiles-3")],
    tone: { bg: "#b9481c", fg: "#fff6ef", mute: "#ffe3d3" },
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
    slug: "loading-systems",
    name: "Loading Systems Middle East",
    kind: "Websites",
    state: "Rebuild of the UAE section, preview",
    line: "Dock levellers and industrial doors, findable in a couple of clicks.",
    about: "A rebuild of the UAE section for a loading bay manufacturer: a catalogue that works without scripts, filters by industry, and quote forms designed around a project in the Emirates.",
    made: ["Next.js", "Tailwind CSS", "Static export"],
    live: "https://loading-systems-me.vercel.app",
    image: shot("loading-systems"),
    alt: "Loading Systems website: loading bay equipment and industrial doors for UAE businesses",
    phone: shot("loading-systems-phone"),
    more: [shot("loading-systems-2"), shot("loading-systems-3")],
    tone: { bg: "#e9e7e2", fg: "#17181a", mute: "#54565a" },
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
    image: shot("automotive"),
    alt: "Dealer command centre with stock, landed capital, ageing and inventory movement, showing sample data",
  },
  {
    slug: "sales-buddy",
    name: "Sales Buddy",
    kind: "Products",
    state: "In-house product, demo mode",
    line: "A voice agent that reads your brochure, holds the sales call and books the meeting.",
    about: "It answers only from the documents you give it, says that it is an AI, checks calling hours and the do-not-call list, and hands the lead over with a transcript. It speaks English, Hinglish and Hindi.",
    made: ["Python", "Speech", "Twilio or Plivo"],
    live: "https://salesai-vert.vercel.app",
    image: shot("sales-buddy"),
    alt: "Sales Buddy call screen: the agent has booked a meeting with a sample customer",
  },
  {
    slug: "aiswarya-billing",
    name: "Aiswarya Billing",
    kind: "Products",
    state: "Business software",
    line: "Billing for a biscuit maker, designed for older operators at a busy counter.",
    about: "Invoices, customers, products, stock and GST rates for Aiswarya Food Products. Staff sign in with a PIN, a draft can be picked up again after the connection drops, and the database issues every invoice number.",
    made: ["Next.js", "Supabase PostgreSQL", "Row level security"],
    image: shot("aiswarya-billing"),
    alt: "Aiswarya Billing sign-in screen asking for a staff PIN",
    phone: shot("aiswarya-billing-phone"),
  },
  {
    slug: "money-machine",
    name: "Money Machine",
    kind: "Products",
    state: "Preview build",
    line: "Where creators and businesses agree on collaborations, affiliate work and paid promotion.",
    about: "A social platform with two sides, creators and brands: matching, messages, contracts and a record of what each partner earned.",
    made: ["Next.js", "PostgreSQL", "Stripe"],
    live: "https://money-machine-app.vercel.app",
    image: shot("money-machine"),
    alt: "Money Machine welcome screen asking whether you are a content creator or a business owner",
    phone: shot("money-machine-phone"),
  },
  {
    slug: "extrovert",
    name: "Extrovert",
    kind: "Products",
    state: "Web app",
    line: "Meet people nearby, with one account for social life and optional dating.",
    about: "Discovery, plans, matches and chat. Face and area checks are optional signals of trust, and nobody ever sees another person's exact position.",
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
    image: "/images/divisions/intelligence-tree.webp",
    alt: "A tree of glowing circuit traces growing out of a processor",
  },
  {
    slug: "vluce",
    name: "VLuce",
    kind: "Showrooms",
    state: "Dealership template",
    line: "A luxury showroom that can run alone or on our dealership platform.",
    about: "Collection search by price, brand, fuel and year, full car pages with an instalment estimate, and every enquiry tagged with where it came from.",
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
    about: "Voice first: it describes the scene, reads text aloud, and names banknotes, colours and objects.",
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
