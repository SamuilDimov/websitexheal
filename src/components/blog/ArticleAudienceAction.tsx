"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { APP_STORE_URL } from "@/lib/site";
import { useAudience } from "@/components/AudienceProvider";

export default function ArticleAudienceAction({ appStoreAlt }: { appStoreAlt: string }) {
  const { isPro } = useAudience();
  return isPro ? (
    <Link href="/professionals#how-it-works" className="x-btn x-btn--primary mt-2">Explore Provider Workspace →</Link>
  ) : (
    <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" data-magnetic className="mt-2">
      <Image src="/images/app-store-badge.svg" alt={appStoreAlt} width={160} height={53} className="hover:opacity-90 transition-opacity" />
    </a>
  );
}
