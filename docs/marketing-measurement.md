# Marketing measurement contract

September 2026. Integration-ready local events; no reporting sink configured.

| Event | Properties | Trigger / decision |
|---|---|---|
| `app_store_clicked` | `surface` | App Store link intent; not an install |
| `task_link_clicked` | `action`, `surface` | Allowlisted summary, import, feature-guide or article action |
| `summary_source_opened` | `source` | Opening a fictional record, sleep trend or note in the readable example |
| `clinic_search_completed` | `result_count`, `connected_only` | Successfully loaded search; identify empty discovery |
| `clinic_profile_opened` | `listing_slug` | Profile mount; identify useful catalogue entries |
| `clinic_action_clicked` | `listing_slug`, `action` | Website, directions, phone, email or sharing handoff click |
| `lead_request_accepted` | `form_type` | Valid server receipt for newsletter, professional or clinic request |

Listen with `window.addEventListener("xheal:marketing", handler)`. The event
detail is typed in `src/lib/marketing-events.ts`. No raw query text, address,
geolocation, form values, patient identifiers or consent tokens are included.
Events are dispatched once per completed action; a retry without receipt does
not emit acceptance. Reporting adapters should exclude internal/test hosts and
deduplicate page navigation if their framework replays mounts.

`MarketingInteractions` listens for link intent (including middle-click) and
native source disclosure. `surface` is one of `navigation`, `hero`, `article`,
`footer`, `feature`, `other`. `action` is one of `summary-example`, `import-guide`,
`feature-guide`, `article-next-step`. Source values are `record`, `sleep`, `note`.
No page URL, query string, link text or content from a form is added to these
events. Internal Next navigation can prevent default browser navigation while
still producing a link-intent event.

Choose the actual reporting platform, retention and consent behavior before
adding a network sink and update site privacy documentation to reflect it.
These local events do not create a dashboard or establish a traffic baseline.

## Product events remain authoritative

A sharing click is **not** consent, receipt, review or a completed appointment.
Join aggregate handoff attempts to real product events only through an agreed
cross-product measurement contract. No patient identifiers should be exported
to marketing analytics. Track accepted grants, revoked grants and actual
provider access separately when those events are available from the backend.

Recommended network outcome: monthly member health pictures actually reviewed
by connected providers. First-party Search Console, app activation and provider
review baselines are still needed to interpret change.

## Three separate funnels

- Consumer: landing → task/example → App Store → first useful product action →
  repeat use. Website events cover intent only; install/activation needs an
  agreed aggregate product attribution method.
- Professional: accepted request → qualified conversation → activated workspace
  → first and repeat health-context review. CRM and product records supply the
  stages after request acceptance.
- Directory: search → relevant profile → official contact or app handoff →
  consent → actual provider review. Contact clicks are not appointments.

Before an experiment, establish first-party denominators, traffic and a useful
outcome. The new mobile CTA placement is an implemented design hypothesis, not
a measured conversion lift. Use qualitative task sessions when traffic is too
low for a meaningful randomized test.
