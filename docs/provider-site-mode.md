# Provider site mode

`PROVIDER_SITE_MODE` controls how much of Provider Workspace the website
publishes. It is read at build time, so changing it requires a rebuild and
deployment.

| | `minimal` (default) | `full` |
| --- | --- | --- |
| `/professionals` | Hero laptop on the Analytics screen (no cursor walk or screen switcher), three high-level benefits, demo request | Hero laptop touring four screens, walkthroughs, assistant, pricing, FAQ, demo request |
| `/professionals/<feature>` | Not built; redirects to `/professionals` | Ten feature pages |
| Practice Features menu and footer feature links | Hidden | Shown |
| Workspace screenshots and videos | Removed from the export, except the hero's Analytics screen | Published |
| Product walkthrough video (Sacred Vitality and v2 launch articles, blog card preview) | Removed; the articles stay with their other media | Published |
| `/blog/xheal-provider-workspace` | Not built; redirects to `/professionals`, and other articles link there instead | Published |
| Sitemap and `llms.txt` | No feature pages | Feature pages listed |

Provider guides (`/professionals/guides/*`) are no longer published in either
mode. They redirect to `/professionals`.

## Switching modes

Set the GitHub Actions repository variable `PROVIDER_SITE_MODE` to `full` or
`minimal`, then run the **Deploy to AWS** workflow. An unset variable deploys
`minimal`. Any other value fails the build.

The deployment builds the site, removes showcase files from a minimal export,
publishes the CloudFront router for the same mode, and invalidates the cache.
`aws s3 sync --delete` removes the pages and media from S3. Hashed files under
`/_next/static/` are kept between deployments, as before, so JavaScript from
earlier full deployments stays reachable by its exact URL. It contains the full
page's client code and text (feature names, screen file paths) but not the
media files themselves.

Minimal-mode redirects are temporary (307), so switching back to `full`
restores the pages without search engines treating them as moved. Retired
provider guide URLs redirect permanently (308).

Switching to `minimal` stops publishing the showcase. It cannot retract copies
or search-engine caches made earlier.

## Local builds

```bash
npm run build                                # minimal
npm start
PROVIDER_SITE_MODE=full npm run build        # full
PROVIDER_SITE_MODE=full npm start            # serve with the matching router
PROVIDER_SITE_MODE=full npx playwright test  # browser tests for the full site
```

Use the same mode for building, serving, validation and browser tests.

## How it works

- `scripts/provider-site-mode.mjs` parses the mode, lists the showcase asset
  paths and the exceptions a minimal export keeps (`PROVIDER_MINIMAL_ASSETS`).
- `next.config.ts` exposes the mode to the app and selects mode-specific routes
  with `pageExtensions`. `professionals/page.full.tsx` and
  `professionals/[feature]/page.full.tsx` are the full site.
  `professionals/page.minimal.tsx` is the minimal page. Files for the other mode
  are not compiled.
- `src/lib/provider-site.ts` exports `providerShowcase` for app code. Because
  the value is inlined at build time, minimal client bundles leave out feature
  names and showcase image paths.
- `scripts/prune-provider-showcase.mjs` runs after `npm run build` and removes
  showcase files that `public/` copies into a minimal export.
- `scripts/url-router.mjs` renders `infra/aws/cloudfront/url-router.js` for the
  mode. `npm start` and the deployment use it.
- `npm run validate:export` fails if a minimal export contains showcase pages,
  files or paths, or if a full export is missing them.

When you add product screenshots or videos for practices, either place them
under a path listed in `PROVIDER_SHOWCASE_ASSETS` or add their path there.
