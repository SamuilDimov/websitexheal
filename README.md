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

## Article CMS

Editors sign in at https://cms.xheal.ai/admin. The owner is `nikolay@xheal.ai`;
use **Forgot your password?** to set a personal password. Invite SEO teammates
under Settings → Administration panel → Users with the **Editor** role.
Create/edit Articles in Content Manager and upload images in Media Library.
Supply a title, stable slug, summary, body, date, English language and cover image,
then **Publish**. Saving a draft does not update the public article. Keep existing
slugs unchanged until a CloudFront redirect has been arranged.

GitHub Actions checks published content every five minutes and rebuilds only when
its revision changes. Allow the check interval plus build/deployment time; GitHub
can delay scheduled jobs. Unpublishing removes the page on the next successful
deployment. A failed build leaves the previous website live. Check the **Deploy
to AWS** workflow for failures or run it manually to force publication.

Builds use `STRAPI_URL` and a read-only `STRAPI_TOKEN` (GitHub Actions secret).
`CMS_REQUIRED=true` makes missing credentials fatal. Article HTML is sanitized
and CMS images are copied into the static export, so visitors use CloudFront.
`src/data/cms-content.json` and `src/data/cms-images.json` are generated build
inputs: commit only their disabled/empty placeholders. Raster CMS images receive
responsive WebP variants at build time. Without credentials local builds use the checked-in article data.
Generated `public/cms-media/` and `public/cms-revision.json` are ignored.

### CMS operations

`cms/` contains Strapi and its Helm chart; `infra/cms/` owns isolated Terraform
state at `s3://xheal-staging-tf-remote-state/cms/terraform.tfstate`. Apply with AWS
profile `xheal-staging` (DNS additionally uses `xheal`). The **Deploy CMS** workflow
builds ECR images, syncs Secrets Manager values, backs up and upgrades Helm.
One 1-CPU/2GiB replica shares the existing staging EKS node capacity and ALB.
Deployments briefly interrupt CMS access; the static website stays available.

Daily backups run inside the pod at 03:00 UTC, using SQLite's online backup API
and including uploads, to `s3://xheal-cms-backups-569380617479/daily/` (14 days).
Run a manual backup with:

```sh
kubectl --context arn:aws:eks:eu-central-1:569380617479:cluster/xheal-staging -n xheal-cms exec deployment/cms -- npm run backup
```

For recovery, download/extract the chosen archive and check `PRAGMA integrity_check`
on `data.db`. Stop the deployment, mount retained PVC `cms-data` in a maintenance
pod in the same availability zone, and preserve the current data before replacing
`/data/data.db` and `/data/public/uploads`. Remove stale SQLite WAL/SHM sidecars,
restore ownership to UID/GID 1000, remove the maintenance pod and restart the
single replica. Keep runtime keys from Secrets Manager `xheal-cms/runtime`.
Verify health, login, articles and media before rebuilding the website. The PVC
and underlying encrypted 10GiB gp3 volume have retention safeguards.

Backup failures appear in pod logs; dedicated backup-staleness alerts are not yet
configured. Inspect backup timestamps and pod health during operational checks.

## Local development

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
