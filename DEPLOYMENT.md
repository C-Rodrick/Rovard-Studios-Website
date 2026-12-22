# Production deployment

The existing Cloudflare static-assets Worker `rovard-studios` is connected to `C-Rodrick/Rovard-Studios-Website` with production branch `main`. This connection was configured in the Cloudflare dashboard on December 22, 2026.

## Saved build settings

- Root directory: `/`
- Build command: `python tools/build.py && python tools/check.py`
- Production deploy command: `npx --yes wrangler@4.177.0 deploy`
- Preview command: `npx --yes wrangler@4.177.0 preview`
- Static asset directory: `dist/`, selected in `wrangler.json`
- Public domain: `rovardstudio.com`

Cloudflare holds the deployment credential in its build settings. Never copy it into the repository. GitHub CI validates production routes and runs a non-deploying Wrangler dry run. Merging a checked pull request into main triggers Cloudflare's production build.

## Release verification

In Cloudflare, open the Worker deployment history and verify that the Git commit on the active deployment matches the intended main commit. Check the homepage, Work, pricing, a case study, contact form validation, sitemap and robots.txt. Production pages must not return noindex headers. A real enquiry delivery test requires checking the receiving mailbox or sheet.

## Rollback

Before the first Git deployment, the active manual version was `4a3a5c75`, deployed December 10, 2026 at 09:28:27 UTC. Keep that version available in Cloudflare's deployment history. To recover from a bad release, restore the last known good Worker deployment, then fix or revert the source through a checked pull request. Avoid changing DNS or deleting the Worker during rollback.
