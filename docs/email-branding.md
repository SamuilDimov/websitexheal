# xHeal email branding

## Confirmed live favicon conflict — 2026-09-10

The live homepage declares both `/favicon.ico?favicon.0b3bf435.ico` and
`/favicon.png`. Direct HTTP inspection and extraction of the ICO's 256px PNG
frame confirmed that the ICO contains the black circle / white triangle seen in
the reported Spark sender avatar. The PNG contains the correct blue xHeal mark.
Both return HTTP 200 with the appropriate image content types and
`Cache-Control: public,max-age=3600`.

This is a real conflicting-asset problem, not merely an assumed stale cache.
It is consistent with Chrome choosing the PNG and Safari/Spark using the ICO,
although those clients' actual image requests have not been captured. Gmail's
correct avatar does not establish which image source Spark uses.

The branch's static export serves xHeal artwork at both paths, and Next.js
generates a new hashed ICO URL in the HTML. Deploy the website and invalidate its
CDN cache before checking Safari and a real newsletter in Spark again. Client or
avatar-service caching can outlast the website's one-hour HTTP cache lifetime.
HubSpot's test-send feature uses `noreply@hubspot.com`, so that feature cannot
verify the avatar of the actual `hello@xheal.ai` sender.

## Shared assets

Run `node scripts/generate-brand-assets.mjs` to regenerate the browser ICO,
48px favicon, 180px Apple touch icon, 512px sender icon, and PNG email wordmark
from the official `public/images/logo.svg` paths.

After website deployment:

- `https://xheal.ai/images/xheal-icon.png` is the square sender/profile image.
- `https://xheal.ai/images/logo-email.png` is the white wordmark for a blue or
  dark email header. It is a PNG because many email clients do not render SVG.
- `/favicon.ico` and `/favicon.png` both contain the real xHeal mark, including
  for clients that discover branding from the sender's website.

The preorder email templates use the PNG wordmark.

## Newsletter and inbox sender avatar

Production newsletter welcome emails are managed by HubSpot, outside this
repository (see `newsletter-deployment.md`). To update their visible branding,
upload the square icon in HubSpot's brand settings and update the active welcome
email header with the PNG wordmark on a blue/dark background, then publish the
email changes in HubSpot.

The icon beside a message in the inbox is selected by the recipient's email
client. Email HTML cannot set it. Some clients discover the website favicon;
others use a sender-account photo, saved contact photo, or verified domain logo.
Update the sending mailbox's profile photo with `xheal-icon.png` where supported.
If a client requires BIMI, that is a separate DNS/provider setup with its own
authentication and potentially certificate requirements; the PNG alone does not
enable it. Cached avatars may take time to refresh after deployment.

These provider-side changes must be verified with a newly received welcome email
in the affected client. Updating this repository does not publish HubSpot assets
or change a sender-account profile.
