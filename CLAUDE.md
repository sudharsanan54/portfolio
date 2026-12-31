# Portfolio

The Living Record: one career, shown as a page and as valid FHIR R4. Read `docs/design.md` before changing behaviour. It is approved and is the source of truth.

## Commands

- `npm run dev`: work on pages
- `npm run format`, `npm run types`, `npm run build`: run before every push
- `npm test`: data rules, the quick FHIR check and the contact form's server side
- `npm run fhir`: HL7's own validator on the built records. Needs Java 17; downloads about 200 MB once. Build first
- `npm run cv`: remake the CV as a PDF. Run it after a build whenever a test says the PDF is out of date, then build again
- `npm run e2e`: browser checks against `dist`, served by Wrangler with the real headers. Build first
- `SITE_URL=https://... npm run e2e`: the same checks against a live site. Build the same version first, because the list of pages comes from `dist`

## Rules

- Never invent facts, dates, numbers, quotes or client names. Ask the owner
- Never publish an email address or phone number, or employer or client project details
- A project page goes in `src/pages/projects/<id>.astro`, and the leaflet links to it by itself. Only facts from that project's own documents, and "What I learned" only in the owner's words
- The career is written once, in `src/record/career.ts`. Both sides, the CV and search data come from it. `src/record/fhir.ts` turns it into FHIR
- Never use a `Patient` record, or say "valid FHIR" unless both validators passed
- No crosses, heartbeats, stethoscopes or hospital blue
- Free plans only. Ask before anything that costs money
- The Cloudflare account is shared with BatchWatch and TrustDesk. Touch only the Worker named `portfolio`, and use no cron triggers
- Interface text: plain English, sentence case, says what to do next

## Traps

- The content policy in `public/_headers` blocks inline scripts and styles, including `style="..."`
- FHIR record files have no extension, so their address matches the one in the bundle. `public/_headers` gives them their type
- The contact form's server is `worker/contact.ts`. Never log or store what a visitor writes, and never send email as HTML
- Previews have no secrets, so the form there says it is not ready
- The leaflet keeps no state of its own: every control is a link, and `site.css` opens the panel or record the address points at with `:target`. `src/scripts/leaflet.ts` only marks links and scrolls. Don't add click handlers that change what is showing
- Leaflet styles apply only under `@media (scripting: enabled)`, so the page still reads well without scripts. A test covers it
- `X-Robots-Tag: noindex` stays in `public/_headers` until launch. A test expects it, so change both together
- `@astrojs/check` needs TypeScript 6. Don't move to 7 until it supports it
- `overrides` in `package.json` replaces four libraries with known flaws (`css-select`, `css-what`, `domutils`, `ws`). Remove each one once `npm audit --audit-level=high` passes without it
- Playwright is pinned to the version whose browser is in the cloud container
