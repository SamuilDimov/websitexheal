"use client";

import { useTranslations } from "next-intl";
import LeadForm from "@/components/LeadForm";
import ProFaq from "@/components/professionals/ProFaq";

export default function ProClosing() {
  const t = useTranslations("Pro");
  return <section id="book-demo" data-dome-section="closing" aria-labelledby="pro-closing-heading" className="relative scroll-mt-[88px]">
    <span id="early-access" aria-hidden="true" className="absolute top-0 scroll-mt-[88px]" />
    <div className="x-container x-section">
      <div className="grid gap-10 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-10 md:gap-y-8">
        <div className="flex flex-col gap-4 md:col-span-6 md:col-start-1 md:row-start-1">
          <h2 id="pro-closing-heading" className="t-display2 text-xprimary max-w-[16ch]">{t("closingHeading")}</h2>
          <p className="t-lead text-xsecondary max-w-[40ch] text-balance">{t("closingBody")}</p>
        </div>
        <div className="min-w-0 md:col-span-6 md:col-start-7 md:row-start-1 md:row-span-2 md:self-start md:pl-6">
          <LeadForm kind="professional" />
        </div>
        <div className="md:col-span-6 md:col-start-1 md:row-start-2">
          <p className="t-body2 text-xtertiary">{t("closingEmailHint")} <a href="mailto:support@xheal.ai" className="text-xlink underline underline-offset-4">{t("closingEmail")}</a></p>
        </div>
      </div>
    </div>
    <ProFaq />
  </section>;
}
