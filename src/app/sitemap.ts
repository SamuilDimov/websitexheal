import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/data/blog-posts";
import { getAllGuides } from "@/data/guides";
import { routing } from "@/i18n/routing";
import { absoluteUrl, localizedPath } from "@/lib/site";
import { getCities, getClinics, getCountries } from "@/data/clinic-catalog";
import { proFeatureHref, proFeatures } from "@/data/pro-features/registry";

const LOCALES = routing.locales;
const ENGLISH_LOCALE = routing.defaultLocale;
const LAST_MODIFIED = new Date("2026-09-09");

export const dynamic = "force-static";

const PRO_FEATURES_UPDATED = new Date("2026-11-01");

type StaticPage = {
  path: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
  lastModified?: Date;
};

const STATIC_PAGES: StaticPage[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/professionals", changeFrequency: "monthly", priority: 0.9 },
  { path: "/clinics", changeFrequency: "weekly", priority: 0.9 },
  { path: "/clinics/methodology", changeFrequency: "monthly", priority: 0.5 },
  { path: "/how-we-handle-data", changeFrequency: "monthly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.9 },
  { path: "/support", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-conditions", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookie-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/workouts", changeFrequency: "monthly", priority: 0.8 },
  { path: "/nutrition", changeFrequency: "monthly", priority: 0.8 },
  { path: "/mindfulness", changeFrequency: "monthly", priority: 0.8 },
  { path: "/chat-with-your-health", changeFrequency: "monthly", priority: 0.8 },
  { path: "/flare-up-trigger-patterns", changeFrequency: "monthly", priority: 0.8 },
  { path: "/health-awareness", changeFrequency: "monthly", priority: 0.8 },
  { path: "/health-timeline", changeFrequency: "monthly", priority: 0.8 },
  { path: "/log-life-events", changeFrequency: "monthly", priority: 0.8 },
  { path: "/specialist-ready-reports", changeFrequency: "monthly", priority: 0.8 },
  { path: "/guides", changeFrequency: "weekly", priority: 0.9 },
  { path: "/team/trifon-getsov", changeFrequency: "monthly", priority: 0.7 },
  ...proFeatures.map(({ slug }) => ({ path: proFeatureHref(slug), changeFrequency: "monthly" as const, priority: 0.8, lastModified: PRO_FEATURES_UPDATED })),
];

function staticEntry(
  page: StaticPage,
  locale: string
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(localizedPath(locale, page.path)),
    lastModified: page.lastModified ?? LAST_MODIFIED,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = STATIC_PAGES.flatMap((page) =>
    LOCALES.map((locale) => staticEntry(page, locale))
  );

  const blogPages: MetadataRoute.Sitemap = getBlogPosts("en").flatMap((post) => {
    const lastMod = post.lastUpdated
      ? new Date(post.lastUpdated)
      : new Date(post.date);

    return LOCALES.map((locale) => ({
      url: absoluteUrl(localizedPath(locale, `/blog/${post.slug}`)),
      lastModified: lastMod,
      changeFrequency: "monthly" as const,
      priority: post.featured ? 0.9 : 0.7,
    }));
  });

  // Published routes follow the enabled locale set.
  const guidePages: MetadataRoute.Sitemap = getAllGuides(
    ENGLISH_LOCALE
  ).flatMap((guide) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(
        localizedPath(locale, `/guides/${guide.category}/${guide.slug}`)
      ),
      lastModified: guide.updatedAt ? new Date(guide.updatedAt) : new Date("2026-09-07"),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))
  );

  const clinicPages: MetadataRoute.Sitemap = [
    ...getClinics().map((clinic) => ({ url: absoluteUrl(`/clinics/providers/${clinic.slug}`), lastModified: new Date(clinic.checkedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...getCountries().filter((c) => c.indexable).map((c) => staticEntry({ path: `/clinics/${c.slug}`, changeFrequency: "monthly", priority: 0.7 }, ENGLISH_LOCALE)),
    ...getCities().filter((c) => c.indexable).map((c) => staticEntry({ path: `/clinics/${c.country}/${c.slug}`, changeFrequency: "monthly", priority: 0.7 }, ENGLISH_LOCALE)),
  ];
  return [...staticPages, ...blogPages, ...guidePages, ...clinicPages];
}
