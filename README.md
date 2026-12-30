# Portfolio: The Living Record

A career that reads as a page and, turned over, as valid FHIR R4 data.

**Status:** foundation. The leaflet, the FHIR side, projects and the contact form come in later slices. Not launched.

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

To see the full design, open `preview/portfolio-preview.html` in a browser.
