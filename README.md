# Portfolio: The Living Record

A career that reads as a page and, turned over, as valid FHIR R4 data.

**Status:** the leaflet works on both sides. Project pages, the CV and the contact form come in later slices. Not launched.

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

The leaflet is ordinary links. The address says what is showing: `/#work` is a panel, and `/#work-programmer` is one of its records. A script of about 1 KB draws that address, and without it every panel is simply open.

The career is written once in `src/record/career.ts`, and `src/record/fhir.ts` turns it into FHIR R4. Each record is published at its own address, such as `/fhir/Practitioner/sudharsanan`, and all of them in `/fhir/bundle.json`. Every push checks them twice: `npm test` for structure, and `npm run fhir` with HL7's own validator (needs Java 17).

To see the full design, open `preview/portfolio-preview.html` in a browser.
