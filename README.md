# xHeal website

Next.js static website with a light consumer experience at `/` and a dark
Provider Workspace experience at `/professionals`, plus a sourced clinic and
biohacking map at `/clinics`.

The practice side is built in one of two modes. `PROVIDER_SITE_MODE=minimal`
(default) publishes a short `/professionals` page with the hero laptop on the
Analytics screen and a demo request.
`PROVIDER_SITE_MODE=full` restores the feature pages, workspace media and
launch article. See [Provider site mode](docs/provider-site-mode.md).

## V3 design

The visual baseline is `SamuilDimov/websitexheal` at commit `7e9f7a2`
(`redesign/light-site`), with the [overview recording](https://streamable.com/tofp0m)
as the desktop reference. V3 publishes English-only URLs; historical `/bg/...`
links redirect to their English equivalents through the CloudFront URL router.

Shared design tokens live in `src/app/[locale]/globals.css`. The consumer flow
is composed in `src/app/[locale]/page.tsx`; professional sections live in
`src/components/professionals/`. `DeviceCanvas` renders a static product poster
before progressively enhancing it with the shared, lazy-loaded 3D device.
Mobile, reduced-motion and save-data visitors retain responsive posters;
eligible desktop devices enhance near the viewport after an idle delay.
Regenerate static WebP variants with `npm run images:generate` after adding
images to the generator inputs.

The consumer story is “See how your health fits together.” A readable, fictional
source-to-summary example appears on the homepage and reports page. The
professional page shows the consent-to-context workflow before business
analytics. Feature pages have task-specific walkthroughs, and article actions
lead to relevant guides. See the [September 9 refinement notes](docs/audits/2026-09-09/implementation.md).

For browser checks, install the test engines once with
`npx playwright install chromium webkit`, then run `npm run test:e2e`.
CI uses Node.js 22 and npm 10. Verify a clean `npm ci` when changing dependencies;
the lockfile includes next-intl's optional SWC peer separately from Next's pinned
helper version. Regenerate it with the CI npm version if peer resolution differs.
To check an already-running static preview, use
`PLAYWRIGHT_BASE_URL=http://127.0.0.1:4178 npx playwright test`.
Use `VALIDATION_PORT` to select a free port for `npm run validate:production`.

## Clinic map and forms

The initial catalogue contains nine researched locations across five countries.
Country shards, clustered pins, searchable lists, source-backed profiles,
location pages and correction/claim requests are implemented. London and the
UK have initial editorial approval for search indexation; smaller lists remain
browsable. Listing research, ownership, credentials and xHeal connection are
separate states.

- [Catalogue maintenance and existing-product sharing contract](docs/clinic-map-implementation.md)
- [HubSpot and alternative form configuration](docs/form-delivery.md)
- [Measurement event contract](docs/marketing-measurement.md)
- [Audit implementation status](docs/audits/2026-09-07/implementation.md)

Copy `.env.example` to `.env.local` and supply the public HubSpot form identifiers
and consumer web-app origin when available. Without form configuration, the
website offers an explicitly labeled email draft. The provider mapping table
is initially empty; the directory does not infer a production connection from
development seed data.

`npm run build` validates/regenerates the country shards and copies the matching
MapLibre module workers into `public/vendor/`. Their generated versioned paths
and license are included in the static export. OpenFreeMap Positron is the
default style; a licensed alternative can be set with `NEXT_PUBLIC_MAP_STYLE_URL`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Dormant band preorder backend

The public band preorder page is removed. Its dormant `POST /api/preorder`
route remains available through CloudFront and the Lambda under
`infra/aws/lambda/preorder` so the feature can be restored without rebuilding
the infrastructure. The Lambda requires these encrypted environment variables
when the feature is active:

```bash
RESEND_API_KEY=your_resend_api_key
ORIGIN_TOKEN=a_random_value_shared_only_with_the_cloudfront_api_origin
```

Never expose either value through a `NEXT_PUBLIC_` variable or GitHub Actions.
With `RESEND_API_KEY` intentionally empty, the dormant endpoint returns HTTP
503 and is not included in deployment smoke tests.

You can start editing the page by modifying `src/app/[locale]/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to load Manrope at weights 400, 500 and 600.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Static production build

Create and validate the CloudFront-ready export:

```bash
npm run build
npm run validate:export
npm run validate:production
```

`npm run validate:release` runs source, unit, infrastructure, build and static
checks. `npm run test:e2e` covers Chromium and WebKit. `npm run test:forms` builds
an isolated `.next-forms-export/` using fake HubSpot IDs and exercises intercepted
receipt, validation, duplicate-submit, timeout and retry paths; it leaves the
normal `out/` export in place. It does not verify delivery to a live HubSpot portal.
It also exercises synthetic connected, expired and unavailable sharing handoffs.
The temporary test route is removed after the run and rejects normal builds.
Run configured tests separately from normal builds. PRs receive read-only
validation through `.github/workflows/validate.yml`.

`npm start` serves `out/` locally through the same URL-routing function used by
CloudFront. Production deployment is handled by `.github/workflows/deploy-aws.yml`.

See [`docs/aws-static-deployment.md`](docs/aws-static-deployment.md) for the
manual AWS, GitHub, DNS cutover, and rollback steps.
