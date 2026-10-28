import { blogCategories, getBlogPosts } from "@/data/blog-posts";
import { getAllGuides, getGuideCategories } from "@/data/guides";
import {
  llmsAuthors,
  llmsAvailability,
  llmsAvailabilityLinks,
  llmsBlogSummaries,
  llmsBlogTitles,
  llmsBrandLine,
  llmsGuideSummaries,
  llmsIntro,
  llmsLegalPages,
  llmsOptionalBlogCategories,
  llmsProductPages,
  llmsSummary,
} from "@/data/llms-content";
import { routing } from "@/i18n/routing";
import type { LlmsSource } from "@/lib/llms";
import { SITE_ORIGIN } from "@/lib/site";

export function getLlmsSource(): LlmsSource {
  const locale = routing.defaultLocale;
  return {
    origin: SITE_ORIGIN,
    brandLine: llmsBrandLine,
    summary: llmsSummary,
    intro: llmsIntro,
    availability: llmsAvailability,
    availabilityLinks: llmsAvailabilityLinks,
    productPages: llmsProductPages,
    authors: llmsAuthors,
    legalPages: llmsLegalPages,
    blogTitles: llmsBlogTitles,
    blogSummaries: llmsBlogSummaries,
    guideSummaries: llmsGuideSummaries,
    optionalBlogCategories: llmsOptionalBlogCategories,
    posts: getBlogPosts(locale),
    blogCategories,
    guides: getAllGuides(locale),
    guideCategories: getGuideCategories(locale),
  };
}
