# Deploying to Vercel

1. Import the GitHub repository in Vercel. The framework preset is detected as **Next.js**, so no build
   settings need to change. You need Node 20.9 or newer; Vercel's default is fine.
2. Under **Project → Settings → Environment Variables**, add these for Production (and for Preview if you
   want the form to work there):

| Variable | Required | Example | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://www.vandlabs.com` | Canonical URLs, sitemap, OG |
| `RESEND_API_KEY` | yes, for the form | `re_…` | Server-only. Never prefix it with `NEXT_PUBLIC_`. |
| `CONTACT_TO_EMAIL` | yes, for the form | `hello@vandlabs.com` | Inbox that receives enquiries |
| `CONTACT_FROM_EMAIL` | yes, for the form | `VandLabs Website <website@vandlabs.com>` | Must use a domain verified in Resend |
| `CONTACT_SEND_CONFIRMATION` | no | `true` | Sends the enquirer a confirmation email (best effort) |

3. **Email domain:** in Resend, add and verify `vandlabs.com` (SPF and DKIM DNS records) before going live.
   Until the three email variables are set, the form returns a clear "temporarily unavailable, email us"
   message. It never shows a fake success.
4. **Domain:** in Vercel, add `www.vandlabs.com` and `vandlabs.com`, redirect the apex to `www`, then update
   DNS at your registrar as Vercel instructs. Do this only after the new site has been reviewed on its
   preview URL, because switching DNS takes the Framer site offline.
5. **Legacy URLs:** `next.config.ts` redirects the old Framer slugs (`/works/bhoomi.builders`,
   `/works/simplyes.de`), plus `/thank-you`, `/work/*`, `/privacy-policy` and `/terms-and-conditions`.

## Rate limiting note

The contact endpoint keeps an in-memory limit of 5 requests per 10 minutes per IP. On serverless platforms
that counter lives in each instance, which is enough to blunt casual abuse. For stricter guarantees, back
`lib/rate-limit.ts` with a shared store (for example Upstash Redis or Vercel KV) or turn on the Vercel
Firewall rate-limit rules. The honeypot and minimum fill time checks apply on every instance.

## Analytics

The old site used Google Analytics (`G-8W5LYL4KH8`). It is not included, so the new site sets no cookies.
If you want analytics, add Vercel Web Analytics, which is cookieless, or GA with a consent banner. Update
`/privacy` to match.

## Pre-launch checklist

- [ ] `npm run check` and `npm run test:e2e` pass
- [ ] Email variables set, and a real enquiry received end to end
- [ ] Items in `docs/CONTENT-AUDIT.md` confirmed (testimonials, socials, case studies)
- [ ] Privacy policy and terms reviewed by someone qualified
- [ ] DNS switched; `https://www.vandlabs.com/sitemap.xml` submitted in Google Search Console
