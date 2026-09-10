"use client";

import { useTranslations } from "next-intl";
import LeadForm from "@/components/LeadForm";
import { Link } from "@/i18n/navigation";

const MODEL_SOURCE = "https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4";
const MODEL_LICENCE = "https://creativecommons.org/licenses/by/4.0/";

export default function ProClosing() {
  const t = useTranslations("Pro");
  return <section id="book-demo" data-dome-section="closing" aria-labelledby="pro-closing-heading" className="relative scroll-mt-[88px]">
    <span id="early-access" aria-hidden="true" className="absolute top-0 scroll-mt-[88px]" />
    <div className="x-container x-section grid gap-12 md:grid-cols-12 md:gap-10">
      <div className="md:col-span-6">
        <p className="t-eyebrow text-xtertiary">{t("closingEyebrow")}</p>
        <h2 id="pro-closing-heading" className="t-display2 text-xprimary mt-4 max-w-[16ch]">{t("closingHeading")}</h2>
        <p className="t-lead text-xsecondary mt-5 max-w-[44ch]">{t("closingBody")}</p>
        <p className="t-body2 text-xtertiary mt-8">{t("closingEmailHint")} <a href="mailto:support@xheal.ai" className="text-xlink underline underline-offset-4">{t("closingEmail")}</a></p>
        <Link href="/clinics/submit" prefetch={false} className="x-link mt-5">List or connect your practice →</Link>
        <p className="t-caption text-xtertiary mt-6">{t.rich("credit", {
          author: (chunks) => <a href={MODEL_SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{chunks}</a>,
          license: (chunks) => <a href={MODEL_LICENCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{chunks}</a>,
        })}</p>
      </div>
      <div className="md:col-span-6 md:pl-6"><LeadForm kind="professional" /></div>
    </div>
  </section>;
}
