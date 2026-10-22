"use client";

import { Link } from "@/i18n/navigation";
import AppDownloadLinks from "@/components/ui/AppDownloadLinks";
import { useAudience } from "@/components/AudienceProvider";

export default function ArticleAudienceAction() {
  const { isPro } = useAudience();
  return isPro ? (
    <Link href="/professionals#how-it-works" className="x-btn x-btn--primary mt-2">Explore Provider Workspace →</Link>
  ) : (
    <div className="mt-2">
      <AppDownloadLinks width={160} />
    </div>
  );
}
