# Slice 1: foundation

**Goal:** a near-empty page on its real host, with every check in place. **Spec:** `docs/design.md`, section 11.

- [x] Astro 7 builds two pages, `/` and the not-found page, as plain files
- [x] Strict content policy and `noindex` sent by the host, tested with the real headers
- [x] Fonts served from the site itself; nothing loaded from elsewhere
- [x] Checks on every push: format, types, build, package audit, browser checks on desktop and 320 px, accessibility, secrets, code scan
- [x] `CLAUDE.md`, `README.md`, `SECURITY.md`, runbook, decision notes, skills with sources
- [ ] Repository connected to Cloudflare by the owner, then the checks run against the live address

**Next:** slice 2, the career data file, both FHIR checks and the published record files.
