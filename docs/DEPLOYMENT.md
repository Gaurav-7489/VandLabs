# Deploying to Vercel

1. Import the GitHub repository in Vercel. The framework preset is detected as **Next.js**, so no build
   settings need to change. You need Node 20.9 or newer; Vercel's default is fine.
2. Under **Project → Settings → Environment Variables**, add these for Production (and for Preview if you
   want the form to work there):

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://www.vandlabs.com` | Canonical URLs, sitemap, OG |
| `RESEND_API_KEY` | no, legacy | `re_…` | Server-only. Never prefix it with `NEXT_PUBLIC_`. |
| `CONTACT_TO_EMAIL` | no, legacy | `hello@vandlabs.com` | Inbox that receives enquiries |
| `CONTACT_FROM_EMAIL` | no, legacy | `VandLabs Website <website@vandlabs.com>` | Must use a domain verified in Resend |
| `CONTACT_SEND_CONFIRMATION` | no | `true` | Sends the enquirer a confirmation email (best effort) |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | no | set by Vercel | Redis, see below. Server-only. |
| `NEXT_PUBLIC_GA_ID` | no | `G-XXXXXXXXXX` | Google Analytics, only for visitors who agree, see below |

3. **Enquiries** need no server settings: the visitor sends them by WhatsApp or email. The number and the address are in `lib/channels.ts`. The three email variables belong to the old endpoint `/api/contact`, which no page
   uses any more.
4. **Domain:** in Vercel, add `www.vandlabs.com` and `vandlabs.com`, redirect the apex to `www`, then update
   DNS at your registrar as Vercel instructs. Do this only after the new site has been reviewed on its
   preview URL, because switching DNS takes the Framer site offline.
5. **Legacy URLs:** `next.config.ts` redirects the old Framer slugs (`/works/bhoomi.builders`,
   `/works/simplyes.de`), plus `/thank-you`, `/work/*`, `/privacy-policy` and `/terms-and-conditions`.

## Redis: limits and cache

In Vercel, open **Storage → Create → Upstash for Redis** and connect it to the project. The variables are added by
themselves; deploy once more and it is in use. It is optional:

| | with Redis | without |
| --- | --- | --- |
| Contact form, 5 letters in 10 minutes for each visitor | counted for the whole site | counted by each server |
| Search, 60 questions a minute for each visitor | counted for the whole site | counted by each server |
| Search results | kept for 12 hours, for all servers | kept in each server's memory |
| The same letter sent twice within 10 minutes | delivered once | delivered once, if the same server gets both |

- If Redis can't be reached within 400 ms, the site goes on without it and tries again after 15 seconds
  (`lib/redis.ts`). A visitor never waits for it, and never sees an error because of it.
- Commands of the same turn travel in one request. A loop over many keys is one round trip, not one for each key.
- Addresses of visitors are only stored as a fingerprint, for as long as the counting takes.
- Results carry the version of the site in their name, so a new deployment never shows old ones.

## CDN, compression and caching

Vercel serves everything from its CDN and compresses text with Brotli; nothing has to be switched on. The site adds:

- Pages are built ahead and answered by the CDN.
- `/api/search` lets the CDN keep an answer for 12 hours (`s-maxage`, `stale-while-revalidate`). Together with Redis an
  answer is never older than a day, which is what `/privacy` says.
- Files in `/public` may be kept by a browser for a day, and shown for another week while it looks for a newer one
  (`next.config.ts`). **To replace a picture at once, give it a new name.**
- The rendered films (`/images/night`, `/images/services/shop/night`), `/textures` and `/map` are kept for a year.
  **If one of them changes, it needs a new folder or name**, or returning visitors go on seeing the old one.
- Pictures go through `next/image`, which makes WebP or AVIF in the size that is needed.

## Cookies and analytics

`lib/stored.ts` lists everything the site keeps in a browser. The question about cookies, its settings and the page
`/cookies` are written from that list. If you add something that is stored, add it there.

The old site used Google Analytics (`G-8W5LYL4KH8`). To use it again, set `NEXT_PUBLIC_GA_ID`. The question then also
offers "Statistics", the script is only loaded after a yes, a no deletes its cookies, and the policies mention it. The
answer is kept for six months. A browser that sends Global Privacy Control is not asked and counts as a no.

## Security headers

`next.config.ts` sends a Content Security Policy that lets pages load from this site only. If you add a service that
loads from somewhere else (a video, a chat, a map), add its host there, or the browser will refuse it.
`/.well-known/security.txt` says where to report a weakness; it renews its own date.

## Pre-launch checklist

- [ ] `npm run check` and `npm run test:e2e` pass
- [ ] A real message received by WhatsApp and by email
- [ ] Redis connected (optional, see above)
- [ ] Items in `docs/CONTENT-AUDIT.md` confirmed (testimonials, socials, case studies)
- [ ] Privacy policy, cookie page, terms and accessibility statement reviewed by someone qualified
- [ ] DNS switched; `https://www.vandlabs.com/sitemap.xml` submitted in Google Search Console
