# Portfolio

The Living Record: one career, shown as a page and as valid FHIR R4. Read `docs/design.md` before changing behaviour. It is approved and is the source of truth.

## Commands

- `npm run dev`: work on pages
- `npm run format`, `npm run types`, `npm run build`: run before every push
- `npm run e2e`: browser checks against `dist`, served by Wrangler with the real headers. Build first
- `SITE_URL=https://... npm run e2e`: the same checks against a live site

## Rules

- Never invent facts, dates, numbers, quotes or client names. Ask the owner
- Never publish an email address or phone number, or employer or client project details
- The career is written once, as data. Both sides, the CV and search data come from it
- Never use a `Patient` record, or say "valid FHIR" unless both validators passed
- No crosses, heartbeats, stethoscopes or hospital blue
- Free plans only. Ask before anything that costs money
- The Cloudflare account is shared with BatchWatch and TrustDesk. Touch only the Worker named `portfolio`, and use no cron triggers
- Interface text: plain English, sentence case, says what to do next

## Traps

- The content policy in `public/_headers` blocks inline scripts and styles, including `style="..."`
- `X-Robots-Tag: noindex` stays in `public/_headers` until launch. A test expects it, so change both together
- `@astrojs/check` needs TypeScript 6. Don't move to 7 until it supports it
- `overrides` in `package.json` replaces three libraries with known flaws. Remove it once `npm audit --audit-level=high` passes without it
- Playwright is pinned to the version whose browser is in the cloud container
