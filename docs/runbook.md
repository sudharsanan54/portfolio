# Runbook

| What | Address                                                        |
| ---- | -------------------------------------------------------------- |
| Site | https://portfolio.sudharsanan.workers.dev (live, not launched) |
| Host | Cloudflare Workers, Worker `portfolio`                         |

## Host settings

Cloudflare builds this repository itself. Build command `npm run build`, deploy command `npx wrangler deploy`, production branch `main`. No secrets yet.

## Deploy

Merge to `main` after the checks pass. Cloudflare builds and deploys it without waiting for the checks on `main`, so never merge a pull request that has a failing check. For a minute or two after a deploy, a visitor can get a mix of old and new files, and live tests can fail. A reload fixes it, because browsers check every file again. Never add a long `Cache-Control` in `public/_headers`: it also applies to "not found" answers, and a browser would keep those. Wait, then run `SITE_URL=https://portfolio.sudharsanan.workers.dev npm run e2e`.

## Roll back

In Cloudflare, open the Worker, then **Deployments**, choose an earlier version and roll back to it. Then revert the change in GitHub, or the next merge brings it back.

## Launch

Remove `X-Robots-Tag` from `public/_headers` and change its test. Launch comes after the other five sites, unless the owner says otherwise.
