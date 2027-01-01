# ROVARD STUDIOS production website

Preserves the owner-confirmed latest Cloudflare upload package, `rovard-site-cloudflare-updated.zip`.
The homepage title and copy match the publicly readable production site. The owner confirmed that Cloudflare deployments have been manual, so there is no existing Git deployment branch to promote.

## Build and preview

Run `python tools/build.py`, then `python -m http.server 8000 --directory dist`.
Run `python tools/check.py` after building to validate the production routes and internal resources.
Edit website content in `public/`. The build preserves existing designs and form integrations, sets canonical URLs, adds breadcrumbs, excludes demo sites from indexing and rebuilds the sitemap from production pages. No external dependencies are needed.

## Service guides and project planner

`tools/growth.py` generates the service hub, four service guides, the project brief builder and the additional project-reading notes. Update that module for their editorial content. The build also connects these pages through the shared navigation and footer. Keep new guides based on services and portfolio evidence the studio can substantiate.

`public/project-planner.js` generates a rule-based brief in the visitor's browser. It never renders answers as HTML and never submits a form automatically. An explicit enquiry handoff stores the brief temporarily in same-tab session storage. `public/contact-context.js` consumes it into the existing editable message field. The existing external form endpoint is unchanged. `method="dialog"` keeps the planning form local even if JavaScript is disabled; a written checklist and regular enquiry link remain available.

`public/growth.css` controls the new editorial layouts and tool. Original project imagery is reused. Research sources and factual boundaries are documented in `docs/SEARCH-AND-CONTENT.md`.

The development-only Chromium checks live in `tools/browser-tests/`, with an exact dependency version and lockfile. After building, install them with `npm ci --prefix tools/browser-tests --ignore-scripts`, install Chromium using `node tools/browser-tests/node_modules/@playwright/test/cli.js install chromium`, and run `node tools/browser-tests/node_modules/@playwright/test/cli.js test --config tools/browser-tests/playwright.config.cjs`. CI installs the Linux browser dependencies and uploads screenshots and a test report. Browser packages are never included in `dist/` or loaded by visitors.

## Cloudflare Git configuration

The live service is the existing **static-assets Worker** named `rovard-studios`, with custom domain `rovardstudio.com`. It is not a Pages project. The verified manual production deployment is version `4a3a5c75` from December 10, 2026.

In this Worker's Settings > Builds, connect `C-Rodrick/Rovard-Studios-Website`, production branch `main`, root directory blank, build command `python tools/build.py && python tools/check.py`, and deploy command `npx --yes wrangler@4.177.0 deploy`. The checked-in `wrangler.json` selects `dist/`, preserves the existing Worker name, custom domain and compatibility date, and serves missing routes as real 404 responses. No new Pages project or domain migration is needed. Use Python 3.12 or newer and Node 24.

For branch previews use `npx --yes wrangler@4.177.0 preview`. A build with `WORKERS_CI_BRANCH` other than `main` receives noindex controls. Keep the existing deployment available for rollback. Review a build before enabling production deployment and test one real enquiry after release.

Non-main Worker or Pages builds are marked noindex through both HTML and response headers. Production canonicals always point to https://rovardstudio.com/. CI checks the generated website and runs Wrangler's non-deploying dry run against the exact pinned CLI release.

## January New Year celebration

`tools/new_year.py` adds New Year greetings to studio pages from January 1 through January 31, 2027 (UTC). `public/new-year.js` plays a silent 3.4-second blue, yellow and silver confetti burst on each fresh page load, including returning visits and restored Back/Forward pages. It never stores a visit flag. Mobile uses fewer pieces and a lower canvas resolution. The overlay ignores pointer input, removes itself after the burst and stops when the page is hidden or reduced motion is enabled. Visitors who prefer reduced motion receive the static greeting.

The treatment expires on February 1 in both newly built and already-open pages. The runtime checks expiry while visible and when returning to a tab. Set `ENABLED = False` and rebuild to remove it early. The supplied New Year artwork is optimised as `public/img/new-year-2027.webp`, lazy-loaded in the seasonal footer greeting. The original logo is restored and the previous Christmas decoration files are removed. Browser tests cover fresh loads, cleanup, working navigation, mobile layout, reduced motion and February expiry.

## Reviews and mobile navigation

`tools/home_design.py` improves selected-work layouts and review styling through `public/home-design.css`. The original hero, headline, moving work strip and “Brands that trust us” section are preserved directly from `public/index.html` and `public/site.css`. `public/home-design.js` adds short, one-time project reveals with reduced-motion support. Browser checks cover 360px, 390px, 820px and 1440px layouts, project links and no-script navigation.

`tools/site_extras.py` adds the homepage review invitation and bottom navigation to studio pages. `public/site-extras.css` replaces the hamburger below 960px and reserves safe-area space. The Google review URL comes from the studio's existing review campaign.

`src/reviews-worker.js` handles only `/api/reviews` before static assets. It validates the origin, rating, name, service, text length and honeypot, and forwards labelled reviews to the existing Google Apps Script inbox/sheet integration. Success requires an upstream `{ "ok": true }` response; errors retain the visitor's draft. `public/reviews.js` progressively enhances the native POST form. Tests mock delivery and never create a real review.

Moderate reviews in the existing inbox/sheet. Publish only when the recorded permission is YES, and do not filter requests by rating. The on-site form and Google reviews are separate; submitting one does not post the other. No testimonials or aggregate ratings are generated automatically. Test the first real review receipt in the existing mailbox/sheet after deployment.

## Repository maintenance

`tools/project_flow.py` runs after content generation so each case study finishes with its next-project navigation. It brings any project continuation or generated explanatory sections into the case-study article before that link. It preserves all media and their order. The build and validation reject duplicated or misplaced next-project navigation; browser checks cover every case study and visual ordering on desktop and mobile. Put new project content inside the article before `nav.next`; keep the enquiry CTA and site footer outside the case study.

Keep production runtime files in `public/` and build scripts in `tools/`. Keep credentials, raw artwork, private client files, archives and generated output outside version control. Preserve old branches until their work is reviewed; do not force-push or rewrite history to clean up the website. Enable pull request reviews and required build checks for main in GitHub settings.

## Search visibility

Search position cannot be guaranteed. The build addresses technical indexing basics; useful service content, verified business information, links and ongoing Search Console review also matter. Existing marketing claims and project descriptions are preserved and need owner verification. After cutover, submit https://rovardstudio.com/sitemap.xml to Google Search Console and inspect the homepage and key case studies. No fake reviews, rankings, awards or keywords have been introduced.
