# Runbook

| What | Address                                                        |
| ---- | -------------------------------------------------------------- |
| Site | https://portfolio.sudharsanan.workers.dev (live, not launched) |
| Host | Cloudflare Workers, Worker `portfolio`                         |

## Host settings

Cloudflare builds this repository itself. Build command `npm run build`, deploy command `npx wrangler deploy`, production branch `main`.

The contact form needs three secrets. They are in the Worker's **Settings**, under **Variables and Secrets**, each with the type **Secret**. Deploys keep them.

| Name               | What it is                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `TURNSTILE_SECRET` | Secret key of the Turnstile widget for `portfolio.sudharsanan.workers.dev`                              |
| `RESEND_API_KEY`   | Resend key with sending access only                                                                     |
| `CONTACT_TO`       | Address that receives messages. Without a domain in Resend, it must be the Resend account's own address |

The widget's site key is public and is in `src/pages/index.astro`.

## The form is not working

| It says                 | Look at                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| Not ready yet           | A secret is missing                                                                                            |
| Spam check did not pass | The site key and `TURNSTILE_SECRET` must be from the same widget, and the widget must list this site's address |
| Not sent                | The Worker's **Logs** show the status from Resend. 401 or 403 means the key or the recipient address           |

To change a key, make a new one, replace the secret, send a test message, then delete the old key.

## Deploy

Merge to `main` after the checks pass. Cloudflare builds and deploys it without waiting for the checks on `main`, so never merge a pull request that has a failing check. For a minute or two after a deploy, a visitor can get a mix of old and new files, and live tests can fail. A reload fixes it, because browsers check every file again. Never add a long `Cache-Control` in `public/_headers`: it also applies to "not found" answers, and a browser would keep those. Wait, then run `SITE_URL=https://portfolio.sudharsanan.workers.dev npm run e2e`.

## Roll back

In Cloudflare, open the Worker, then **Deployments**, choose an earlier version and roll back to it. Then revert the change in GitHub, or the next merge brings it back.

## Launch

Remove `X-Robots-Tag` from `public/_headers` and change its test. Launch comes after the other five sites, unless the owner says otherwise.
