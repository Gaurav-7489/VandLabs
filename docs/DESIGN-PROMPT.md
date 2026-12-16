# VandLabs design prompt for Claude Code

Work inside this Next.js repository as the designer and engineer responsible for the whole VandLabs experience. Read the current components and content, run the site, and inspect desktop and mobile screenshots before editing. Implement the changes, review the result in a browser, and fix what you find. Preserve existing work and keep deployment separate from design review.

## Creative direction

Make the connection between VandLabs Studio and VandLabs Intelligence visible. Studio shapes how a company looks and interacts with customers. Intelligence changes how it works. Give visitors a clear answer to three questions in order. What can the team build for me? Where can I see real work? How do I start a project?

Use the interlocking square frames as the signature. The hero shows separate pieces rotating into alignment around a luminous axis. Interior pages echo the same geometry in a quiet line drawing. Let real portfolio images take over in Work. Avoid interchangeable AI imagery, floating glass panels, decorative status labels, typing effects on essential copy, invented metrics, and repeated grids of generic feature cards.

## Art direction by page

- Home opens on navy with a clear white headline, an ice-blue emphasis, a plain explanation, and direct links to contact and work. Make the sculpture large enough to read as metal. Keep the first action visible before the visitor scrolls.
- Use violet for Studio, mint for Intelligence, warm peach for Work and clients, and indigo for process. Fade the light back into the same navy at section edges. Bind each section's highlights, controls and diagrams to the same accent. Check every hover, focus, active, disabled and error state.
- Keep the four capabilities keyboard and touch accessible. A pointer crossing an item must never replace a deliberate selection. Carry the chosen discipline into the detail page through the heading and the relevant illustration.
- Give Bhoomi Builders and SimplYes room to show their own identity. Preserve image proportions, gallery links and publication flags in lib/content.ts. Leave unverified outcomes out.
- Keep About readable, Contact direct and the footer quiet. Preserve the Resend endpoint, validation, rate limits, SEO, redirects, privacy and terms. Never simulate a successful enquiry.

## Motion and verification

Use the existing React Three Fiber, Drei, GSAP and Lenis setup. Animate transforms and lights with elapsed time and bounded angles. Avoid spinning through accumulated rotations when scrolling after a long pause. Pause rendering offscreen and in background tabs, resume on return, and retain an intentional still composition for reduced motion and missing WebGL. Keep text server-rendered and links usable independently of the canvas.

Use Geist for the main text and IBM Plex Mono sparingly. Inspect the site at 320, 390, 768, 1024, 1280 and 1440 pixels. Check the full width of the fixed header, long service titles, form controls, open menu, and footer. Test the full path from landing page to project to enquiry. Run npm run check and npm run test:e2e against the production build. Report the exact results, screenshots reviewed, and any remaining limitations.
