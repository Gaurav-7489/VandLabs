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
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.vandlabs.com").replace(/\/$/, ""),
  email: "hello@vandlabs.com",
  location: "Wyoming, United States",
  tagline: "Building systems that think. Adapt. Engineer the future.",
  description:
    "VandLabs combines strategy, design, engineering and artificial intelligence to create digital ecosystems that move businesses forward. Two products, one vision: VandLabs Studio and VandLabs Automotive Intelligence.",
  // Only verified profiles go here. The previous site linked to generic platform
  // homepages (instagram.com, linkedin.com, x.com), which are not real profiles,
  // so they are intentionally omitted until the real handles are confirmed.
  socials: [] as { label: string; href: string }[],
} as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "Studio", href: "/studio" },
  { label: "Automotive Intelligence", href: "/intelligence" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/works" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export type Division = "studio" | "intelligence";

export type Service = {
  slug: string;
  index: string;
  title: string;
  short: string;
  division: Division;
  intro: string;
  /** The operational problem this capability addresses */
  problem: string;
  approach: string[];
  deliverables: string[];
  /** Short label for the 3D environment and what it represents */
  environment: { label: string; meaning: string };
};

export const services: Service[] = [
  {
    slug: "visual-branding",
    index: "01",
    title: "Visual Branding",
    short: "Identity systems engineered for clarity and trust.",
    division: "studio",
    intro:
      "A brand is the system people use to understand you before they ever speak to you. We build identities as structured systems: geometry, typography, colour and voice that hold together across every touchpoint.",
    problem:
      "Businesses grow faster when people understand them instantly. Inconsistent identities create friction, erode trust and make every new channel harder to launch.",
    approach: [
      "Brand discovery anchored in business objectives and market position",
      "Identity architecture: mark, typography, colour and grid as one system",
      "Voice, tone and art direction aligned with how customers decide",
      "Guidelines built to scale across digital, print and environment",
    ],
    deliverables: [
      "Brand strategy & positioning",
      "Logo & mark system",
      "Typography & colour systems",
      "Art direction",
      "Brand guidelines",
    ],
    environment: {
      label: "Construction geometry",
      meaning: "Concentric rings and grid lines resolve into a mark: identity as engineered structure, not decoration.",
    },
  },
  {
    slug: "web-design-development",
    index: "02",
    title: "Website Design & Development",
    short: "High-performance digital experiences built to convert.",
    division: "studio",
    intro:
      "Your website is your most visible operating system. We design and engineer platforms that communicate credibility, guide decisions and stay maintainable as the business evolves.",
    problem:
      "Outdated websites fail to communicate credibility, bury important information and become expensive to change. Growth stalls behind a static presence.",
    approach: [
      "Information architecture and user journeys defined before visuals",
      "Interface design systems with motion and interaction built in",
      "Engineering for performance, accessibility and search visibility",
      "Scalable CMS so teams publish without developer bottlenecks",
    ],
    deliverables: [
      "UX strategy & information architecture",
      "Interface & interaction design",
      "Front-end & WebGL engineering",
      "CMS architecture",
      "Performance & SEO foundations",
    ],
    environment: {
      label: "Layered interface planes",
      meaning: "Stacked translucent layers separate into structure, content and interaction: the architecture beneath the surface.",
    },
  },
  {
    slug: "ai-automation",
    index: "03",
    title: "AI Engineering & Automation",
    short: "Intelligent workflows that remove operational drag.",
    division: "intelligence",
    intro:
      "Every organization has untapped potential hidden within its operations. We identify where intelligence and automation create leverage, then engineer systems that work reliably inside real processes.",
    problem:
      "Manual, repetitive processes consume skilled time, introduce errors and slow decisions. Most AI initiatives fail because they start with tools instead of operations.",
    approach: [
      "Operational audit to locate high-value automation opportunities",
      "Workflow design with humans in the loop where judgement matters",
      "AI agents, assistants and integrations engineered for reliability",
      "Monitoring and iteration after launch",
    ],
    deliverables: [
      "Automation opportunity assessment",
      "AI assistants & agents",
      "Workflow automation",
      "System integrations",
      "Ongoing optimization",
    ],
    environment: {
      label: "Neural signal network",
      meaning: "Nodes pass signals along weighted paths: decisions moving through a system without manual hand-offs.",
    },
  },
  {
    slug: "data-intelligence",
    index: "04",
    title: "Data & Intelligence",
    short: "Infrastructure that turns data into decisions.",
    division: "intelligence",
    intro:
      "Decisions are only as good as the information behind them. We design the data infrastructure, dashboards and connected systems that give organizations a clear, current view of how they operate.",
    problem:
      "Data trapped across disconnected tools leads to slow reporting, conflicting numbers and decisions made on instinct rather than evidence.",
    approach: [
      "Map data sources, flows and the decisions they should inform",
      "Design a connected data foundation across enterprise systems",
      "Build business intelligence views around real questions",
      "Establish governance so data stays trustworthy as you scale",
    ],
    deliverables: [
      "Data infrastructure design",
      "Business intelligence dashboards",
      "Connected enterprise systems",
      "Reporting automation",
      "Data governance",
    ],
    environment: {
      label: "Data terrain",
      meaning: "A field of columns rises and settles as values change: raw records becoming a readable landscape.",
    },
  },
  {
    slug: "digital-products",
    index: "05",
    title: "Digital Products & Software Systems",
    short: "Software engineered to be maintained, not just launched.",
    division: "studio",
    intro:
      "Some businesses need more than a website: a product, a portal or an internal tool that customers or teams use every day. We design and engineer software as modular systems, so each part can change without breaking the rest.",
    problem:
      "Products built as one-off projects become fragile. Every new feature takes longer than the last, and the people who built the system become its only guardians.",
    approach: [
      "Product definition around the users, roles and decisions the software must support",
      "Modular architecture with clear boundaries between interface, logic and data",
      "Engineering standards for testing, deployment and documentation from day one",
      "Handover and iteration plans so your team can own and extend the system",
    ],
    deliverables: [
      "Product strategy & scoping",
      "Interface design systems",
      "Full-stack software engineering",
      "Internal tools & customer portals",
      "Maintenance & technical roadmap",
    ],
    environment: {
      label: "Modular system blocks",
      meaning: "Independent modules sit in one architecture. One is extracted and connected: change a part without rebuilding the whole.",
    },
  },
];

export const divisions = {
  studio: {
    slug: "studio",
    href: "/studio",
    name: "VandLabs Studio",
    short: "Studio",
    kicker: "Product 01 — Brand & digital",
    line: "How businesses present themselves and interact with customers.",
    headline: "Brands and websites people trust on sight.",
    body:
      "Digital experiences, visual branding, website development, product design and software engineering. Studio shapes how people see you and builds the interfaces they use to understand and choose you.",
    disciplines: [
      "Digital experiences",
      "Visual branding",
      "Website development",
      "Product design",
      "Software engineering",
    ],
    steps: [
      { title: "Listen", body: "We learn the business, the customer and what has to change." },
      { title: "Shape", body: "Identity, structure and journeys defined before a single screen." },
      { title: "Craft", body: "Design and engineering built together, with motion from the start." },
      { title: "Grow", body: "Launch, measure, refine. The system keeps getting better." },
    ],
  },
  intelligence: {
    slug: "intelligence",
    href: "/intelligence",
    name: "VandLabs Automotive Intelligence",
    short: "Automotive Intelligence",
    kicker: "Product 02 — AI, data & automation",
    line: "How automotive businesses operate, understand their data and automate decisions.",
    headline: "Intelligence that keeps automotive operations moving.",
    body:
      "Artificial intelligence, business intelligence, intelligent automation, data infrastructure and connected enterprise systems, applied to automotive operations. Automotive Intelligence improves how the business runs behind the interface.",
    disciplines: [
      "Artificial intelligence",
      "Business intelligence",
      "Intelligent automation",
      "Data infrastructure",
      "Connected enterprise systems",
    ],
    steps: [
      { title: "Connect", body: "Bring scattered systems and records into one trusted foundation." },
      { title: "Understand", body: "Turn raw data into clear views built around real questions." },
      { title: "Automate", body: "Remove manual hand-offs, with people in the loop where judgement matters." },
      { title: "Improve", body: "Monitor, learn and refine as the operation changes." },
    ],
  },
} as const;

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
    body: "We immerse ourselves in your business to uncover objectives, operational constraints, market positioning, customer behavior, and growth opportunities. Before designing anything, we define what success actually means.",
    state: "Signals gathered",
    short: "We learn your business, customers and goals before we design anything.",
  },
  {
    index: "02",
    title: "Architect",
    body: "We translate strategy into a complete digital blueprint: information architecture, user journeys, interaction systems, visual language, AI opportunities, and technical foundations, ensuring every decision serves a measurable business objective.",
    state: "Blueprint defined",
    short: "We plan the structure, user journeys and technology behind the experience.",
  },
  {
    index: "03",
    title: "Build",
    body: "Our multidisciplinary team transforms the blueprint into a high-performance digital experience using modern engineering, premium design systems, intelligent automation, and rigorous quality assurance.",
    state: "System assembled",
    short: "Design and engineering come together in a fast, reliable product.",
  },
  {
    index: "04",
    title: "Scale",
    body: "Launch is the beginning, not the finish line. We continuously optimize performance, refine user experience, introduce automation, and evolve the platform as your business grows.",
    state: "System replicated",
    short: "After launch we measure, refine and automate as your business grows.",
  },
];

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
  {
    title: "Observe",
    short: "We study the business, its customers and its systems before deciding anything.",
    body: "We begin long before the first interface is designed. Every engagement starts with observation. We study the business, operations, customer behavior, communication, and digital infrastructure to understand how every part contributes to the whole before making a single creative decision.",
  },
  {
    title: "Define",
    short: "We map journeys, structure and requirements into one plan.",
    body: "With that foundation established, we define the system behind the experience. User journeys, information architecture, operational workflows, and technical requirements are organized into a scalable framework that guides every design and engineering decision.",
  },
  {
    title: "Design",
    short: "Every screen and interaction is designed to be clear and build trust.",
    body: "Design then becomes the visible expression of that structure. Every layout, interaction, animation, and visual element is created to communicate clarity, build trust, and function as part of one connected ecosystem rather than isolated screens.",
  },
  {
    title: "Engineer",
    short: "We build it fast, accessible and easy to maintain.",
    body: "Engineering transforms that vision into a resilient digital product through scalable architecture, performance optimization, accessibility, and maintainable systems built to evolve alongside the business.",
  },
  {
    title: "Evolve",
    short: "After launch we measure and keep improving.",
    body: "The work continues after launch through continuous refinement, measurement, and iteration, ensuring every digital experience grows with the organization instead of becoming obsolete.",
  },
];

export const principles = [
  "Every project starts with listening. The screens come later.",
  "Behind every polished interface are hundreds of small decisions no one will ever notice.",
  "Our process isn't built around speed. It's built around getting it right.",
  "We believe businesses grow faster when people understand them instantly.",
  "Technology changes quickly. Clear thinking doesn't.",
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const getWork = (slug: string) => works.find((w) => w.slug === slug);
