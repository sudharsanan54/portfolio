# Portfolio: The Living Record

A career that reads as a page and, turned over, as valid FHIR R4 data.

**Status:** the career data is in place and published as FHIR. The leaflet, projects and the contact form come in later slices. Not launched.

- [Design](docs/design.md), approved 29 December 2026
- [Decisions](docs/decisions)
- [Runbook](docs/runbook.md)
- [Security](SECURITY.md)

## Run it

Needs Node 22.23.4 or later.

```sh
npm ci
npm run dev
```

To check it as visitors get it, with the real security headers:

```sh
npm run build
npm run e2e
```

## How it fits together

Astro builds plain files, and Cloudflare serves them. No server runs yet. A small Worker is added with the contact form.

The career is written once in `src/record/career.ts`, and `src/record/fhir.ts` turns it into FHIR R4. Each record is published at its own address, such as `/fhir/Practitioner/sudharsanan`, and all of them in `/fhir/bundle.json`. Every push checks them twice: `npm test` for structure, and `npm run fhir` with HL7's own validator (needs Java 17).

To see the full design, open `preview/portfolio-preview.html` in a browser.
