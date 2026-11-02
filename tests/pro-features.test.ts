import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import type { ProFeatureContent, ProFeatureMedia } from "../src/data/pro-features/types.ts";

// The registry is empty in the minimal provider site; check the full set.
process.env.PROVIDER_SITE_MODE = "full";
const { proFeatures } = await import("../src/data/pro-features/registry.ts");

const pages: ProFeatureContent[] = await Promise.all(
  proFeatures.map(async ({ slug }) => (await import(`../src/data/pro-features/${slug}.ts`)).default),
);

const media = (page: ProFeatureContent) =>
  [page.hero, ...page.workflow.steps.map((step) => step.media)].filter((item): item is ProFeatureMedia => item !== undefined);

// Copy rules from docs/pro-feature-pages.md that a reviewer should not have to re-check by eye.
const HYPE = /\b(seamless(ly)?|revolutionary|unlock|supercharge|effortless(ly)?|game.?changing|best.in.class|world.class|cutting.edge)\b|!/i;
const UNSOURCED_COMPLIANCE = /\b(HIPAA|GDPR|SOC ?2|ISO ?27001|encrypt(ed|ion)?)\b/i;

test("every registered Provider Workspace feature has a matching, well-formed page", () => {
  assert.equal(new Set(proFeatures.map(({ slug }) => slug)).size, proFeatures.length);
  for (const page of pages) {
    const at = `/professionals/${page.slug}`;
    assert.ok(proFeatures.some(({ slug }) => slug === page.slug), at);
    assert.ok(page.metaTitle.length <= 60 && page.metaTitle.endsWith("| xHeal"), `${at} metaTitle`);
    assert.ok(page.metaDescription.length >= 120 && page.metaDescription.length <= 160, `${at} metaDescription ${page.metaDescription.length}`);
    assert.ok(page.workflow.steps.length >= 2 && page.workflow.steps.length <= 4, `${at} workflow steps`);
    assert.ok(page.faqs.length >= 3 && page.faqs.length <= 5, `${at} faqs`);
    assert.ok(page.boundaries.items.length >= 2 && page.boundaries.items.length <= 4, `${at} boundaries`);
    assert.ok(page.related.length >= 2 && page.related.length <= 3 && !page.related.includes(page.slug), `${at} related`);
    for (const slug of page.related) assert.ok(proFeatures.some((item) => item.slug === slug), `${at} related ${slug}`);
  }
});

test("feature pages only use existing, non-repeated product media", () => {
  for (const page of pages) {
    const files = media(page);
    assert.equal(new Set(files.map((item) => item.src)).size, files.length, `${page.slug} repeats media`);
    for (const item of files) {
      assert.ok(existsSync(`public${item.src}`), `${page.slug}: missing ${item.src}`);
      if (item.kind === "video") assert.ok(existsSync(`public${item.poster}`), `${page.slug}: missing ${item.poster}`);
      assert.ok(item.alt.length > 20, `${page.slug}: alt text for ${item.src}`);
    }
  }
});

test("feature copy, alt text and captions avoid hype and unsourced compliance claims", () => {
  for (const page of pages) {
    // File paths are not copy; everything a reader or screen reader meets is.
    const copy = JSON.stringify(page, (key, value) => (key === "src" || key === "poster" ? undefined : value));
    assert.doesNotMatch(copy, HYPE, page.slug);
    assert.doesNotMatch(copy, UNSOURCED_COMPLIANCE, page.slug);
  }
});

test("guide screenshots are captioned as demonstration data", () => {
  for (const page of pages) {
    for (const item of media(page)) {
      if (!item.src.startsWith("/images/guides/")) continue;
      assert.match(item.caption ?? "", /demonstration|fictional/i, `${page.slug}: ${item.src} caption`);
    }
  }
});
