import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  BLOG_IMAGE_SLIDER_MARKER,
  getBlogPosts,
} from "@/data/blog-posts";
import ArticleCTA from "@/components/blog/ArticleCTA";
import ChatScreenshotSlider from "@/components/blog/ChatScreenshotSlider";
import ArticleMedia from "@/components/blog/ArticleMedia";
import RelatedPosts from "@/components/blog/RelatedPosts";
import MedicalDisclaimer from "@/components/blog/MedicalDisclaimer";
import { absoluteUrl, buildMetadata } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { breadcrumbs, organizationId } from "@/lib/structured-data";
import ResponsiveImage from "@/components/ui/ResponsiveImage";

import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return getBlogPosts(params.locale).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const posts = getBlogPosts(locale);
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const title = `${post.seoTitle || post.title} | xHeal Blog`;
  const description = post.metaDescription || post.excerpt;

  return buildMetadata({
    locale,
    path: `/blog/${post.slug}`,
    title,
    description,
    image: post.image,
    translated: true,
    article: {
      publishedTime: new Date(post.publishAt || post.date).toISOString(),
      modifiedTime: post.lastUpdated
        ? new Date(post.lastUpdated).toISOString()
        : undefined,
      authors: [post.author.name],
    },
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Blog" });
  const posts = getBlogPosts(locale);
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const headings: Array<{ id: string; text: string }> = [];
  const content = post.content.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").trim();
    const base = text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    const id = headings.some((heading) => heading.id === base) ? `${base}-${headings.length + 1}` : base;
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });

  const sliderContent = post.imageSlider
    ? content.split(BLOG_IMAGE_SLIDER_MARKER)
    : null;

  if (sliderContent && sliderContent.length !== 2) {
    throw new Error(
      `Blog post ${post.slug} must contain exactly one image slider marker`,
    );
  }

  const mediaContent = post.media
    ? content.split(/<!--blog-media:([a-z0-9-]+)-->/g)
    : null;

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BlogPosting",
        "@id": absoluteUrl(`/blog/${post.slug}#article`),
        headline: post.title, description: post.metaDescription || post.excerpt,
        mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`), image: absoluteUrl(post.image),
        inLanguage: "en", datePublished: new Date(post.publishAt || post.date).toISOString(),
        dateModified: new Date(post.lastUpdated || post.publishAt || post.date).toISOString(),
        author: post.author.name === "xHeal Team" ? { "@id": organizationId } : {
          "@type": "Person", name: post.author.name,
          ...(post.author.name === "Trifon Getsov" ? { "@id": absoluteUrl("/team/trifon-getsov#person"), url: absoluteUrl("/team/trifon-getsov") } : {}),
        },
        publisher: { "@id": organizationId },
      }} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }])} />
      <PageHeader title={post.title} />

      {/* Content */}
      <section className="bg-xbg">
        <div className="x-container pb-20 pt-2">
          {/* Cover spans the same container edge as cards and closing sections. */}
          <div className="overflow-hidden rounded-[20px] bg-xbg-2 ring-1 ring-xborder">
            <ResponsiveImage
              src={post.image}
              alt={post.imageAlt || post.title}
              sizes="(max-width: 639px) calc(100vw - 48px), (max-width: 1199px) calc(100vw - 80px), 1104px"
              loading="eager"
              fetchPriority="high"
              className={`aspect-[16/10] w-full md:aspect-[21/9] ${post.imageFit === "contain" ? "object-contain" : "object-cover"}`}
              style={{ objectPosition: post.imagePosition }}
            />
          </div>

          <div className="mt-8 grid grid-cols-1 gap-12 md:mt-12 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
            {/* Meta row; the sidebar carries these details on large screens. */}
            <div className="flex items-center gap-4 flex-wrap pb-3 border-b border-xborder lg:hidden">
              {/* Author */}
              <div className="flex items-center gap-2">
                <ResponsiveImage
                  src={post.author.image}
                  alt={post.author.name}
                  width={36}
                  height={36}
                  sizes="36px"
                  className="rounded-full object-cover ring-1 ring-xborder"
                  style={{ width: 36, height: 36 }}
                />
                <div>
                  <span className="t-body3 font-semibold text-xprimary block">
                    {post.author.name}
                  </span>
                  {post.author.role && (
                    <span className="t-caption text-xtertiary block">
                      {post.author.role}
                    </span>
                  )}
                  {post.reviewedBy && post.reviewedAt && post.reviewScope && (
                    <span className="t-caption text-xtertiary block">
                      Reviewed by {post.reviewedBy} · {post.reviewScope} · <time dateTime={post.reviewedAt}>{new Date(`${post.reviewedAt}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
                    </span>
                  )}
                </div>
              </div>

              <span className="text-xtertiary opacity-50">|</span>

              {/* Date */}
              <div className="flex items-center gap-1.5 text-xtertiary">
                <Icon name="calendar_today" size={16} />
                <span className="t-body3">
                  {post.date}
                  {post.lastUpdated && (
                    <span className="t-caption ml-1">
                      (Updated {post.lastUpdated})
                    </span>
                  )}
                </span>
              </div>

              <span className="text-xtertiary opacity-50">|</span>

              {/* Reading time */}
              <div className="flex items-center gap-1.5 text-xtertiary">
                <Icon name="schedule" size={16} />
                <span className="t-body3">
                  {post.readingTime} {t("minRead")}
                </span>
              </div>
            </div>

            {/* Article content */}
            {mediaContent ? (
              <div className="rich-text">
                {mediaContent.map((part, index) => {
                  if (index % 2 === 0) return <div key={index} dangerouslySetInnerHTML={{ __html: part }} />;
                  const media = post.media?.find(({ id }) => id === part);
                  if (!media) throw new Error(`Blog post ${post.slug} has unknown media ${part}`);
                  return <ArticleMedia key={part} media={media} />;
                })}
              </div>
            ) : post.imageSlider && sliderContent ? (
              <div className="rich-text">
                <div
                  dangerouslySetInnerHTML={{ __html: sliderContent[0] }}
                />
                <ChatScreenshotSlider
                  slides={post.imageSlider.slides}
                  labels={{
                    ariaLabel: t("sliderAriaLabel"),
                    carouselDescription: t("sliderCarouselDescription"),
                    slideDescription: t("sliderSlideDescription"),
                    eyebrow: t("sliderEyebrow"),
                    previous: t("sliderPrevious"),
                    next: t("sliderNext"),
                    screenshot: t("sliderScreenshot"),
                    of: t("sliderOf"),
                    hint: t("sliderHint"),
                  }}
                />
                <div
                  dangerouslySetInnerHTML={{ __html: sliderContent[1] }}
                />
              </div>
            ) : (
              <div
                className="rich-text"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            )}

            {/* Medical disclaimer */}
            <MedicalDisclaimer />

            {/* Author byline */}
            {post.author.name === "Trifon Getsov" && (
              <div className="flex items-start gap-5 p-6 rounded-[16px] border border-xborder bg-xcard">
                <Image
                  src={post.author.image}
                  alt={post.author.name}
                  width={72}
                  height={72}
                  className="rounded-full object-cover flex-shrink-0 ring-1 ring-xborder"
                  style={{ width: 72, height: 72 }}
                />
                <div className="flex flex-col gap-1.5">
                  <span className="t-h6 text-xprimary">
                    {post.author.name}
                  </span>
                  {post.author.role && (
                    <span className="t-body3 text-xtertiary">
                      {post.author.role}
                    </span>
                  )}
                  <p className="t-body3 text-xsecondary">
                    CEO and co-founder of xHeal. His four-year search for answers about his own health led him to build a clearer way to connect health records, wearable trends and everyday observations. He writes from his experience as a founder and xHeal user.
                  </p>
                  <Link
                    href="/team/trifon-getsov"
                    className="t-body3 text-xbrand hover:underline mt-1"
                  >
                    View full bio &rarr;
                  </Link>
                </div>
              </div>
            )}

            {/* Back link */}
            <Link
              href="/blog"
              className="t-button text-xbrand hover:underline mt-5"
            >
              &larr; {t("backToBlog")}
            </Link>

            {/* CTA */}
            <ArticleCTA category={post.category} />
          </div>

          <aside aria-label={t("inThisArticle")} className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28 flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <p className="t-data text-xtertiary">{t("writtenBy")}</p>
                <div className="flex items-center gap-3">
                  <ResponsiveImage
                    src={post.author.image}
                    alt=""
                    width={44}
                    height={44}
                    sizes="44px"
                    className="rounded-full object-cover ring-1 ring-xborder"
                    style={{ width: 44, height: 44 }}
                  />
                  <div>
                    <p className="t-body2 font-semibold text-xprimary">{post.author.name}</p>
                    {post.author.role && <p className="t-body3 text-xtertiary">{post.author.role}</p>}
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 border-y border-xborder py-5">
                <div className="flex flex-col gap-1">
                  <dt className="t-data text-xtertiary">{t("published")}</dt>
                  <dd className="t-body3 text-xprimary">{post.date}</dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="t-data text-xtertiary">{t("minRead")}</dt>
                  <dd className="t-body3 text-xprimary">{post.readingTime}</dd>
                </div>
                {post.lastUpdated && (
                  <div className="col-span-2 flex flex-col gap-1">
                    <dt className="t-data text-xtertiary">{t("updated")}</dt>
                    <dd className="t-body3 text-xprimary">{post.lastUpdated}</dd>
                  </div>
                )}
              </dl>

              {headings.length > 1 && (
                <nav aria-label={t("inThisArticle")} className="flex flex-col gap-3">
                  <p className="t-data text-xtertiary">{t("inThisArticle")}</p>
                  <ol className="flex flex-col gap-2.5">
                    {headings.map((heading) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`} className="t-body3 text-xsecondary transition-colors hover:text-xprimary">
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </div>
          </aside>
          </div>

          {/* Related posts use the full container so cards align with the sections below. */}
          <RelatedPosts currentSlug={slug} />
        </div>
      </section>
    </>
  );
}
