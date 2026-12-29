# Client Connect

How an enquiry is made on `/contact`. The visitor writes a letter (or its four detailed pages), the browser turns it into a
project brief, and the visitor sends that brief with WhatsApp, email or any other app, or calls. There is no server, key,
database or paid service in it.

```
/contact?service=…  ->  Letter or Pages  ->  Enquiry  ->  buildBrief()  ->  Brief
                                                                             |- image.ts    PNG, 1080 px wide
                                                                             |- pdf.ts      A4, text can be selected
                                                                             '- message.ts  WhatsApp, email, text on the page
```

Everything that is shown or sent is made from the one `Brief`, so the forms can't contradict each other.

| Where | What |
| --- | --- |
| `lib/channels.ts` | email address, phone number, WhatsApp number: the only place |
| `lib/client-connect/catalogue.ts` | what an enquiry can be about, read from `lib/content.ts` on the server |
| `questions.ts`, `money.ts`, `validation.ts` | what is asked, budgets, what has to be right |
| `brief.ts`, `templates.ts`, `motifs.ts` | the document, its eight templates, their drawings |
| `components/contact/Letter.tsx` | the quick enquiry, and the way from letter to brief |
| `components/client-connect/Pages.tsx`, `Review.tsx` | the detailed pages; the finished brief. Both are fetched when needed |

## The official contact details

They are in `lib/channels.ts`. Email and phone are written there; change them there and the whole site follows.

**The WhatsApp number has to be confirmed.** The old site displayed +91 79073 80419 but linked to +91 79073 90419. Until
somebody confirms the number on a phone, the link opens WhatsApp with the message and the visitor chooses the chat, so that no
enquiry reaches a stranger. To open the VandLabs chat directly:

1. Send a message to the number and see that it arrives at VandLabs.
2. Set `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits, country code first, for example `917900000000`) in Vercel and in `.env.local`.
3. Deploy again: the value is read when the site is built. It is public, not a secret.

## Links that know where the visitor was

| Link | Meaning |
| --- | --- |
| `/contact?service=<slug>` | a service or product is chosen; also `partnership`, `consultation`, `unsure` |
| `/contact?service=…&said=…` | with the sentences marked on a service page |
| `/contact?like=<slug>` | a case study, as inspiration and never as the scope |
| `/contact?division=studio` or `intelligence` | the division, while no service is chosen |
| `/contact?from=home` | the source only |

`<Contact about="…" />`, the end of every page, passes these on. Unknown values are ignored.

## Adding a service or a question

A service or product added to `lib/content.ts` appears by itself; give it its option in `lib/contact-options.ts` too, and its
questions under its slug in `questions.ts`. A unit test fails while a service has none. Questions with the same `id` are asked once, all are optional, and `when` hides one until it is useful.

## Adding a template

1. Add its name to `TemplateId` in `types.ts`.
2. Describe it in `TEMPLATES` (`templates.ts`): the line over the title, the code of its reference, its file name, the order of its parts, the kind of heading, and a drawing. A new drawing is a function in `motifs.ts`, in a field of 460 by 420.
3. Say when it is used in `chooseTemplate`, and add a line to `tests/unit/client-connect.test.ts`.

The drawing code stays as it is. A new kind of block needs a case in `image.ts`, `pdf.ts` and `message.ts`; TypeScript names the ones that are missing in `message.ts`.

## Limits that can't be removed

- **A website can't attach a picture to a WhatsApp chat of its choice.** The share sheet of the device takes the picture, and the visitor chooses WhatsApp and the chat. Whether the caption survives is up to WhatsApp.
- **The site never learns whether anything was sent**, so it never says so.
- `mailto:` can't attach files either, and mail programs cut long links. A long text is shortened in the link, which says so; "Copy email text" has all of it. The same is done for WhatsApp beyond 6,000 signs.
- WhatsApp makes high pictures smaller, so the picture ends at about 4,000 pixels. Very long answers are shortened in it, and it says so. The PDF and the text are always complete.
- Scripts that Archivo doesn't have (such as Devanagari or Arabic) are placed in the PDF as small pictures: readable, but not selectable.
- References are made in the browser and registered nowhere.

## What remains of the old way

`app/api/contact/route.ts` sent letters through Resend. No page uses it any more. It is kept, with its limits and tests, in case
something else calls it; without its keys it answers 503. Once the logs show no calls, it can go, with `lib/contact-schema.ts`.

## Sources

Fonts for the PDF: Archivo (SIL Open Font License), cut down to Latin, in `public/fonts`. Flags: country-flag-icons (MIT), in `public/flags`. PDF: jsPDF (MIT), fetched only when a PDF is asked for.
