# VandLabs: website

The VandLabs website, in Next.js. It replaces the previous Framer site at www.vandlabs.com.

It is set in one typeface (Archivo, with IBM Plex Mono for figures), in black and white with one signal red. Night is
the default and day has a version of its own, not an inversion. Every page has one idea that is played out as it is
scrolled, and every page can be read in full without WebGL and with reduced motion.

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**: design tokens live in `app/globals.css` (`@theme`)
- **three.js** (with **React Three Fiber** and **Drei** on the homepage and the Sales Buddy page), and plain **WebGL** and **canvas** where one shader or one drawing is enough
- **Lenis** smooth scrolling driven by the **GSAP** ticker, **ScrollTrigger** for effects tied to the scroll
- **Motion** for the menu and page changes, **Lucide** for icons, **Zod** for validation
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
- the homepage: the plane that lights the tree, the five services from the keyboard, the product's screens, the decision that waits for a person, the two clocks, and the clients' words
- the product pages: every way in, and the parts a visitor can try
- the service pages: the parts a visitor can try, and that what is marked there begins the first message
- the contact form: server validation messages, honeypot, minimum fill time, rate limiting, and **no success message unless delivery succeeds**
- every page with WebGL disabled, and that every heading and paragraph can be read with reduced motion

Screenshots are written to `tests/e2e/screenshots/`, which is gitignored.

## Project structure

```
app/                     routes (App Router); every page's text is server-rendered
  api/contact/route.ts   validated, rate-limited contact endpoint
  sitemap.ts robots.ts opengraph-image.tsx not-found.tsx
components/
  layout/                Nav, Footer, theme switch, smooth scrolling, scroll effects, the particle field behind every page
  home/                  the homepage, section by section: day/ is the street and the evening in the lamp shop, run/ the
                         ball run of the four stages, voices/ what is written with the clients' words.
                         Contact.tsx (the handshake) and Guide.tsx (the arrow that leads from stop to stop) also
                         close the other pages
  works/                 /works; case/ holds the two case studies
  services/              overview/ for /services, one folder for each service page, parts/ for what they share
  divisions/             /studio and /intelligence
  about/ contact/        /about and /contact
  legal/ lost/           /privacy and /terms, and the 404 page
  products/              /products and one folder for each product's own page
  paper/                 the sheet of paper that folds into a plane (Studio, Contact, 404)
  three/                 React Three Fiber scenes, plus gate.ts (when to mount and render)
  motion/ ui/ visual/    reveal helpers, logo, breadcrumbs, toasts, drawings made of points
lib/
  content.ts             the single source of truth for copy, services, work and testimonials
  contact-schema.ts      zod schema and spam checks, shared by the client and the server
  rate-limit.ts hooks.ts seo.tsx
  scene.ts               playScene: one scroll scene that eases, sleeps off screen and respects reduced motion;
                         onWay: tells an element how far it has come up the screen
  gl.ts house.ts pen.ts  one-shader pictures, the house of Bhoomi Builders, pen lines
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

## Scenes and performance

One idea to a page. Each scene is a section that holds the screen while it is scrolled through:

| Page | Its idea |
| --- | --- |
| Home | the lights of the Earth become the mark; a plane carries what Studio makes to Intelligence; one customer meets five services in one evening; a decision waits for a person; one ball runs through four stages; two streets share one day; what clients said is written on what they do |
| Work | a ring of real screens; every website in its own colors |
| Bhoomi Builders | the house is drawn, then built; the site as a building with floors |
| SimplYes | loose papers are sorted into one case |
| Services | one small shop, built up by five services |
| Brand identity | a table of printed things under one mark; the visitor's own name on them |
| Websites | a page taken apart into four layers; a page to pull, rewrite and compare |
| Custom software | an order that travels through notes and sheets, then through one tool |
| AI and automation | a message that is read, understood and prepared, and the person who decides |
| Data and BI | sixty marbles counted three ways, then once, properly |
| Studio | one sheet of paper that is printed and folds into a plane |
| Intelligence | a tree of light whose leaves are records |
| Products | the three products as places; each product has a page with its real screens |
| About | loose pieces that line up when seen from one place |
| Contact | a letter that is written, folds itself and flies; then what happens on our desk |
| Privacy, Terms | a letter that is covered line by line; a paragraph sign that fills while reading |
| 404 | a paper plane that is still looking for the page |

How they stay light:

- Scenes load on their own, only where WebGL is available and only near the screen. They stop drawing off screen, in a
  hidden tab and as soon as nothing moves.
- `lib/scene.ts` eases every scene toward the scroll position and limits its speed, so a hard flick is shown as a quick
  movement and not as a jump.
- Pixel ratio, particle counts and shadows are lowered on small screens and modest devices.
- Geometry is made in code, and light comes from local shapes, so there are no model or HDR files to download. The
  shop table on the brand page, the pictures of the car and the street on the homepage are rendered beforehand
  (`scripts/render/`). The camera's way to the lamp shop is 58 small pictures, wide or upright, of which only the nine
  around the current place are kept unpacked (`lib/frames.ts`).
- Without WebGL, each scene shows a still drawing or its words alone. With reduced motion nothing plays, scrolling is
  the browser's own, and every section stands finished.

## Interaction and detail system

- **Day / night** (`components/layout/ThemeToggle.tsx`): the toggle adds `html.light` inside a View Transition and
  reveals it with a growing circle from the button. The choice is stored as `vl-theme`. Colors are tokens in
  `app/globals.css`; scenes listen for the class and repaint.
- **Particle field** (`components/layout/SectionScene.tsx`): one field behind every page that never restarts. A section
  asks it for a formation with `data-scene`, and sets its strength with `data-ambient` (0 where a scene has the screen).
- **Scroll effects** (`components/layout/ScrollFx.tsx`): `data-words`, `data-zoom`, `data-grow`, `data-drift` and others
  are set in the markup and read in one place. `RevealObserver.tsx` does the same for `data-reveal`.
- **Guide** (`components/home/Guide.tsx`): the arrow at the lower right leads to the next stop of a page, so nobody has
  to scroll through a scene to get past it.
- **Welcome** (`components/layout/Welcome.tsx`): plays once per visit on the homepage, and can be skipped.
- **From a service to the form**: what a visitor marks under "Does this sound familiar?" is carried to the contact form
  (`lib/said.ts`) and begins the message.
- **Ink** (`components/layout/InkRipple.tsx`): `.btn` fills with ink from the pointer position.
- **Toasts** (`components/ui/Toaster.tsx`): copying the email address is confirmed.
- **Previews:** every page has its own Open Graph / Twitter card generated by `opengraph-image.tsx`
  (`lib/og.tsx`), wired through `pageMetadata({ ownImage: true })` in `lib/seo.tsx`.
- **Rendered pictures** (`scripts/render/`): `street.py` and `lamp.py` make the street of the homepage at five hours,
  the way to the shop and its lamps (Blender's Python module). `street.py` also writes where the sign, the lamp and the
  screen stand in each picture (`components/home/day/shots.ts`), so that text and pictures meet.
  `scripts/render-images.mjs` made `public/images/disciplines/`, which the pages do not show at present.

## Accessibility and SEO

- Skip link, visible focus styles and semantic landmarks. The menu traps focus, closes on Escape and locks scrolling.
- Canvases sit behind real text and never capture the wheel or pointer.
- Per-page metadata and canonical URLs, Open Graph and Twitter cards, a generated OG image, `sitemap.xml`,
  `robots.txt`, and JSON-LD (`Organization`, `Service`, `CreativeWork`).

See `docs/DEPLOYMENT.md` for deployment and `docs/CONTENT-AUDIT.md` for what was migrated from the old site
and what still needs confirming.
