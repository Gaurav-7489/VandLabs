# VandLabs: website

The VandLabs website, built from scratch in Next.js. It replaces the previous Framer site at www.vandlabs.com.
It is a light, editorial site (Inter and Fragment Mono, one orange accent) with real-time WebGL scenes shown in dark stage panels. Every page works without WebGL, without JavaScript
for reading, and with reduced motion.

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
  ui/                    Logo, PageHero, SectionHead, Schematics (vector fallbacks), velvet-haze (WebGL2 film backdrop)
lib/
  content.ts             the single source of truth for copy, services, work and testimonials
  contact-schema.ts      zod schema and spam checks, shared by the client and the server
  rate-limit.ts hooks.ts seo.tsx
docs/                    CONTENT-AUDIT.md, DEPLOYMENT.md
```

## Velvet Haze backdrop

`components/ui/velvet-haze.tsx` is a self-contained WebGL2 light-leak shader (React is its only import). It is
the backdrop of the home hero, every inner-page header (`PageHero`), the contact page, case-study headers, legal
pages, the 404, the closing call to action and the footer. Tunings live in `lib/haze.ts`: the component's default
light sits top left, where headlines go, so `HAZE_TEXT` moves it right and lowers exposure. Keep params as
module-level constants so the shader never restarts. With `height="auto"` the content sizes the box; content
inside is `pointer-events-none` by default, so wrap it in `pointer-events-auto` (the haze still follows the
pointer, and clicks on links and buttons are left alone). Without WebGL2 it falls back to a static gradient, and
with reduced motion it renders one still frame.

`components/ui` is the shadcn/ui components folder (`components.json`, `cn` in `lib/utils.ts`), so
`npx shadcn@latest add <component>` drops new primitives next to it.

## Editing content

All copy lives in `lib/content.ts`.

- **Case studies:** add an entry to `works`. Set `published: false` to show "Case study in preparation" and
  keep the page out of search indexing. Put images in `public/images/work/` as WebP at 1600px max width.
- **Outcomes:** list only results the client has confirmed. When `outcomes` is empty, the UI shows no
  outcomes section at all.
- **Socials:** add verified profile URLs to `site.socials`. They appear in the footer automatically.

## 3D and performance

The homepage has three scenes: the intelligence core (chapters 01–02), the capability environments (03) and
the evolving system (06). Each capability page reuses its own environment.

- Scenes load through `next/dynamic` with `ssr: false`. They mount only when WebGL is available and the scene
  is near the viewport. Rendering stops (`frameloop: "never"`) when a scene is off-screen or the tab is hidden.
- **Adaptive quality:** `AdaptiveDpr`, a `PerformanceMonitor` that lowers the DPR when frames drop, and a "low"
  mode on small screens or low-core and low-memory devices. Low mode uses fewer instances and particles, no
  post-processing and no MSAA.
- Instancing (`InstancedMesh`) for modules, nodes and data columns. Lighting comes from local `Lightformer`s,
  so no HDR files are downloaded.
- GPU resources are released when a scene unmounts. Geometries built by hand are disposed explicitly.
- With reduced motion, Lenis is off, CSS animation is disabled and scenes render on demand as still frames.
- Without WebGL, vector schematics (`components/ui/Schematics.tsx`) carry the same meaning.

## Accessibility and SEO

- Skip link, visible focus styles and semantic landmarks. The menu traps focus, closes on Escape and locks scrolling.
- Canvases sit behind real text and never capture the wheel or pointer.
- Per-page metadata and canonical URLs, Open Graph and Twitter cards, a generated OG image, `sitemap.xml`,
  `robots.txt`, and JSON-LD (`Organization`, `Service`, `CreativeWork`).

See `docs/DEPLOYMENT.md` for deployment and `docs/CONTENT-AUDIT.md` for what was migrated from the old site
and what still needs confirming.
