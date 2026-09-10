import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

export default function ComplianceStrip({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("Compliance");

  return (
    <section aria-label={t("label")} className="mt-4 flex w-full flex-col items-start gap-4">
      <ul aria-label={t("badgesLabel")} className={`flex flex-wrap items-center gap-y-4 ${compact ? "gap-x-4" : "gap-x-6 md:gap-x-8"}`}>
        <li className="flex items-center gap-3">
          <Image src="/images/hipaa-compliant.png" alt="" width={48} height={48} className="size-10 shrink-0 object-contain sm:size-12" />
          <span className="t-body3 text-xsecondary">{t("hipaaLabel")}</span>
        </li>
        <li className="flex items-center gap-3">
          <Image src="/images/gdpr-compliant.png" alt="" width={48} height={48} className="size-10 shrink-0 object-contain sm:size-12" />
          <span className="t-body3 text-xsecondary">{t("gdprLabel")}</span>
        </li>
        <li className="flex items-center gap-3">
          <Image src="/images/soc2-compliant.svg" alt="" width={48} height={48} className="size-10 shrink-0 object-contain sm:size-12" />
          <span className="t-body3 text-xsecondary">{t("soc2Label")}</span>
        </li>
      </ul>
      <Link href="/privacy-policy" className="x-link t-button-sm">{t("privacyLink")} →</Link>
    </section>
  );
}
