import assert from "node:assert/strict";
import test from "node:test";
import { isProviderShowcaseAsset, providerSiteMode } from "../scripts/provider-site-mode.mjs";

// The default mode, as an unconfigured build sees it.
delete process.env.PROVIDER_SITE_MODE;
const { getBlogPosts, getRelatedPosts } = await import("../src/data/blog-posts.ts");
const { llmsProductPages } = await import("../src/data/llms-content.ts");
const { proFeatures } = await import("../src/data/pro-features/registry.ts");

test("the provider site mode defaults to minimal and rejects unknown values", () => {
  assert.equal(providerSiteMode(undefined), "minimal");
  assert.equal(providerSiteMode(""), "minimal");
  assert.equal(providerSiteMode("full"), "full");
  assert.throws(() => providerSiteMode("Full"), /PROVIDER_SITE_MODE/);
});

test("the minimal provider site lists no practice feature pages", () => {
  assert.deepEqual(proFeatures, []);
  assert.deepEqual(llmsProductPages.filter(({ path }) => path.startsWith("/professionals/")), []);
  assert.ok(llmsProductPages.some(({ path }) => path === "/professionals"));
});

test("the minimal provider site hides the Provider Workspace article and its links", () => {
  const posts = getBlogPosts("en");
  assert.ok(posts.length > 0);
  assert.equal(posts.find(({ slug }) => slug === "xheal-provider-workspace"), undefined);
  for (const post of posts) {
    assert.doesNotMatch(post.content, /\/blog\/xheal-provider-workspace\b/, post.slug);
    assert.doesNotMatch(post.content, /provider-workspace-demo|images\/professionals\//, post.slug);
    assert.ok(!post.relatedSlugs?.includes("xheal-provider-workspace"), post.slug);
    assert.ok(!getRelatedPosts(post.slug).some(({ slug }) => slug === "xheal-provider-workspace"), post.slug);
  }
  // The product walkthrough shows workspace screens: no card preview or gallery for it.
  for (const post of posts) {
    assert.doesNotMatch(JSON.stringify(post), /sacred-vitality\/xheal-(overview|cover)\.mp4/, post.slug);
    for (const id of post.content.matchAll(/<!--blog-media:([a-z0-9-]+)-->/g)) {
      assert.ok(post.media?.some((group) => group.id === id[1] && group.items.length > 0), `${post.slug} ${id[1]}`);
    }
  }
  // Articles that linked to it now lead to the practice page.
  assert.match(posts.find(({ slug }) => slug === "xheal-at-health-optimisation-summit")!.content, /href="\/professionals"/);
});

test("a minimal export keeps only the hero laptop's Analytics screen", () => {
  for (const file of ["images/professionals/laptop-poster.webp", "images/professionals/laptop-poster-dark.webp", "images/professionals/screen-analytics.webp", "images/professionals/screen-analytics-dark.webp", "images/optimized/professionals-screen-analytics-1280.webp", "images/logo.svg"]) {
    assert.equal(isProviderShowcaseAsset(file), false, file);
  }
  for (const file of ["images/professionals/screen-appointments.webp", "images/optimized/professionals-video-inbox-640.webp", "videos/professionals/inbox.mp4", "images/guides/provider/workspace.webp", "images/blog/xheal-provider-workspace.jpg"]) {
    assert.equal(isProviderShowcaseAsset(file), true, file);
  }
});
