# ROVARD STUDIOS production website

Preserves the owner-confirmed latest Cloudflare upload package, `rovard-site-cloudflare-updated.zip`.
The homepage title and copy match the publicly readable production site. The owner confirmed that Cloudflare deployments have been manual, so there is no existing Git deployment branch to promote.

## Build and preview

Run `python tools/build.py`, then `python -m http.server 8000 --directory dist`.
Run `python tools/check.py` after building to validate the 33 production routes and internal resources.
Edit website content in `public/`. The build preserves existing designs and form integrations, sets canonical URLs, adds breadcrumbs, excludes demo sites from indexing and rebuilds the sitemap from production pages. No external dependencies are needed.

## Cloudflare Git configuration

Create a **new Git-integrated Pages project** and connect GitHub repository `C-Rodrick/Rovard-Studios-Website`. Cloudflare does not allow converting an existing Direct Upload project into a Git-integrated project: https://developers.cloudflare.com/pages/get-started/direct-upload/

Select production branch `main`, framework preset None, build command `python tools/build.py`, output directory `dist`, and Python version 3.12. Leave the root directory blank. Validate the generated pages.dev preview and send a real test enquiry before moving the production custom domain. Keep the existing deployment available for rollback. Domain changes require a separate reviewed cutover. Do not deploy the repository root.

Non-main branch builds are marked noindex through both HTML and response headers. Production canonicals always point to https://rovardstudio.com/.

## Repository maintenance

Keep production runtime files in `public/` and build scripts in `tools/`. Keep credentials, raw artwork, private client files, archives and generated output outside version control. Preserve old branches until their work is reviewed; do not force-push or rewrite history to clean up the website. Enable pull request reviews and required build checks for main in GitHub settings.

## Search visibility

Search position cannot be guaranteed. The build addresses technical indexing basics; useful service content, verified business information, links and ongoing Search Console review also matter. Existing marketing claims and project descriptions are preserved and need owner verification. After cutover, submit https://rovardstudio.com/sitemap.xml to Google Search Console and inspect the homepage and key case studies. No fake reviews, rankings, awards or keywords have been introduced.
