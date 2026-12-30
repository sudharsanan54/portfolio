# Security

Report a problem privately through GitHub: **Security**, then **Report a vulnerability**. If that isn't available, contact the repository owner on LinkedIn. Please don't open a public issue.

The threats and protections are in [section 8 of the design](docs/design.md#8-security-and-privacy).

## In place now

- Only prebuilt files are served. There is no server code, sign-in, database or cookie
- A strict content policy: scripts, styles, fonts and images from this site only, and no inline code
- Secret, code and package scans on every push; GitHub actions pinned to exact versions
