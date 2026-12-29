# Content audit: www.vandlabs.com (Framer) → new site

The old site was audited through the Framer project **"VandLabs Studio"**, which is published to
www.vandlabs.com. The live domain could not be reached from the build environment. Two other Framer projects
in the workspace are unrelated templates (a real-estate template, and a portfolio template published at
`vandlabs.framer.website`) and were not used.

## Migrated

| Item | Source | Notes |
| --- | --- | --- |
| Logo: "VANDLABS" wordmark and brushed-metal VL mark | Framer assets | The mark was traced to SVG (`components/ui/Logo.tsx`); PNG icons are generated in `public/brand/` |
| Bhoomi Builders case study: copy and 9 images | CMS "Works" | Images converted to WebP (max 1600px) |
| SimplYes case study: copy and 8 images | CMS "Works" | One unrelated stage photo was excluded |
| Process (Understand, Architect, Build, Scale) | Home / About | Copy kept |
| Principles and "how we work" copy | About | Copy kept |
| Testimonials: Vishnu K Salim (Bhoomi Builders) and Vishnu Rajesh (SimplYes) | Home | See "needs confirmation" |
| Email `hello@vandlabs.com`, location | Footer | The old site said Wyoming; the location is now "Newark, Delaware, United States" (`site.location` and `reach` in `lib/content.ts`) |
| Contact form fields (name, email, budget, service, message) | Contact | Company field added; it is optional |

## Excluded on purpose

| Item | Reason |
| --- | --- |
| Six works items (Chroma Syntax, Epoch 00, Submerged, Neo-Genesis, Kinetic Pulse, Aetheris Shell) | Template filler, not VandLabs projects |
| Awards (Awwwards, FWA, Red Dot, CSS Design Awards) | Could not be verified, and appear to come from the template |
| Statistics (99.8%, −40%, +160%) | Could not be verified, and appear to come from the template |
| "2.5x increase in engagement velocity" in the SimplYes testimonial | Unverifiable number, so it was removed from the quote |
| Social links | The old site pointed at platform homepages (instagram.com, linkedin.com, x.com), not real profiles |
| WhatsApp number | The displayed number (+91 79073 80419) doesn't match the link target (+91 79073 90419). The displayed one is shown on /contact as the phone number. WhatsApp goes to +49 1521 6627596, as given by VandLabs (`lib/channels.ts`) |
| Stock avatar photos next to testimonials | Not real client photos |
| `contact@horizons.studio` mailto | Template leftover |
| Google Analytics | Not added without a consent decision (see DEPLOYMENT.md) |

## Needs confirmation before launch

1. **Testimonials.** Confirm both quotes and attributions with Bhoomi Builders and SimplYes, and get
   permission to publish them. Note that the SimplYes quote has been shortened.
2. **Client names and imagery.** Confirm permission to show the Bhoomi Builders and SimplYes names and
   project images.
3. **VandLabs Automotive Intelligence.** The old site has no case-study content
   for it. It is listed as "Case study in preparation" and excluded from search indexing and the sitemap.
   Supply the copy, images, services, challenge, solution, technologies and any client-confirmed outcomes,
   then set `published: true` in `lib/content.ts`.
4. **Outcomes.** No case study shows outcomes yet, because none were verified. Add only figures the client
   has confirmed.
5. **Social profiles.** Supply the real LinkedIn, Instagram and X URLs, if they exist.
6. **Phone number.** Confirm that +91 79073 80419 is the one to show for calls.
7. **Client logos.** None were found as standalone assets, so client names are set as text. Supply vector
   logos, with permission, if you want logos instead.
8. **Design references.** The brief mentioned four reference images, but none were attached. The art
   direction follows the written brief.
9. **Legal pages.** `/privacy` and `/terms` are reasonable starting points, not legal advice. Have them
   reviewed.

## Projects on the Work page

The `projects` list in `lib/content.ts` was written from each project's own public repository. The pictures in
`public/images/projects` are captures of that code running locally, or screenshots kept in the repository. Records
on screen are sample data. Each entry's `state` says what it is: redesign, preview, demo, template, college project.

- **Confirm permission** to name and show SCK Aviation, Asian Automobiles, Best Education
  Abroad and Deventure (EasyWork) before this goes live. The repositories
  do not say whether each one was commissioned, so the page does not call them clients.
- **Confirm the college projects** (AI HR, SkillBridge AI, AI Study Planner, TalkWise) may be shown.
- **Live links** come from the repositories' homepage fields and were not opened.
- **Our own products** (Automotive Intelligence, VandLabs Intelligence, Sales Buddy) open their product page. Where
  their pictures come from, and what is not claimed, is in [PRODUCT-VISUALS.md](PRODUCT-VISUALS.md).
- **Left out:** forks, private repositories, personal pages and portfolios, starter templates with no work in them,
  internship exercises, and earlier versions of projects already shown.
