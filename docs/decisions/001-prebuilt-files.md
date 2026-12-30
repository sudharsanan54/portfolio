# 1. Prebuilt files, no Cloudflare adapter

29 December 2026. Accepted.

Astro builds every page ahead of time and Cloudflare serves the files. They are free to serve, never sleep, and don't use the daily request limit shared with BatchWatch and TrustDesk. The form and live signs will use one small hand-written Worker, so Astro's Cloudflare adapter isn't needed. The cost: changing any text needs a new build.
