// Builds /llms.txt (https://llmstxt.org) and /llms-full.txt from site content.
//
// This module only has type imports so the node test runner can load it
// without resolving the `@/` alias; `llms-source.ts` gathers the real inputs.

import type { BlogCategoryInfo, BlogPost } from "@/data/blog-posts";
import type { Guide, GuideCategoryInfo } from "@/data/guides";
import type { LlmsLink } from "@/data/llms-content";

export type LlmsSource = {
  origin: string;
  brandLine: string;
  summary: string;
  intro: string;
  availability: string[];
  availabilityLinks: LlmsLink[];
  productPages: LlmsLink[];
  authors: LlmsLink[];
  legalPages: LlmsLink[];
  blogTitles: Record<string, string>;
  blogSummaries: Record<string, string>;
  guideSummaries: Record<string, string>;
  optionalBlogCategories: Set<string>;
  posts: BlogPost[];
  blogCategories: BlogCategoryInfo[];
  guides: Guide[];
  guideCategories: GuideCategoryInfo[];
};

export const LLMS_INDEX_PATH = "/llms.txt";
export const LLMS_FULL_PATH = "/llms-full.txt";

const MONTHS: Record<string, string> = {
  Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
  Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12",
};

// Post dates are authored as "Feb 06, 2026". Parsing them with `Date` would
// apply the build machine's timezone, so read the parts directly.
export function isoDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const match = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(value.trim());
  if (!match || !MONTHS[match[1]]) return undefined;
  return `${match[3]}-${MONTHS[match[1]]}-${match[2].padStart(2, "0")}`;
}

function url(origin: string, path: string) {
  return new URL(path, origin).toString();
}

function oneLine(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function linkItem(origin: string, link: LlmsLink) {
  const summary = link.summary ? `: ${oneLine(link.summary)}` : "";
  return `- [${link.title}](${url(origin, link.path)})${summary}`;
}

function section(title: string, lines: string[]) {
  return lines.length ? [`## ${title}`, "", ...lines].join("\n") : "";
}

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
};

function decodeEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
    if (name[0] === "#") {
      const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
    }
    return ENTITIES[name.toLowerCase()] ?? entity;
  });
}

function inline(html: string, origin: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**")
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, "*$2*")
    // `text()` decodes entities once for the whole string, href included.
    .replace(/<a\b[^>]*?href=(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi, (_, _q, href: string, text: string) => {
      const label = oneLine(text.replace(/<[^>]+>/g, ""));
      return `[${label}](${url(origin, href)})`;
    })
    .replace(/<[^>]+>/g, "");
}

function text(html: string, origin: string) {
  return decodeEntities(inline(html, origin))
    .split("\n")
    .map(oneLine)
    .join("\n")
    .trim();
}

function list(items: string, origin: string, ordered: boolean) {
  const entries = [...items.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)];
  return entries
    .map((entry, index) => `${ordered ? `${index + 1}.` : "-"} ${text(entry[1], origin)}`)
    .join("\n");
}

/**
 * Converts the article HTML authored in `src/data` to Markdown. It covers the
 * tags those files use: headings, paragraphs, flat lists, blockquotes, links
 * and emphasis. Embedded JSON-LD and microdata wrappers are dropped. Nested
 * lists or blockquotes are not supported; extend this when content needs them,
 * and the "no HTML remains" test will flag anything left unconverted. `headingDepth`
 * is the Markdown level an `<h2>` becomes, so articles nest under their title.
 */
export function htmlToMarkdown(html: string, origin: string, headingDepth = 3): string {
  const blocks: string[] = [];
  const stripped = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?div\b[^>]*>/gi, "\n");

  const pattern =
    /<(h[1-6]|p|ul|ol|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let cursor = 0;
  for (const match of stripped.matchAll(pattern)) {
    const loose = text(stripped.slice(cursor, match.index), origin);
    if (loose) blocks.push(loose);
    cursor = match.index + match[0].length;

    const tag = match[1].toLowerCase();
    const body = match[2];
    if (tag[0] === "h") {
      const level = Math.min(6, Math.max(1, Number(tag[1]) - 2 + headingDepth));
      blocks.push(`${"#".repeat(level)} ${oneLine(text(body, origin))}`);
    } else if (tag === "ul" || tag === "ol") {
      blocks.push(list(body, origin, tag === "ol"));
    } else if (tag === "blockquote") {
      const quoted = htmlToMarkdown(body, origin, headingDepth) || text(body, origin);
      blocks.push(quoted.split("\n").map((line) => (line ? `> ${line}` : ">")).join("\n"));
    } else {
      blocks.push(text(body, origin));
    }
  }
  const tail = text(stripped.slice(cursor), origin);
  if (tail) blocks.push(tail);

  return blocks.filter(Boolean).join("\n\n");
}

type MediaItem = { type: "image" | "video"; src: string; alt: string; caption?: string };

function mediaMarkdown(label: string, items: MediaItem[], origin: string) {
  const plain = (value: string) => oneLine(value).replace(/[[\]]/g, "");
  return [
    `**${plain(label)}**`,
    "",
    ...items.map((item) => {
      const caption = item.caption ? `: ${oneLine(item.caption)}` : "";
      return `- [${item.type === "video" ? "Video" : "Image"}: ${plain(item.alt)}](${url(origin, item.src)})${caption}`;
    }),
  ].join("\n");
}

// Mirrors how the article page (`blog/[slug]/page.tsx`) places inline media:
// `media` markers take precedence over the image slider, an unknown media id
// fails, and a slider needs exactly one marker.
function postMarkdown(post: BlogPost, origin: string) {
  if (post.media) {
    const parts = post.content.split(/<!--blog-media:([a-z0-9-]+)-->/g);
    return parts
      .map((part, index) => {
        if (index % 2 === 0) return htmlToMarkdown(part, origin);
        const media = post.media?.find(({ id }) => id === part);
        if (!media) throw new Error(`Blog post ${post.slug} has unknown media ${part}`);
        return mediaMarkdown(media.label, media.items, origin);
      })
      .filter(Boolean)
      .join("\n\n");
  }

  if (post.imageSlider) {
    const parts = post.content.split("<!--blog-image-slider-->");
    if (parts.length !== 2) {
      throw new Error(`Blog post ${post.slug} must contain exactly one image slider marker`);
    }
    // English-only export; the page shows a translated eyebrow here.
    const slides = post.imageSlider.slides.map((slide) => ({ ...slide, type: "image" as const }));
    return [htmlToMarkdown(parts[0], origin), mediaMarkdown("Image gallery", slides, origin), htmlToMarkdown(parts[1], origin)]
      .filter(Boolean)
      .join("\n\n");
  }

  return htmlToMarkdown(post.content, origin);
}

function guidePath(guide: Guide) {
  return `/guides/${guide.category}/${guide.slug}`;
}

function guideKey(guide: Guide) {
  return `${guide.category}/${guide.slug}`;
}

function sortedGuides(source: LlmsSource) {
  const categoryOrder = source.guideCategories.map((category) => category.slug);
  return [...source.guides].sort(
    (a, b) =>
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
      a.order - b.order,
  );
}

function postsByCategory(source: LlmsSource) {
  return source.blogCategories
    .map((category) => ({
      category,
      posts: source.posts.filter((post) => post.category === category.slug),
    }))
    .filter((group) => group.posts.length > 0);
}

function postLink(source: LlmsSource, post: BlogPost): LlmsLink {
  return {
    title: source.blogTitles[post.slug] ?? post.title,
    path: `/blog/${post.slug}`,
    summary: source.blogSummaries[post.slug] ?? post.excerpt,
  };
}

function header(source: LlmsSource, title: string) {
  return [
    `# ${title}`,
    "",
    `> ${oneLine(source.summary)}`,
    "",
    `Brand line: ${source.brandLine}`,
    "",
    oneLine(source.intro),
  ].join("\n");
}

export function buildLlmsIndex(source: LlmsSource): string {
  const { origin } = source;
  const groups = postsByCategory(source);
  const required = groups.filter((group) => !source.optionalBlogCategories.has(group.category.slug));
  const optional = groups.filter((group) => source.optionalBlogCategories.has(group.category.slug));

  const guideSections = source.guideCategories
    .map((category) => {
      const guides = sortedGuides(source).filter((guide) => guide.category === category.slug);
      return section(
        `Guides: ${category.label}`,
        guides.map((guide) =>
          linkItem(origin, {
            title: guide.title,
            path: guidePath(guide),
            summary: source.guideSummaries[guideKey(guide)] ?? guide.description,
          }),
        ),
      );
    });

  const parts = [
    header(source, "xHeal"),
    `The full text of every article and guide listed below is available as one Markdown file: ${url(origin, LLMS_FULL_PATH)}`,
    section("Availability and sharing", [
      ...source.availability.map((line) => `- ${oneLine(line)}`),
      ...source.availabilityLinks.map((link) => linkItem(origin, link)),
    ]),
    section("Core Product Pages", source.productPages.map((link) => linkItem(origin, link))),
    ...guideSections,
    ...required.map((group) =>
      section(`Blog: ${group.category.label}`, group.posts.map((post) => linkItem(origin, postLink(source, post)))),
    ),
    section("Authors", source.authors.map((link) => linkItem(origin, link))),
    section("Optional", [
      linkItem(origin, { title: "Full text of articles and guides", path: LLMS_FULL_PATH }),
      ...optional.flatMap((group) =>
        group.posts.map((post) => {
          const link = postLink(source, post);
          return linkItem(origin, { ...link, title: `${group.category.label}: ${link.title}` });
        }),
      ),
      ...source.legalPages.map((link) => linkItem(origin, link)),
    ]),
  ];

  return `${parts.filter(Boolean).join("\n\n")}\n`;
}

function metadataLines(entries: Array<[string, string | undefined]>) {
  return entries.filter(([, value]) => value).map(([label, value]) => `- ${label}: ${value}`).join("\n");
}

function document(title: string, metadata: string, body: string) {
  return [`## ${title}`, "", metadata, "", body].join("\n");
}

export function buildLlmsFull(source: LlmsSource): string {
  const { origin } = source;
  const categoryLabel = (slug: string, categories: Array<{ slug: string; label: string }>) =>
    categories.find((category) => category.slug === slug)?.label ?? slug;

  const posts = postsByCategory(source).flatMap((group) => group.posts).map((post) =>
    document(
      post.title,
      metadataLines([
        ["URL", url(origin, `/blog/${post.slug}`)],
        ["Type", "Blog article"],
        ["Category", categoryLabel(post.category, source.blogCategories)],
        ["Author", post.author.role && !post.author.name.includes(post.author.role) ? `${post.author.name}, ${post.author.role}` : post.author.name],
        ["Reviewed by", post.reviewedBy],
        ["Published", isoDate(post.publishAt) ?? isoDate(post.date)],
        ["Updated", isoDate(post.lastUpdated)],
        ["Summary", oneLine(post.excerpt)],
      ]),
      postMarkdown(post, origin),
    ),
  );

  const guides = sortedGuides(source).map((guide) =>
    document(
      guide.title,
      metadataLines([
        ["URL", url(origin, guidePath(guide))],
        ["Type", "Guide"],
        ["Category", categoryLabel(guide.category, source.guideCategories)],
        ["Updated", isoDate(guide.updatedAt)],
        ["Scope", guide.productScope],
        ["Summary", oneLine(guide.description)],
      ]),
      htmlToMarkdown(guide.content, origin),
    ),
  );

  const preamble = [
    header(source, "xHeal: full text of articles and guides"),
    `This file contains the published blog articles and app guides from ${url(origin, "/")} as Markdown, generated from the same source as the website. The link index is ${url(origin, LLMS_INDEX_PATH)}. After the availability notes, each article and guide begins with a level-two heading followed by a metadata list that includes its canonical URL.`,
    section("Availability and sharing", source.availability.map((line) => `- ${oneLine(line)}`)),
  ].join("\n\n");

  return `${[preamble, ...posts, ...guides].join("\n\n---\n\n")}\n`;
}
