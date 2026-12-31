# Security

Report a problem privately through GitHub: **Security**, then **Report a vulnerability**. If that isn't available, contact the repository owner on LinkedIn. Please don't open a public issue.

The threats and protections are in [section 8 of the design](docs/design.md#8-security-and-privacy).

## In place now

- Prebuilt files, plus one small server script for the contact form. No sign-in, database or cookie of our own
- The form checks every field on the server, then a spam check for this form on this site, then a limit per visitor. The recipient is fixed, messages are plain text, and nothing written is stored or logged
- A strict content policy: everything from this site only, except Cloudflare's spam check, and no inline code
- Secret, code and package scans on every push; GitHub actions pinned to exact versions

## Known limits

- The limit per visitor is counted separately in each Cloudflare location, so it slows abuse and does not stop it. The spam check is the main barrier
- The email service allows 100 messages a day across all the owner's projects. A flood that passed the spam check could use them up
