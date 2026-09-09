# Audience-aware navigation

The English website has two audience homes and one set of shared content pages.

## URL contract

- `/` is the individual app view; `/professionals` is the practice view.
- Inner pages keep the practice view with `?audience=practices`, for example
  `/about?audience=practices` or `/blog/xheal-v2-launches-ios-eu-us?audience=practices`.
- A shared URL without that value defaults to **For you**. There is no cookie or
  last-visited-audience storage. Separate tabs can use different views.
- The audience switch keeps a shared page's pathname, other query parameters and
  hash. Switching back to **For you** removes only `audience`.
- On the two homepages, How it works, Features/Workspace and FAQ have equivalent
  anchor destinations. Other homepage sections switch to the other audience's home.
- Both `/#how-it-works` and `/professionals#how-it-works` are public links. The
  existing `/professionals#shared-context` link still targets the practice workflow.

## Implementation

- `src/lib/audience.ts` contains URL rules.
- `src/components/AudienceProvider.tsx` reads the route and query, owns the shared
  surface, and provides header/footer context. Its small URL observer alone uses
  Suspense, so static page content is not hidden behind a client-only boundary.
- `src/i18n/navigation.ts` exports the audience-aware `Link`. Use it for internal
  links, including links rendered by server components. It writes actual hrefs so
  copying a link or opening it in another tab retains the view. Only the audience
  travels to a new topic; unrelated source-page queries do not.
- An exact `/` link uses the current audience's home. Explicit homepage anchors
  keep their chosen destination. Use `preserveAudience={false}` for a deliberate
  audience change; the segmented switch already does this.
- `src/i18n/base-navigation.ts` is the underlying next-intl navigation, used only
  by the provider and link wrapper to avoid circular imports.

Shared-page presentation is enhanced after hydration. Static HTML contains the
complete default page, both About purposes, team, advisors and history. A
JavaScript-disabled shared page uses the default individual navigation; the
practice workflow remains reachable through its ordinary homepage link.
Canonical URLs and sitemap entries remain query-free. There are no duplicate
audience routes and no change to static hosting rules.

## Presentation

Both headers and menus use **Features / Workspace → How it works → Blog → About →
Find clinics**. Full desktop navigation begins at 1200px; smaller viewports use
the sheet, with the audience switch also visible in the capsule from 768px.
Consent and FAQ remain in the practice page and practice footer.

Shared pages inherit the light individual or dark practice surface. Their logo,
selected audience, primary header action, footer links and closing follow that
view. The practice homepage has its early-access form; shared practice pages link
back to it. Consumer directory pages keep their task-specific ending. Article
actions offer Provider Workspace in the practice view and the App Store in the
individual view.

About uses one mission, both audience purposes, the same team/advisors/history,
and an audience-specific closing. The two How it works flows share numbered step
headings and responsive text/visual pairings. Practice examples remain explicitly
illustrative; they do not represent a real appointment or grant sharing access.

## Verification

`tests/navigation.spec.ts`, `tests/about-page.spec.ts` and `tests/clinic-map.spec.ts`
cover shared navigation, canonical URLs, reloads, new tabs, Back/Forward, topic and
anchor continuity, clinic filters and listing identity, mobile/compact menus,
responsive bounds, and server-rendered About content. Run the normal release
checks and browser suite after changing the shared navigation layer.
