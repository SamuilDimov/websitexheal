# xHeal stress test: marketing, SEO, AEO and the connected map

**Completed:** 2026-09-08. External observations were retrieved on 2026-09-07 UTC.

**Verdict:** The redesign has a sound crawlable foundation and a coherent visual system. The highest-value work is now to make conversions real, reconcile the strongest claims, demonstrate the working clinic-sharing advantage, and reduce the cost of the animated experience on slower devices. The proposed map is a credible extension of xHeal's workflow; Europe is already a competitive discovery market.

## Deliverables

- [Implementation status and follow-up validation](implementation.md)
- [Independent marketing-strategist and psychology review](marketing-strategy.md)
- [Product marketing context — working draft](../../../.claude/product-marketing-context.md)
- [Connected clinic map PRD](../../../tasks/prd-connected-clinic-map.md)
- [Keyword inventory and page mapping — 42 keyword/country pairs](keywords.csv)
- [Raw research and audit evidence](raw/README.md)

The PRD incorporates the owner's clarifications: a broad Google Maps-style map, researched/unconnected **and** connected listings, English-only content, and **existing working** consent-based member-to-clinic sharing. It does not treat that sharing capability as something still to invent.

## 1. What was actually tested

| Evidence stream | Scope | Result |
|---|---|---|
| Independent strategist | Current rendered component bindings, messages, guides and product documentation | Specific messaging, trust and conversion findings; buyer-psychology hypotheses |
| Local rendered crawl | All 75 sitemap pages in the `tg/v3` static preview, JavaScript disabled | 75 HTTP 200s; one H1 each; unique titles/descriptions; matching canonical paths; no missing alt attributes or invalid JSON-LD |
| Lighthouse 13.4.1 | Mobile simulation on consumer home, Professionals and an article | Crawl/accessibility checks largely strong; substantial loading/main-thread opportunities |
| Monid / Strale SEO audit | Public `https://xheal.ai/` | 90/100 from its limited HTML rubric; public homepage is still the older design |
| Monid / Ahrefs | `xheal.ai`, domain scope, requested 2026-09-07 | 0 tracked organic keywords / 0 estimated organic traffic in this dataset |
| Monid / Semrush AI visibility | `xheal.ai`, GB, August 2026 | 0 mentions and 0 cited pages across its ChatGPT, Gemini, Google AI Mode and AI Overview sample |
| Monid / Semrush keywords | 42 English keyword/country pairs; mostly requested September 2026 | 31 positive volumes, 4 reported zeros, 7 with no volume returned |
| Monid / live Google results | Six bounded searches, country and English preference specified | Brand found; local clinic and symptom-tracker intent checked |
| Monid / Exa | Seven bounded source-retrieval searches | Directory competition and an outdated WHOOP comparison verified against public pages |

**Monid execution:** 58 completed calls, **$1.9392** total reported cost. [Run ledger](raw/monid-run-ledger.json). CLI v0.1.7; discovery and schema inspection preceded execution. Raw `-o` files contain provider outputs, while the ledger preserves IDs/timestamps/costs.

**Interpretation:** The public-site SEO score is not a score for the unpublished redesign. Third-party keyword/AI zeros do not establish zero actual traffic or universal absence from AI answers. The sampled branded Google query returned xheal.ai first, alongside the App Store and company profiles. Search Console, analytics, installs and actual clinic-use baselines were not supplied.

## 2. Prioritized findings

### P0 — Newsletter success is not a subscription

**Evidence:** `src/components/Footer.tsx:172–187` sets local `submitted` state without sending or saving the email. It then shows “Welcome to xHeal!” This is definite implementation behavior, not a hypothesis.

**Impact:** Lost leads and a misleading completed-conversion signal. More traffic cannot fix it.

**Fix:** Connect accepted submissions to the currently used HubSpot path, acknowledge receipt only after acceptance, and handle errors/retries. Keep provider-independent submission plumbing for a later Resend change. Professional early access also needs confirmed receipt: `ProClosing.tsx:44–64` opens a mail draft when no endpoint is configured; that additional send action is not a received request. Production endpoint configuration remains unverified.

**Done when:** A designated test reaches the monitored destination; failure does not discard intent; reporting distinguishes start, receipt and qualification.

### P0 — The privacy story has incompatible scopes

**Evidence:** Chat landing copy says “Your conversation exists only while you’re in it” and full records never leave the device (`en.json:664–671`). The privacy notice describes cloud/service-provider processing, stored conversations and retention (`legal-content.ts:59,70–86,101–104`). Professional consent copy says “Nothing is copied into a record you keep” (`en.json:1746`), while reports support export.

**Impact:** A privacy-sensitive member or clinic cannot establish what “share” and “revoke” actually mean from the website. This is particularly important when adding a map-to-clinic handoff.

**Fix:** Document the actual device → xHeal → AI-provider → clinic flow and distinguish live access, provider-specific model retention, stored history and downloaded reports. Reuse approved facts in body copy, FAQ, legal content, metadata and answer-engine resources. The audit identifies inconsistent public wording; it does not establish non-compliance or dispute the owner-confirmed working sharing flow.

### P0 — Proof and comparison claims need correction or evidence

**Evidence:** The site combines “Know days before symptoms,” a 40% dinner/sleep example, historical alpha accuracy, and testimonial stars. Current release documentation is more bounded about associations and clinical validation. The detailed source review is in [P0.2–P0.3 of the strategy report](marketing-strategy.md).

**A verified competitive error:** The chat comparison marks WHOOP “no” for “You can ask it questions” (`chat-with-your-health/page.tsx:101`) and no interpretation at `:99`. WHOOP's [official May 2026 guidance](https://www.whoop.com/us/en/thelocker/7-ways-to-use-whoop-coach/) explicitly describes asking questions and receiving personalized answers from physiological data. Its [April update](https://www.whoop.com/us/en/thelocker/new-ai-guidance-from-whoop/) also describes contextual and proactive guidance. [Saved evidence](raw/competitor-whoop-coach.json).

**Impact:** One visibly wrong comparison undermines the broader promise. A clinical accuracy number without a task/population/method definition is difficult for a buyer or answer engine to evaluate.

**Fix:** Correct the WHOOP rows and review the remaining comparisons by product/plan/date. Contextualize the alpha claim with a primary evaluation source or stop using it as general proof. Label founders/team members when their experiences appear as testimonials. Use rating stars only for attributable ratings. Give numerical examples real provenance or an explicit illustrative label.

### P1 — Mobile loading cost is high, including on editorial pages

One Lighthouse run per page, sequentially, default simulated mobile/4× CPU slowdown:

| Local preview page | Performance | Accessibility | SEO | Simulated LCP | TBT | CLS | Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 37 | 96 | 100 | 14.1s | 3,150ms | 0 | 4,443 KiB |
| `/professionals` | 54 | 100 | 100 | 18.1s | 750ms | 0 | 3,289 KiB |
| `/blog/the-doctor-visit-cheat-sheet` | 68 | 96 | 100 | 16.3s | 150ms | 0.051 | 4,334 KiB |

These are **local laboratory observations, not production Core Web Vitals**. `serve-static-export.mjs:70–78` sends uncompressed content without production CDN cache headers, so transfer/simulation scores exaggerate some deployment costs. TBT is not INP. Production-equivalent testing is needed before assigning field performance conclusions.

Nevertheless, the traces identify actionable loading behavior:

1. The **1.11 MB laptop GLB downloads on the consumer homepage and the article**. The home trace shows Professionals prefetches followed by its head/model preload. Audit Next link prefetch and route head hints, not just the route where the device is rendered.
2. A Three.js-containing chunk transfers about **974 KB uncompressed**. The homepage report attributes roughly 6.6s of measured main-thread work to script evaluation. A lazy chunk is still costly if all device components mount immediately.
3. `timeline-dashboard.png` appears twice in the home network log, around **350 KB each**. Check poster/texture request modes and cache reuse in production-equivalent conditions.
4. The hero poster is present in HTML, but the report records its preload at **Low** priority. `priority` has not produced a high-priority request here; verify explicit image/preload fetch priority.
5. The article cover is a **~1 MB JPEG**. The global download footer also brings 3D dependencies to content pages. Make the cover responsive/modern and mount enhancement near visibility.
6. The hero poster uses a 1100×2548 asset at a much smaller mobile display size. Static export with unoptimized images needs genuinely smaller source variants; `sizes` alone does not create them.

**Fix sequence:** correct cross-route prefetch/preload behavior → prioritize/rescale first-paint posters and article covers → gate offscreen 3D initialization → defer optional motion until useful content is visible → verify gzip/Brotli and cache behavior on the deployment. Retain the visual design and tune when its expensive parts execute.

**Specific accessibility finding:** the home report flags indigo initials on pale indigo testimonial circles at 4.05:1, below the text criterion used by the audit. This is a focused color-token fix, not evidence that every page's contrast fails. [Home report](raw/redesign-mobile-lighthouse.json), [Professionals report](raw/professionals-mobile-lighthouse.json), [article report](raw/article-mobile-lighthouse.json).

### P1 — The first useful result is less clear than the technology

**Evidence:** “Digital Twin” leads the explanation, while the central chat example gives generic headache advice (`en.json:306–321`). Cost FAQ answers “free to download and start,” without defining feature entitlements. Professional hero imagery emphasizes analytics while its strongest headline promises pre-visit context.

**Psychology:** Curse of knowledge makes the mechanism sound clearer than it is. Activation effort increases when visitors think they must connect everything first. Existing practices may infer a system migration from a broad operational-suite pitch.

**Fix:** Show one actual source-backed health-picture/report workflow and then name the mechanism. Demonstrate a member selecting a connected clinic and that clinic receiving the chosen context, using permitted sample data. State the first useful action and actual free/paid boundary. Keep the current short CTAs and audience-specific design.

**Draft direction:** “Bring your lab reports, wearable trends and symptom notes into one health picture. Use it to prepare for appointments and share selected context with connected clinics.” Product should approve the precise scope.

### P1 — Search metadata still describes the older positioning

**Evidence:** Homepage title is “xHeal | Welcome to 360° Healthcare”; description begins “Bring together disparate data…” (`en.json:4–5`). Both the local redesign and live-site audit expose these strings. Current feature titles use internal names such as “Health Timeline” and “Flare-Up Trigger Patterns.”

**Impact:** Crawlability is good, but searchers get little help identifying the concrete job or category.

**Fix:** Preserve editorial hero headlines while making titles and first explanatory paragraphs literal. Proposed title directions:

| Page | Draft search-facing title |
|---|---|
| `/` | Personal Health App: Records & Wearable Trends \| xHeal |
| `/health-timeline` | Personal Health Record App & Timeline \| xHeal |
| `/flare-up-trigger-patterns` | Symptom Tracking & Flare-Up Patterns \| xHeal |
| `/chat-with-your-health` | AI Health Assistant for Your Own Data \| xHeal |
| `/specialist-ready-reports` | Health Summary Reports for Appointments \| xHeal |
| `/professionals` | Shared Patient Context for Practices \| xHeal |

Final wording must follow approved capabilities. Change the shared metadata sources as well as visible page text. These are copy candidates, not measured CTR winners.

## 3. SEO foundations: what passed and what remains

The [rendered audit](raw/redesign-rendered-audit.json) found:

- All **75 sitemap pages** returned 200 with one H1 and a matching canonical path.
- No missing descriptions, duplicate titles or duplicate descriptions.
- No unexpected `noindex`, missing `alt` attributes or invalid JSON-LD syntax.
- Homepage and Professionals device posters exist without JavaScript.
- Existing article/feature links are available in HTML; the About and Professionals routes have nav/footer links but no incoming **main-content** links in this crawl. They are not orphan pages; contextual links would strengthen the narrative.
- `robots.ts` permits page crawling and explicitly allows `/llms.txt` while disallowing auxiliary `.txt` payload paths. The map's future filters need their own canonical/indexation design.

The live Strale audit reported 16 images “missing alt.” The redesign crawl found zero missing alt attributes. Empty alt text is appropriate for decorative images; do not add redundant descriptions merely to increase an automated score.

### Remaining technical/content opportunities

1. Add a stable **Organization/WebSite identity** linked to the actual app and public profiles. Current app JSON-LD lacks an `@id`/publisher graph; image fields use relative paths. Prefer explicit absolute image URLs and stable references.
2. Article pages have author/date/reviewer text and Open Graph article metadata, but no shared **Article/BlogPosting** entity. Existing FAQ JSON-LD is useful but does not replace article identity. Link author/reviewer pages only to real, confirmed people and reviews.
3. Add meaningful breadcrumbs and canonical list/profile relationships for the map. Use accurate entity types: a recovery studio is not automatically a medical clinic.
4. Improve contextual paths: appointment-preparation article → reports → clinic map → provider profile → existing sharing flow. Keep instructional articles distinct from product acquisition pages.
5. Verify real index coverage and query impressions in Search Console before interpreting Ahrefs's zero as a visibility diagnosis. The brand query demonstrates discoverability in one sample; it does not establish site-wide indexation.

## 4. Keyword evidence and intent ownership

Source: Semrush via Monid, September 2026 requested snapshots (the first London query used the default current snapshot). Volumes are provider-estimated **monthly searches in the named country**, not searches by residents of the named city. Difficulty is Semrush's estimate, not a ranking probability. Blank difficulty means missing; it is never treated as easy.

### Best initial candidates

| Keyword | Country | Volume | Difficulty | Recommended owner / decision |
|---|---|---:|---:|---|
| symptom tracker app | US | 480 | 37 | Existing flare-up page; substantiate tracking/pattern workflow |
| symptom tracker app | UK | 140 | 28 | Same canonical page; UK SERP strongly features Bearable |
| personal health record app | US | 140 | 35 | Existing health timeline page |
| medical records app | US | 170 | 53 | Supporting target for the same timeline page |
| AI health assistant | US | 140 | 39 | Existing chat page; show grounded answers |
| digital health twin | US / UK | 20 / 20 | — | Brand explanation; weak as the sole acquisition category |
| longevity clinic london | UK | 210 | 25 | Planned London discovery page |
| longevity clinics london | UK | 110 | 27 | Same London page; no duplicate singular/plural pages |
| biohacking london | UK | 170 | 16 | London page/services; mixed clinic and event intent in sampled SERP |
| functional medicine london | UK | 390 | 34 | London type filtering; dedicated indexable category only when useful |
| longevity clinics | UK | 170 | 23 | Map hub; support country/city discovery |
| longevity clinic uk | UK | 90 | 26 | Planned UK country page |
| longevity clinic near me | US | 390 | 50 | Useful location discovery; not the easiest initial ranking objective |
| longevity clinics | US | 2,400 | 46 | Broad hub opportunity; meaningful competition, not a quick-win promise |

### What changes the plan

- **Prefer concrete jobs to an invented category.** “Digital health twin” has less measured volume than symptom tracking or personal health records in this sample. Keep the term, explain it, and acquire through familiar tasks.
- **Avoid chasing only the biggest head term.** “Symptom tracker” is 2,900 US searches with difficulty 71, versus 480/37 for “symptom tracker app.” “AI health app” is 210/63. The better opportunity is intent fit and evidence, not volume alone.
- **London has demand, not a vacant SERP.** The five sampled “longevity clinic london” results are direct providers: Harley Street Physicians, LV8, HUM2N, London Regenerative Institute and Harpal Clinic. xHeal's city page should help compare providers and show connection status rather than imitate a clinic's treatment page.
- **Broad European demand cannot be inferred from English phrases alone.** “Longevity clinic berlin” returned 30 in Germany; Barcelona returned 10 in Spain. Zurich/Switzerland and Sofia/Bulgaria returned no volume in their local-country queries. Those are data gaps, not evidence of no clinics or no local-language demand.
- **Travel queries differ from local queries.** “Longevity clinic switzerland” returned 20 in the UK while the Swiss-country query returned no volume. Country and language matter.
- **Connection is a product benefit, not yet a proven head keyword.** “Connected health clinic” and “longevity directory” returned no volume in the UK sample. Use searched location/service language to introduce the differentiated sharing action.
- Do not add singular/plural variants or country snapshots together as a forecast of distinct visitors. They can overlap.

[The CSV](keywords.csv) retains all 42 observations, zero versus unavailable status, search features, source filenames and proposed canonical targets. Its mapping is editorial direction; a mapped future route should not be published before it has useful content.

## 5. AEO: make xHeal easy to explain and responsibly cite

The measured baseline is narrow: Semrush's **GB August 2026** dataset returned zero brand mentions and citations. It is not a live test of every assistant or every prompt. [Raw observation](raw/ai-visibility-gb.json).

### Highest-impact work

1. **Unify facts before adding more markup.** `public/llms.txt:5` states broad predictive validation, while the homepage qualifies historical alpha testing. `llms.txt:56` says all content is medically reviewed, but recent product articles do not all carry reviewer metadata. Scope these statements to supported evidence and actual review coverage.
2. **Add a direct product definition in normal HTML.** Example: “xHeal is an iOS health companion that brings together the records, wearable trends and notes a member chooses to add. Members can use this context for care conversations and share it with connected clinics through consent-based sharing.” Put product availability and limitations nearby.
3. **Make answers self-contained.** Add clear answers for what xHeal does, supported source types, free/paid boundaries, how clinic sharing works, what connected means, and what happens when access is withdrawn. Each answer should identify its subject without relying on an animation or preceding slogan.
4. **Publish a source-backed workflow and evidence page.** Link claims to the exact demonstration, source/date range and evaluation definition. Add actual reviewer/author accountability to health explanations. More adjectives do not make an answer more citable.
5. **Use the map's public facts as the asset.** A provider profile should answer location, provider type, source-backed services, contact, price information where known and current sharing availability. Keep personal health pictures private and outside indexing. City pages should explain real options and differences.
6. **Preserve HTML lists alongside the map.** A canvas with pins is insufficient for crawler extraction. Server-rendered facts, ordinary links, breadcrumbs and accurate structured data support retrieval and accessibility.

FAQ schema and `llms.txt` are supporting resources, not guarantees of rich results or AI recommendations. The site already has useful direct-answer FAQ blocks; strengthen their factual consistency instead of multiplying them mechanically.

### Repeatable AEO evaluation set

Use the same country/language and log engine, date, prompt, cited URL and factual errors:

- “What is xHeal, and what data can it use?”
- “Can xHeal share my health records with a clinic?”
- “Is xHeal a replacement for my doctor?”
- “What is free in xHeal?”
- “How can I prepare a health summary before a specialist appointment?”
- After map launch: “Which longevity clinics in London accept an xHeal health picture?”
- After map launch: “What does xHeal-connected mean?”

Score factual correctness and citations separately. Do not prompt an assistant to repeat a desired answer and call it independent visibility. Use first-party referrals/brand search and actual sharing activity alongside sampled citation tracking.

## 6. Competitor reality check for the map

| Claim supplied with the idea | Evidence found | Planning conclusion |
|---|---|---|
| The Biohacking Map has map/filter discovery | Its [map](https://thebiohackingmap.com/map/), [directory](https://thebiohackingmap.com/directory/) and [London page](https://thebiohackingmap.com/locations/london/) describe exactly that; London reports 32 entries | Map UX and European city pages alone are not differentiation |
| LongevityLion focuses on US/Canada, medically supervised clinics | Its [homepage](https://longevitylion.com/) states that scope and invites early listings | Scope verified as positioning; active inventory/verification quality not independently established |
| World Longevity Clinics tracks 55 / 18 / 104+ | Its [homepage](https://worldlongevityclinics.com/) reports those numbers; its [Europe article](https://worldlongevityclinics.com/news/best-longevity-clinics-europe-2026/) reports 23 clinics in eight European countries | “Europe is wide open” is not supported by this evidence |
| bioEDGE has about 28,000 locations and noisy categories | Retrieved [bioedgeclinic.com](https://bioedgeclinic.com/) reports 28,476; another [directory page](https://bioedgelongevity.com/clinics?tag=Anti-Aging+Clinic) reports 28,262 and includes broad categories; the sample contains physical therapy/podiatry | Counts differ by retrieved page; do not repeat 28,264 as a verified current total or infer how all data was collected |
| Healthspan Registry and LongevityFinders are known template directories | Searches surfaced related/similarly named sites, not conclusive identity matches | Keep these exact identities unverified until URLs are supplied; do not silently substitute Longevity Clinic Finder |
| Every competitor ends at a phone number | [World Longevity Clinics comparison](https://worldlongevityclinics.com/compare/) and [Longevity.Technology Clinics](https://longevity.technology/clinics/) show comparison/matching capabilities | Several go beyond phone numbers; a claim of universal absence is too broad |
| No directory can send health context to a clinic | No equivalent ongoing xHeal-style sharing was established in this bounded review; Longevity.Technology describes sharing submitted matching details | The existing sharing flow is a concrete xHeal advantage; exclusivity is unproven |

**Strategic conclusion:** Build broad discovery and a distinctive **map → chosen provider → consented health picture** handoff. The network advantage comes from real connections, identity accuracy, recurring use and maintained facts. Connection demonstrates an integration; it does not automatically prove clinical quality.

The [PRD](../../../tasks/prd-connected-clinic-map.md) specifies synchronized map/list UX, public profile data, separate status labels, existing-sharing integration, claim/correction flows, English city pages and phased data/indexation rollout. Unconnected listings remain useful and visible throughout.

## 7. Execution order

| Order | Work | Owner / size | Acceptance |
|---|---|---|---|
| 1 | Confirm newsletter/early-access receipt | Frontend + CRM owner / small–medium | Actual receipt and recoverable error path; no local-only success |
| 2 | Correct WHOOP comparison; define privacy, score and proof facts | Product + copy + relevant evidence owners / medium, evidence-dependent | One approved fact set, specific sources and no incompatible public promises |
| 3 | Reduce cross-route/3D/image loading cost | Frontend / medium | Production-equivalent mobile lab comparison; core content ready early; no unrelated laptop download on consumer/article initial load |
| 4 | Add literal metadata and a real sharing/health-picture demonstration | Copy + design + product / small–medium | Visitors can explain the product, first action and connected benefit accurately |
| 5 | Implement map contract/data/model and map/list vertical slice | Product/backend/frontend / multi-story | Broad eligible discovery, mixed statuses, selected recipient carried into existing sharing |
| 6 | Publish useful profiles/cities and entity/source improvements | Content/data/frontend / ongoing | Real HTML value, clean canonical ownership, sourced facts and maintained coverage |
| 7 | Measure activation, recipient use and search/citation quality | Growth/product / ongoing | Separate clicks, grants, reviews and actual visits; first-party baselines established |

These are sequencing estimates, not a promised delivery schedule. The strategist report includes specific candidate copy and buyer-comprehension checks. Existing design work is the foundation for these improvements.

## 8. Reproduce the local evidence

With the existing static preview running:

```bash
node docs/audits/2026-09-07/audit-rendered.mjs
node docs/audits/2026-09-07/summarize-keywords.mjs
```

The second command uses saved data and makes no paid calls. Lighthouse JSON reports include version, fetch time, simulated device settings, diagnostics and network evidence. Monid queries can be reconstructed from the named keyword files/CSV and report scopes; retrieve original runs using the IDs in the ledger.

**Owner review:** confirm exact free entitlements, score definitions, evidence/retention wording, biohacker listing eligibility and the sharing integration contract. The owner has already confirmed that sharing works and that both connected and researched listings belong on the map.
