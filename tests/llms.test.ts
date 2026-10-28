import assert from "node:assert/strict";
import { test } from "node:test";
import { blogCategories, getBlogPosts } from "../src/data/blog-posts.ts";
import { getAllGuides, getGuideCategories } from "../src/data/guides.ts";
import * as content from "../src/data/llms-content.ts";
import { buildLlmsFull, buildLlmsIndex, htmlToMarkdown, isoDate, type LlmsSource } from "../src/lib/llms.ts";

const origin = "https://xheal.ai";

function source(overrides: Partial<LlmsSource> = {}): LlmsSource {
  return {
    origin,
    brandLine: content.llmsBrandLine,
    summary: content.llmsSummary,
    intro: content.llmsIntro,
    availability: content.llmsAvailability,
    availabilityLinks: content.llmsAvailabilityLinks,
    productPages: content.llmsProductPages,
    authors: content.llmsAuthors,
    legalPages: content.llmsLegalPages,
    blogTitles: content.llmsBlogTitles,
    blogSummaries: content.llmsBlogSummaries,
    guideSummaries: content.llmsGuideSummaries,
    optionalBlogCategories: content.llmsOptionalBlogCategories,
    posts: getBlogPosts("en"),
    blogCategories,
    guides: getAllGuides("en"),
    guideCategories: getGuideCategories("en"),
    ...overrides,
  };
}

const urls = (text: string) => [...text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);

test("index follows the llms.txt layout: H1, summary quote, then H2 link sections", () => {
  const index = buildLlmsIndex(source());
  const lines = index.split("\n");
  assert.equal(lines[0], "# xHeal");
  assert.equal(index.match(/^# /gm)?.length, 1);
  assert.match(index, /^> xHeal is a personal health companion/m);
  assert.ok(index.indexOf("\n## Optional\n") > index.lastIndexOf("\n## Blog: "), "Optional section comes last");
  assert.ok(index.endsWith("\n") && !index.endsWith("\n\n"));
});

test("index lists every published post and guide with an absolute, unprefixed URL", () => {
  const index = buildLlmsIndex(source());
  for (const post of getBlogPosts("en")) assert.ok(index.includes(`(${origin}/blog/${post.slug})`), post.slug);
  for (const guide of getAllGuides("en")) {
    assert.ok(index.includes(`(${origin}/guides/${guide.category}/${guide.slug})`), guide.slug);
  }
  for (const value of urls(index)) {
    const url = new URL(value);
    assert.equal(url.origin, origin, value);
    assert.doesNotMatch(url.pathname, /^\/(en|bg)(\/|$)/, value);
  }
  assert.ok(index.includes(`${origin}/llms-full.txt`));
});

test("curated summaries replace excerpts, and optional categories move to Optional", () => {
  const index = buildLlmsIndex(source());
  const slug = "how-to-know-which-lab-tests-to-order";
  assert.ok(index.includes(`- [${content.llmsBlogTitles[slug]}](${origin}/blog/${slug}): ${content.llmsBlogSummaries[slug]}`));
  const optional = index.slice(index.indexOf("\n## Optional\n"));
  for (const post of getBlogPosts("en").filter((p) => p.category === "newsletter")) {
    assert.ok(optional.includes(`/blog/${post.slug})`), post.slug);
  }
});

test("every curated title and summary points at existing content", () => {
  const posts = new Set(getBlogPosts("en").map((post) => post.slug));
  const guides = new Set(getAllGuides("en").map((guide) => `${guide.category}/${guide.slug}`));
  for (const slug of [...Object.keys(content.llmsBlogTitles), ...Object.keys(content.llmsBlogSummaries)]) {
    assert.ok(posts.has(slug), `Unknown blog slug: ${slug}`);
  }
  for (const key of Object.keys(content.llmsGuideSummaries)) assert.ok(guides.has(key), `Unknown guide: ${key}`);
});

test("title overrides apply in every index section, including Optional", () => {
  const newsletter = getBlogPosts("en").find((post) => post.category === "newsletter")!;
  const index = buildLlmsIndex(source({ blogTitles: { ...content.llmsBlogTitles, [newsletter.slug]: "Override" } }));
  assert.ok(index.includes(`[Newsletter: Override](${origin}/blog/${newsletter.slug})`));
  for (const [slug, title] of Object.entries(content.llmsBlogTitles)) {
    assert.ok(index.includes(`[${title}](${origin}/blog/${slug})`), slug);
  }
});

test("the unlisted provider guide collection stays out of both files", () => {
  for (const output of [buildLlmsIndex(source()), buildLlmsFull(source())]) {
    assert.doesNotMatch(output, /\/professionals?\/guides?\b/);
  }
});

test("full text contains every published post and guide as Markdown", () => {
  const full = buildLlmsFull(source());
  assert.ok(full.startsWith("# xHeal: full text of articles and guides\n"));
  const canonicals = [...full.matchAll(/^- URL: (\S+)$/gm)].map((m) => m[1]);
  assert.equal(canonicals.length, getBlogPosts("en").length + getAllGuides("en").length);
  assert.equal(new Set(canonicals).size, canonicals.length);
  assert.doesNotMatch(full, /<[a-z][a-z0-9]*\b[^>]*>/i, "no HTML tags remain");
  assert.doesNotMatch(full, /application\/ld\+json|"@context"/, "embedded JSON-LD is dropped");
  assert.doesNotMatch(full, /&(amp|lt|gt|quot|nbsp);/, "entities are decoded");
});

test("inline media and image sliders appear in the full text where the article places them", () => {
  const sections = buildLlmsFull(source()).split("\n\n---\n\n");
  const withMedia = getBlogPosts("en").filter((post) => post.media?.length || post.imageSlider);
  assert.ok(withMedia.length > 0);
  for (const post of withMedia) {
    const section = sections.find((part) => part.includes(`- URL: ${origin}/blog/${post.slug}\n`));
    assert.ok(section, post.slug);
    const items = post.media
      ? post.media.flatMap((media) => {
          assert.ok(section.includes(`**${media.label}**`), `${post.slug}: ${media.label}`);
          return media.items;
        })
      : post.imageSlider!.slides;
    for (const item of items) assert.ok(section.includes(`](${origin}${item.src})`), `${post.slug}: ${item.src}`);
  }

  const [post] = getBlogPosts("en");
  const placed = buildLlmsFull(source({
    posts: [{
      ...post,
      content: "<p>Before.</p><!--blog-media:clip--><p>After.</p>",
      media: [{ id: "clip", label: "Walkthrough", items: [{ type: "video", src: "/v.mp4", poster: "/p.jpg", alt: "Demo", caption: "Shown at the stand." }] }],
    }],
  }));
  assert.ok(placed.includes(`Before.\n\n**Walkthrough**\n\n- [Video: Demo](${origin}/v.mp4): Shown at the stand.\n\nAfter.`));
  assert.throws(
    () => buildLlmsFull(source({ posts: [{ ...post, content: "<!--blog-media:missing-->", media: [] }] })),
    /unknown media missing/,
  );
});

test("htmlToMarkdown converts the tags used by articles", () => {
  const html = [
    "<h2>Title</h2><p>Read <strong>this</strong> and <a href='/support'>contact us</a> &amp; more.</p>",
    "<ul><li>One</li><li>Two</li></ul><ol><li>First</li><li>Second</li></ol>",
    "<blockquote><strong>Note:</strong> Careful.</blockquote>",
    '<script type="application/ld+json">{"@type":"FAQPage"}</script><!--blog-image-slider-->',
    '<div itemscope><h3 itemprop="name">Q?</h3><div><p itemprop="text">A.</p></div></div>',
  ].join("\n");
  assert.equal(
    htmlToMarkdown(html, origin),
    [
      "### Title",
      `Read **this** and [contact us](${origin}/support) & more.`,
      "- One\n- Two",
      "1. First\n2. Second",
      "> **Note:** Careful.",
      "#### Q?",
      "A.",
    ].join("\n\n"),
  );
});

test("htmlToMarkdown decodes entities once, including inside link targets", () => {
  assert.equal(
    htmlToMarkdown("<p>&amp;lt;tag&amp;gt; <a href='/blog?a=1&amp;b=2'>x</a></p>", origin),
    `&lt;tag&gt; [x](${origin}/blog?a=1&b=2)`,
  );
});

test("isoDate reads authored dates without a timezone shift", () => {
  assert.equal(isoDate("Feb 06, 2026"), "2026-02-06");
  assert.equal(isoDate("2026-07-20T09:00:00+03:00"), "2026-07-20");
  assert.equal(isoDate("not a date"), undefined);
  assert.equal(isoDate(undefined), undefined);
});
