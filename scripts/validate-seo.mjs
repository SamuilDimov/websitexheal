import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const source = readFileSync(
  new URL("../src/data/blog-posts.ts", import.meta.url),
  "utf8"
);
const legalSource = readFileSync(
  new URL("../src/data/legal-content.ts", import.meta.url),
  "utf8"
);

function loadDataModule(relativePath) {
  const moduleSource = readFileSync(
    new URL(relativePath, import.meta.url),
    "utf8"
  );
  const transpiled = ts.transpileModule(moduleSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  const loaded = { exports: {} };
  // Relative TypeScript imports between data modules load the same way.
  const requireFromModule = (specifier) =>
    specifier.startsWith(".") && specifier.endsWith(".ts")
      ? loadDataModule(new URL(specifier, new URL(relativePath, import.meta.url)))
      : createRequire(new URL(relativePath, import.meta.url))(specifier);
  Function("exports", "module", "require", transpiled)(
    loaded.exports,
    loaded,
    requireFromModule
  );
  return loaded.exports;
}

const { BLOG_IMAGE_SLIDER_MARKER, getBlogPosts, getRelatedPosts } =
  loadDataModule("../src/data/blog-posts.ts");
const { getAllGuides, getGuideCategories, getCategoryLabel } = loadDataModule(
  "../src/data/guides.ts"
);
const { routing } = loadDataModule("../src/i18n/routing.ts");
const errors = [];

if (/href=["']\/en(?:\/|["'])/.test(source)) {
  errors.push("Blog content contains a redirecting /en link");
}

if (/<a\b[^>]*href=["']https?:\/\/[^"']+["'][^>]*>\s*https?:\/\//i.test(legalSource)) {
  errors.push("Legal content contains a naked visible URL anchor");
}

const bulgarianLegalSource = legalSource.split("const legalBg: LegalPages =")[1] ?? "";
for (const route of ["cookie-policy", "privacy-policy", "terms-conditions"]) {
  if (bulgarianLegalSource.includes(`href="/${route}`)) {
    errors.push(`Bulgarian legal content links to the unprefixed /${route} route`);
  }
}

for (const locale of routing.locales) {
  const renderedTitles = new Map();

  for (const post of getBlogPosts(locale)) {
    const mediaIds = [...post.content.matchAll(/<!--blog-media:([a-z0-9-]+)-->/g)].map((match) => match[1]);
    const media = post.media ?? [];
    if (media.length && post.imageSlider) errors.push(`${locale}/${post.slug} mixes article media with the legacy slider`);
    if (new Set(mediaIds).size !== mediaIds.length || new Set(media.map(({ id }) => id)).size !== media.length) {
      errors.push(`${locale}/${post.slug} has duplicate media IDs`);
    }
    if (mediaIds.length !== media.length || media.some(({ id, items }) => !mediaIds.includes(id) || items.length === 0)) {
      errors.push(`${locale}/${post.slug} has mismatched media markers or empty media`);
    }
    const assets = [post.image, post.previewVideo, ...media.flatMap(({ items }) => items.flatMap((item) =>
      item.type === "video" ? [item.src, item.poster, item.webm] : [item.src]
    ))].filter(Boolean);
    for (const asset of assets) {
      if (!asset.startsWith("/") || !existsSync(new URL(`../public${asset}`, import.meta.url))) {
        errors.push(`${locale}/${post.slug} is missing local media: ${asset}`);
      }
    }
    const sliderMarkerCount = post.content.split(
      BLOG_IMAGE_SLIDER_MARKER,
    ).length - 1;

    if (post.imageSlider && sliderMarkerCount !== 1) {
      errors.push(
        `${locale}/${post.slug} has an image slider but ${sliderMarkerCount} slider markers`,
      );
    }
    if (!post.imageSlider && sliderMarkerCount > 0) {
      errors.push(`${locale}/${post.slug} has a slider marker without slider data`);
    }
    if (post.imageSlider && post.imageSlider.slides.length < 2) {
      errors.push(`${locale}/${post.slug} image slider has fewer than 2 slides`);
    }
    if (
      post.imageSlider &&
      new Set(post.imageSlider.slides.map((slide) => slide.src)).size !==
        post.imageSlider.slides.length
    ) {
      errors.push(`${locale}/${post.slug} image slider has duplicate images`);
    }

    const editorialTitle = `${post.title} | xHeal Blog`;
    const renderedTitle = `${post.seoTitle ?? post.title} | xHeal Blog`;
    const titleLength = Array.from(renderedTitle).length;

    if (Array.from(editorialTitle).length > 70 && !post.seoTitle) {
      errors.push(`${locale}/${post.slug} is missing seoTitle`);
    }

    if (titleLength > 70) {
      errors.push(`${locale}/${post.slug} metadata title is ${titleLength} characters`);
    }

    const duplicateSlug = renderedTitles.get(renderedTitle);
    if (duplicateSlug) {
      errors.push(
        `${locale}/${post.slug} duplicates the metadata title used by ${duplicateSlug}`
      );
    }
    renderedTitles.set(renderedTitle, post.slug);

    const posts = getBlogPosts(locale);
    const postsBySlug = new Map(posts.map((candidate) => [candidate.slug, candidate]));
    const related = getRelatedPosts(post.slug, 3, locale);
    const explicit = [...new Set(post.relatedSlugs ?? [])]
      .filter((slug) => slug !== post.slug && postsBySlug.has(slug))
      .slice(0, 3);

    if (related.length !== Math.min(3, posts.length - 1)) {
      errors.push(`${locale}/${post.slug} has ${related.length} related posts instead of 3`);
    }
    if (new Set(related.map((candidate) => candidate.slug)).size !== related.length) {
      errors.push(`${locale}/${post.slug} has duplicate related posts`);
    }
    if (related.some((candidate) => candidate.slug === post.slug)) {
      errors.push(`${locale}/${post.slug} includes itself as a related post`);
    }
    if (explicit.some((slug, index) => related[index]?.slug !== slug)) {
      errors.push(`${locale}/${post.slug} does not preserve explicit related-post order`);
    }
  }
}

const guidesEn = getAllGuides("en");
const categoriesEn = getGuideCategories("en");

// Mirrors the metadata title built by the guide detail route. validate-production
// rejects any sitemap page whose title exceeds 70 characters. Only enabled
// locales are published; retained Bulgarian drafts need not mirror English HTML.
for (const locale of routing.locales) {
  const renderedTitles = new Map();
  const renderedDescriptions = new Map();
  const guides = getAllGuides(locale);
  const slugs = new Set(guides.map((guide) => guide.slug));
  const categories = new Set(getGuideCategories(locale).map((category) => category.slug));
  if (slugs.size !== guides.length) errors.push(`${locale}/guides: duplicate guide slug`);

  for (const guide of guides) {
    const key = `${locale}/guides/${guide.category}/${guide.slug}`;
    for (const field of ["title", "description", "content"]) {
      if (!guide[field]?.trim()) errors.push(`${key}: ${field} is empty`);
    }
    if (!categories.has(guide.category)) errors.push(`${key}: unknown category`);
    for (const prerequisite of guide.prerequisites ?? []) {
      if (!slugs.has(prerequisite)) errors.push(`${key}: missing prerequisite ${prerequisite}`);
    }
    const title = `${guide.title} | ${getCategoryLabel(guide.category, locale)} | xHeal`;
    const length = Array.from(title).length;

    if (length > 70) {
      errors.push(`${key} metadata title is ${length} characters: ${title}`);
    }
    const duplicateTitle = renderedTitles.get(title);
    if (duplicateTitle) {
      errors.push(`${key} duplicates the metadata title used by ${duplicateTitle}`);
    } else renderedTitles.set(title, key);

    const duplicateDescription = renderedDescriptions.get(guide.description);
    if (duplicateDescription) {
      errors.push(
        `${key} duplicates the meta description used by ${duplicateDescription}`
      );
    } else renderedDescriptions.set(guide.description, key);
  }
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Blog metadata, related-post behavior, and ${guidesEn.length} guides in ${categoriesEn.length} categories are valid for enabled locales: ${routing.locales.join(", ")}.`
  );
}
