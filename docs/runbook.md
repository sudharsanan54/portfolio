# Runbook

| What | Address                                                       |
| ---- | ------------------------------------------------------------- |
| Site | https://portfolio.sudharsanan.workers.dev (not connected yet) |
| Host | Cloudflare Workers, Worker `portfolio`                        |

## First deployment

1. In Cloudflare, open **Workers & Pages**, choose **Create**, then connect to GitHub. Give Cloudflare access to this repository only.
2. Name the Worker `portfolio`, exactly as in `wrangler.jsonc`.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Production branch: `main`.
4. Run `SITE_URL=https://portfolio.sudharsanan.workers.dev npm run e2e`.

## Deploy

Merge to `main` after the checks pass. Cloudflare builds and deploys it.

## Roll back

In Cloudflare, open the Worker, then **Deployments**, choose an earlier version and roll back to it. Then revert the change in GitHub, or the next merge brings it back.

## Launch

Remove `X-Robots-Tag` from `public/_headers` and change its test. Launch comes after the other five sites, unless the owner says otherwise.
