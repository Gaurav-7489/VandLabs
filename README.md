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
| `npm test` | Unit tests for contact validation, rate limiting, the products' rules and their pictures (`node --test`) |
| `npm run test:e2e` | Browser tests against the production build (see below) |
| `npm run check` | typecheck, lint, unit tests and build |

### End-to-end tests

`tests/e2e/run.mjs` starts `next start` on a free port, or uses `BASE_URL` if set. It needs Playwright with
Chromium (`npm i -D playwright && npx playwright install chromium` if you don't already have it). It checks:

- every route at desktop and mobile size: status, a single `h1`, console errors, failed requests, horizontal overflow, broken images and links without a destination
- that all internal links resolve, plus legacy redirects, the custom 404, `sitemap.xml`, `robots.txt`, the OG image and JSON-LD
- the full-screen menu: dialog role, Escape to close, and navigation
- the product pages: every way in, and the parts a visitor can try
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
  products/              /products and one folder for each product's own page
  three/                 WebGL scenes, plus gate.ts (when to mount and render)
  ui/                    Logo, PageHero, SectionHead, Schematics (vector fallbacks)
lib/
  content.ts             the single source of truth for copy, services, work and testimonials
  contact-schema.ts      zod schema and spam checks, shared by the client and the server
  rate-limit.ts hooks.ts seo.tsx
  scene.ts               playScene: one scroll scene that eases, sleeps off screen and respects reduced motion
  products-*.ts          the three products' own rules, for the parts a visitor can try
docs/                    CONTENT-AUDIT.md, DEPLOYMENT.md, PRODUCT-VISUALS.md (sources of every product picture)
```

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

## Interaction and detail system

These layers sit on top of the navy chapter system and the globe flight; none of them replace it.

- **Day / night wipe** (`components/layout/ThemeToggle.tsx`): night is the default. The toggle adds
  `html.light` inside a View Transition and reveals it with a growing circle from the button. The choice is
  stored as `vl-theme`. The contact chapter, the clients chapter and the process stage stay dark in day mode
  so the particle hands keep their additive glow.
- **Section scenes** (`components/layout/SectionScene.tsx`): one persistent particle field behind every
  page, mounted in the root layout so it survives navigation. Each section gives the particles its own
  formation: Studio a twisting ribbon, Intelligence a neural network with travelling signals, Services nine
  modules rotating into place, Work a carousel of project frames, About a core held by three orbits, Contact
  a signal wave above the form, Privacy and Terms lines of a document. On a route change every particle
  springs, staggered, from the old formation into the new one. Hidden on the homepage (the globe owns it),
  dimmed on case-study and service detail pages, faded out as you scroll past the hero, still with reduced
  motion. Add a section by adding a formation to `F` and a case to `sceneFor`.
- **Camera reel** (`components/sections/Capabilities.tsx`): on wide screens the "What we do" chapter pins
  and scrolling rolls a film strip (sprocket rails, viewfinder gate, timecode) frame by frame, two frames per
  discipline, each holding in the gate before the film advances. Selecting a discipline rolls to it.
- **Discipline imagery** (`public/images/disciplines/`): rendered by `node scripts/render-images.mjs` from
  the three.js studio in `scripts/render/studio.html`. To swap in AI-generated images, use the prompts in
  `scripts/render/PROMPTS.md` and keep the file names.
- **Globe pacing:** the globe flight is 3.2 screens tall and, inside it only, each wheel step travels half as
  far with a longer ease, so the flight takes its time. The opening "VandLabs" intro plays on a visitor's
  first ever visit only (`localStorage` key `vl-intro`).
- **Ink ripple** (`components/layout/InkRipple.tsx`): `.btn` fills with ink from the pointer position.
- **Story scroll** (`components/sections/Process.tsx`): the step in view is lit, the rest recede, and the
  stage counts with the **odometer** (`components/ui/Odometer.tsx`).
- **Text decode** (`components/ui/Scramble.tsx`): nav labels re-decode on hover at 30 fps.
- **Toast stack and checkmark draw** (`components/ui/Toaster.tsx`, `ContactForm.tsx`): copying the email
  confirms in a stacked toast; a sent enquiry draws its check.
- **Details:** one hue per chapter in OKLCH (neutrals, lines, glows), shadows tinted from the chapter ink,
  eased gradients, slashed zeros and tabular figures in mono text, hanging quote marks, highlights that
  draw in behind key words, the focus ring kept on every control, buttons kept on one line, `svh` for full
  screens, no horizontal scroll, no text under 12px or below weight 500 at small sizes.
- **Previews:** every page has its own Open Graph / Twitter card generated by `opengraph-image.tsx`
  (`lib/og.tsx`), wired through `pageMetadata({ ownImage: true })` in `lib/seo.tsx`.

## Accessibility and SEO

- Skip link, visible focus styles and semantic landmarks. The menu traps focus, closes on Escape and locks scrolling.
- Canvases sit behind real text and never capture the wheel or pointer.
- Per-page metadata and canonical URLs, Open Graph and Twitter cards, a generated OG image, `sitemap.xml`,
  `robots.txt`, and JSON-LD (`Organization`, `Service`, `CreativeWork`).

See `docs/DEPLOYMENT.md` for deployment and `docs/CONTENT-AUDIT.md` for what was migrated from the old site
and what still needs confirming.
