# Audience-aware navigation

The English website has two audience homes and one set of shared content pages.

## URL contract

- `/` is the individual app view; `/professionals` is the practice view.
  `/professionals/<feature>` pages are always the practice view.
- Inner pages keep the practice view with `?audience=practices`, for example
  `/about?audience=practices` or `/blog/xheal-v2-launches-ios-eu-us?audience=practices`.
- A shared URL without that value defaults to **For you**. There is no cookie or
  last-visited-audience storage. Separate tabs can use different views.
- The audience switch changes product, not theme: **For you** always opens `/` and
  **For practices** always opens `/professionals`, at the top. Back restores the
  previous page, including its query (for example clinic filters).
- Header and footer navigation link pages, never landing-page sections. Section
  anchors such as `/#how-it-works`, `/professionals#how-it-works` and the legacy
  `/professionals#shared-context` remain addressable for in-page calls to action.

## Implementation

- `src/lib/audience.ts` contains URL rules.
- `src/components/AudienceProvider.tsx` reads the route and query and provides
  header/footer context. Its small URL observer alone uses Suspense, so static page
  content is not hidden behind a client-only boundary.
- `src/i18n/navigation.ts` exports the audience-aware `Link`. Use it for internal
  links, including links rendered by server components. It writes actual hrefs so
  copying a link or opening it in another tab retains the view. Only the audience
  travels to a new topic; unrelated source-page queries do not.
- An exact `/` link uses the current audience's home. Use `preserveAudience={false}`
  for a deliberate audience change; the segmented switch already does this.
- `src/i18n/base-navigation.ts` is the underlying next-intl navigation, used only
  by the provider and link wrapper to avoid circular imports.

Shared-page presentation is enhanced after hydration. Static HTML contains the
complete default page, both About purposes, team, advisors and history. A
JavaScript-disabled shared page uses the default individual navigation.
Canonical URLs and sitemap entries remain query-free. There are no duplicate
audience routes and no change to static hosting rules.

## Presentation

Both headers read **Features ▾ · Blog**. The Features menu
(`src/components/FeaturesMenu.tsx`) lists the consumer feature pages or the
Provider Workspace feature pages (`src/data/pro-features/registry.ts`). It is a
click-to-open disclosure on desktop and an expandable group in the mobile sheet.
Full desktop navigation begins at 1200px; smaller viewports use the sheet, with the
audience switch also visible in the capsule from 768px.

The footer's first column links Overview, two feature pages and, for individuals,
Find providers. Guides, data handling and Support sit under Resources; About, Blog
and (for practices) Add a provider under Company.

Shared pages follow the selected audience for their logo, header action, footer
links and closing. The practice homepage has its demo form; shared practice pages
link back to it. Consumer directory pages keep their task-specific ending. Article
actions offer Provider Workspace in the practice view and the App Store in the
individual view.

## Theme

Colour follows the visitor's theme, not the audience. The site is light by default
for both audiences; the header (and mobile sheet) has a light/dark switch.

- `<html data-surface>` carries the theme; page sections, header, sheet and footer
  inherit its tokens. Individual accent cards may still opt into `data-surface="dark"`.
- The choice is stored in `localStorage` under `xheal-theme`
  (`src/lib/theme-script.ts`). A head script applies it before first paint, so a
  dark-mode visitor does not see a light flash. No cookie is set.
- `src/lib/theme.ts` exposes `useTheme()`; the server snapshot is always light.

## Verification

`tests/navigation.spec.ts`, `tests/anchor-navigation.spec.ts`,
`tests/features-menu.spec.ts`, `tests/about-page.spec.ts` and
`tests/clinic-map.spec.ts` cover shared navigation, the audience switch from any
page, page-only header and footer links, the Features menus, the theme switch
(persistence, no flash, mobile), canonical URLs, reloads, new tabs, Back/Forward,
clinic filters, mobile/compact menus and responsive bounds. Run the normal release
checks and browser suite after changing the shared navigation layer.
