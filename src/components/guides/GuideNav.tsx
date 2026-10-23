import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

import Icon from "@/components/ui/Icon";
interface GuideNavProps {
  previousGuide?: { category: string; slug: string; title: string };
  nextGuide?: { category: string; slug: string; title: string };
  locale?: string;
  basePath?: string;
}

export default async function GuideNav({
  previousGuide,
  nextGuide,
  locale = "en",
  basePath = "/guides",
}: GuideNavProps) {
  if (!previousGuide && !nextGuide) return null;

  const t = await getTranslations({ locale, namespace: "Guides" });

  return (
    <nav className="flex flex-col sm:flex-row gap-4 mt-12 pt-8 border-t border-xborder">
      {/* Previous */}
      {previousGuide ? (
        <Link
          href={`${basePath}/${previousGuide.category}/${previousGuide.slug}`}
          className="group flex-1 flex flex-col gap-1 p-4 rounded-xl border border-xborder hover:border-xbrand/50 hover:bg-xcard/50 transition-all"
        >
          <div className="flex items-center gap-1.5 text-xtertiary">
            <Icon name="arrow_back" size={16} />
            <span className="t-caption">{t("previous")}</span>
          </div>
          <span className="t-body2 font-semibold text-xsecondary group-hover:text-xbrand transition-colors">
            {previousGuide.title}
          </span>
        </Link>
      ) : (
        <div className="flex-1" />
      )}

      {/* Next */}
      {nextGuide ? (
        <Link
          href={`${basePath}/${nextGuide.category}/${nextGuide.slug}`}
          className="group flex-1 flex flex-col gap-1 p-4 rounded-xl border border-xborder hover:border-xbrand/50 hover:bg-xcard/50 transition-all text-right"
        >
          <div className="flex items-center justify-end gap-1.5 text-xtertiary">
            <span className="t-caption">{t("next")}</span>
            <Icon name="arrow_forward" size={16} />
          </div>
          <span className="t-body2 font-semibold text-xsecondary group-hover:text-xbrand transition-colors">
            {nextGuide.title}
          </span>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </nav>
  );
}
