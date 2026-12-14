# VandLabs: website

The VandLabs website, built from scratch in Next.js. It replaces the previous Framer site at www.vandlabs.com.
VandLabs is the parent company of two products: **VandLabs Studio** (brand and digital) and
**VandLabs Automotive Intelligence** (AI, data and automation).

The site is dark ("night engineering": Geist, Geist Mono and Instrument Serif italics). Ember `#ff6a3d` marks
Studio and the brand, and ion `#5cc8ff` marks Automotive Intelligence. A single fixed WebGL particle field sits
behind every page and morphs between shapes as you scroll. Every page works without WebGL, without JavaScript
for reading, and with reduced motion.

## Experience

- **Onboarding** (`components/layout/Onboarding.tsx`): on a first visit, particles gather into the VL mark while a
  counter loads. The visitor then chooses sound on or off, and where to start (Studio, Automotive Intelligence or
  everything). It can be skipped (button or Escape), and plays once per visitor. Add `?intro` to any URL to replay it.
- **Particle field** (`components/experience/`): one draw call and seven GPU-blended shapes (cloud, mark, core,
  split, terrain, road, rings), with pointer repulsion and bloom. Sections choose a shape declaratively:
  `data-scene="road intel alpha=0.9 x=3"`. See `lib/scene.ts`.
- **Sound** (`lib/sound.ts`): interface tones synthesised with Web Audio, with nothing to download and no latency.
  Sound is off by default, and the choice is remembered.
- **Page transitions** (`components/layout/Transitions.tsx`): a column curtain on every internal link. Normal
  links still work (new tab, no JS).
- GSAP ScrollTrigger (pinned horizontal capabilities, scroll-linked steps), Lenis smooth scrolling, Motion for
  menus and the intro.

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**: design tokens live in `app/globals.css` (`@theme`)
- **three.js**, **React Three Fiber**, **Drei**, **React Three Postprocessing**, plus custom **GLSL** for the core shader
- **Lenis** smooth scrolling driven by the **GSAP** ticker. Scrolling stays natural and is never hijacked.
- **Motion** for the full-screen menu, **Lucide** for icons, **Zod** for validation
- Contact delivery goes through the **Resend** HTTP API, using server-side environment variables only

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the email settings to test the contact form
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals and TypeScript rules) |
| `npm test` | Unit tests for contact validation and rate limiting (`node --test`) |
| `npm run test:e2e` | Browser tests against the production build (see below) |
| `npm run check` | typecheck, lint, unit tests and build |

### End-to-end tests

`tests/e2e/run.mjs` starts `next start` on a free port, or uses `BASE_URL` if set. It needs Playwright with
Chromium (`npm i -D playwright && npx playwright install chromium` if you don't already have it). It checks:

- every route at desktop and mobile size: status, a single `h1`, console errors, failed requests, horizontal overflow, broken images and links without a destination
- that all internal links resolve, plus legacy redirects, the custom 404, `sitemap.xml`, `robots.txt`, the OG image and JSON-LD
- the full-screen menu: dialog role, Escape to close, and navigation
- the contact form: server validation messages, honeypot, minimum fill time, rate limiting, and **no success message unless delivery succeeds**
- the home page with WebGL disabled, and with reduced motion

Screenshots are written to `tests/e2e/screenshots/`, which is gitignored.

## Project structure

```
app/                     routes (App Router); every page's text is server-rendered
  api/contact/route.ts   validated, rate-limited contact endpoint
  sitemap.ts robots.ts opengraph-image.tsx not-found.tsx
components/
  layout/                Nav (floating bar and full-screen menu), Footer, SmoothScroll, RevealObserver
  sections/              homepage chapters 01–09 and shared page sections
  three/                 WebGL scenes, plus gate.ts (when to mount and render)
  ui/                    Logo, PageHero, SectionHead, Schematics (vector fallbacks)
lib/
  content.ts             the single source of truth for copy, services, work and testimonials
  contact-schema.ts      zod schema and spam checks, shared by the client and the server
  rate-limit.ts hooks.ts seo.tsx
docs/                    CONTENT-AUDIT.md, DEPLOYMENT.md
```

## Editing content

All copy lives in `lib/content.ts`.

- **Case studies:** add an entry to `works`. Set `published: false` to show "Case study in preparation" and
  keep the page out of search indexing. Put images in `public/images/work/` as WebP at 1600px max width.
- **Outcomes:** list only results the client has confirmed. When `outcomes` is empty, the UI shows no
  outcomes section at all.
- **Socials:** add verified profile URLs to `site.socials`. They appear in the footer automatically.

## 3D and performance

- There is one WebGL context for the whole site, loaded with `next/dynamic` (`ssr: false`) after the page renders.
  All page text is server-rendered.
- Low mode (phones, tablets, and devices with 4 or fewer cores or 4 GB or less memory) uses 9k particles instead
  of 22k, a lower DPR and no bloom.
- With reduced motion, Lenis is off, CSS animation is disabled, and the field changes shape instantly and only
  renders on demand.
- Without WebGL, the page keeps its dark design and the intro shows the vector mark.

## Accessibility and SEO

- Skip link, visible focus styles and semantic landmarks. The menu traps focus, closes on Escape and locks scrolling.
- Canvases sit behind real text and never capture the wheel or pointer.
- Per-page metadata and canonical URLs, Open Graph and Twitter cards, a generated OG image, `sitemap.xml`,
  `robots.txt`, and JSON-LD (`Organization`, `Service`, `CreativeWork`).

See `docs/DEPLOYMENT.md` for deployment and `docs/CONTENT-AUDIT.md` for what was migrated from the old site
and what still needs confirming.
