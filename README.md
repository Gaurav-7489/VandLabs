# VandLabs: website

The VandLabs website, in Next.js. It replaces the previous Framer site at www.vandlabs.com.

It is set in one typeface (Archivo, with IBM Plex Mono for figures), in black and white with one signal red. Night is
the default and the only theme. Every page has one idea that is played out as it is
scrolled, and every page can be read in full without WebGL and with reduced motion.

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**: design tokens live in `app/globals.css` (`@theme`)
- **three.js** (with **React Three Fiber** and **Drei** on the homepage and the Sales Buddy page), and plain **WebGL** and **canvas** where one shader or one drawing is enough
- **Lenis** for smooth scrolling, **GSAP ScrollTrigger** for effects tied to the scroll, **Motion** for the menus. All three
  are fetched when they are needed, not with the page
- **Lucide** for icons, **Zod** for validation on the server
- The contact letter opens WhatsApp or the visitor's mail program with a short message (`lib/enquiry.ts`); the visitor sends it. Address and numbers are in `lib/channels.ts`

## Getting started

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals and TypeScript rules) |
| `npm test` | Unit tests for contact validation, rate limits, cache and Redis, the search, the products' rules and their pictures (`node --test`) |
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
- the contact letter: what is missing, the flight, the messages for WhatsApp and email, and that **nothing is sent to a server and nothing claims to be sent**
- the legacy contact endpoint: honeypot, minimum fill time and rate limiting
- the search: from the button and from the keyboard to the page, results page by page, what happens without a connection, and the API's answers, refusals and limit
- the question about cookies: nothing is kept before a yes, yes and no look the same, and what is taken back is deleted
- every page with axe (WCAG 2.2 A and AA), and with the Tab key: whatever has the focus has to be in sight and marked
- every page with WebGL disabled, that every heading and paragraph can be read with reduced motion, and that pages stand when the code of their scenes never arrives

`ONLY="search,cookies"` runs just the parts whose names begin like that.

Screenshots are written to `tests/e2e/screenshots/`, which is gitignored.

## Project structure

```
app/                     routes (App Router); every page's text is server-rendered
  api/contact/route.ts   legacy: validated, rate-limited contact endpoint, used by no page
  api/search/route.ts    the search, a page of results at a time; cached and rate-limited
  .well-known/           security.txt
  sitemap.ts robots.ts opengraph-image.tsx not-found.tsx error.tsx global-error.tsx
components/
  layout/                Nav, Footer, smooth scrolling, scroll effects, the particle field behind every page
  search/ consent/       the search over the page, and the question about cookies
  home/                  the homepage, section by section: day/ is the street and the evening in the lamp shop, run/ the
                         ball run of the four stages, voices/ what is written with the clients' words, slides/ the clients as cards
                         that hang together, start/ the two sides a project can start from.
                         Contact.tsx (the handshake) and Guide.tsx (the arrow that leads from stop to stop) also
                         close the other pages
  works/                 /works; case/ holds the two case studies
  services/              overview/ for /services, one folder for each service page, parts/ for what they share
  divisions/             /studio and /intelligence
  about/ contact/        /about and /contact
  legal/ lost/           /privacy, /cookies, /terms and /accessibility; the 404 page and the page for errors
  products/              /products and one folder for each product's own page
  paper/                 the sheet of paper that folds into a plane (Studio, Contact, 404)
  three/                 React Three Fiber scenes, plus gate.ts (when to mount and render) and Guarded.tsx (a scene
                         that fails leaves its page standing)
  motion/ ui/ visual/    reveal helpers (CSS only), logo, breadcrumbs, toasts, drawings made of points
lib/
  content.ts             the single source of truth for copy, services, work and testimonials
  contact-schema.ts      zod schema and spam checks of the contact form; contact-options.ts holds what it offers to choose
  channels.ts            email, phone and WhatsApp, for the whole site
  enquiry.ts             the message the contact letter becomes, and its WhatsApp and email links
  search.ts              the index of the search, made from content.ts
  redis.ts cache.ts rate-limit.ts   shared by all servers if Redis is connected, else in memory
  stored.ts consent.ts   what is kept in a visitor's browser, and what they agreed to
  hooks.ts seo.tsx
  earth.ts earth-dots.ts the land of the globe as dots
  chain.ts               the arithmetic of the client slides
  scene.ts               playScene: one scroll scene that eases, sleeps off screen and respects reduced motion;
                         onWay: tells an element how far it has come up the screen
  gsap.ts                fetches GSAP when the first effect that uses it comes near
  gl.ts house.ts pen.ts  one-shader pictures, the house of Bhoomi Builders, pen lines
  contexts.ts            counts the 3D canvases of a page and gives back the ones that are far away
  pictures.ts            unpacks pictures beside the page, not while somebody scrolls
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
| Home | the Earth is made of dots, and the dots become the mark; a plane carries what Studio makes to Intelligence; one customer meets five services in one evening; a decision waits for a person; one ball runs through four stages; two streets share one day; what clients said is written on what they do |
| Work | a ring of real screens; every website in its own colors |
| Bhoomi Builders | the house is drawn, then built; the site as a building with floors |
| SimplYes | loose papers are sorted into one case |
| Services | one small shop, built up by five services; the sixth, Search and Discovery, has a page of its own without a scene |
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
| Cookies, Accessibility | a cookie that is eaten while reading; the name in braille, whose dots rise |
| 404, error | a paper plane that is still looking for the page; the o that dropped out of "broke" |

How they stay light:

- A page downloads its own scripts and styles only. Its scenes are handed the words they show by the server, so
  `lib/content.ts` never reaches the browser. The menus, the search and the question about cookies are fetched when they are
  about to be used (`components/ui/Part.tsx`); if one doesn't arrive, the page stands and says so.
- Scenes load on their own, only where WebGL is available and only near the screen. They stop drawing off screen, in a
  hidden tab and as soon as nothing moves.
- `lib/scene.ts` eases every scene toward the scroll position and limits its speed, so a hard flick is shown as a quick
  movement and not as a jump.
- Pixel ratio, particle counts and shadows are lowered on small screens and modest devices.
- Geometry is made in code, and light comes from local shapes, so there are no model or HDR files to download. The
  shop table on the brand page, the pictures of the car and the street on the homepage are rendered beforehand
  (`scripts/render/`). The camera's way to the lamp shop is 58 small pictures, wide or upright, of which only the nine
  around the current place are kept unpacked (`lib/frames.ts`).
- A phone draws 3D in at most eight canvases at a time and empties the oldest without asking. `lib/contexts.ts` keeps
  count, lets the scene that is farthest away go first, and sets it up again when the visitor returns to it. The same
  happens when the browser takes a canvas away by itself, as after a long sleep.
- Without WebGL, each scene shows a still drawing or its words alone. With reduced motion nothing plays, scrolling is
  the browser's own, and every section stands finished.

## Interaction and detail system

- **One theme, night.** The site has no light theme and no switch. Colors are tokens in `app/globals.css`.
- **Particle field** (`components/layout/SectionScene.tsx`): one field behind every page that never restarts. A section
  asks it for a formation with `data-scene`, and sets its strength with `data-ambient` (0 where a scene has the screen).
- **Scroll effects** (`components/layout/ScrollFx.tsx`): `data-words`, `data-zoom`, `data-grow`, `data-drift` and others
  are set in the markup and read in one place. `RevealObserver.tsx` tells `data-reveal` and the parts from
  `components/motion` when they are in sight; how they arrive is written in `app/globals.css`.
- **Guide** (`components/home/Guide.tsx`): the arrow at the lower right leads to the next stop of a page, so nobody has
  to scroll through a scene to get past it.
- **Welcome** (`components/layout/Welcome.tsx`): plays once per visit on the homepage, and can be skipped. Its letters open left to right; the 3D scenes behind it are set up only after that (`useAfterWelcome`), so they never interrupt a movement.
- **From a service to the form**: what a visitor marks under "Does this sound familiar?" is carried to the contact form
  (`lib/said.ts`) and begins the message.
- **Ink** (`components/layout/InkRipple.tsx`): `.btn` fills with ink from the pointer position.
- **Search** (`components/search/`): opens from the bar, with `/` or with Ctrl/⌘ K, and is only downloaded when it is
  about to be used. The red ball hops along while someone types, and marks the result that is chosen.
- **Cookies** (`components/consent/`): asked once, after the welcome. The red ball is the cookie: a yes eats it, a no lets
  it roll away.
- **Toasts** (`components/ui/Toaster.tsx`): copying the email address, a saved choice about cookies, and a connection
  that is lost or back.
- **Previews:** every page has its own Open Graph / Twitter card generated by `opengraph-image.tsx`
  (`lib/og.tsx`), wired through `pageMetadata({ ownImage: true })` in `lib/seo.tsx`.
- **The globe** (`components/three/Earth.tsx`, `Dots.tsx`): its land is dots, brighter where more lights burn at night and
  blue along the coasts, and a white tag points at each place. `scripts/globe/dots.py` reads them from two maps (`public/textures/`) and writes `lib/earth-dots.ts`, about 5 KB on the way
  to a visitor. A new place in `reach` (`lib/content.ts`) gets its point, its name and its route by itself; then take the
  still picture again (`scripts/globe/still.mjs`), which is shown where nothing moves or 3D can't be drawn.
- **Client slides** (`components/home/slides/ClientSlides.tsx`): sentences out of `testimonials` and what was made out of
  `works`, in the order of `PLAN`. They need at least five cards. No quote is written there: a slide without a client's
  own words says "What we made".
- **Rendered pictures** (`scripts/render/`): `street.py` and `lamp.py` make the street of the homepage at five hours,
  the way to the shop and its lamps (Blender's Python module). `street.py` also writes where the sign, the lamp and the
  screen stand in each picture (`components/home/day/shots.ts`), so that text and pictures meet.
  `scripts/render-images.mjs` made `public/images/disciplines/`, which the pages do not show at present.

## Accessibility and SEO

- Skip link, visible focus styles and semantic landmarks. The menu traps focus, closes on Escape and locks scrolling.
- Something in a scene that is reached with the Tab key before its time brings the scene to where it can be seen
  (`data-seen`, read by `playScene`).
- Canvases sit behind real text and never capture the wheel or pointer.
- Per-page metadata and canonical URLs, Open Graph and Twitter cards, a generated OG image, `sitemap.xml`,
  `robots.txt`, and JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `Service`, `FAQPage`,
  `SoftwareApplication`, `CreativeWork`).

See `docs/DEPLOYMENT.md` for deployment and `docs/CONTENT-AUDIT.md` for what was migrated from the old site
and what still needs confirming.
