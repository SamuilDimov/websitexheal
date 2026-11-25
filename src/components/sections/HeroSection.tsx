import { useTranslations } from "next-intl";
import AppDownloadLinks from "@/components/ui/AppDownloadLinks";
import ComplianceStrip from "@/components/sections/ComplianceStrip";
import DeviceCanvas from "@/components/ui/DeviceCanvas";

/**
 * Hero (redesign phase 2).
 *
 * One headline, one phone, one ask. The copy sits on a full-bleed hero wash;
 * the phone stands on the section's bottom edge. The category and first-source
 * hint introduce the appointment-preparation journey.
 *
 * The phone rises through a full 3D turn, follows the cursor, and tilts away
 * on scroll. Its canvas reserves the layout space throughout the animation.
 */
export default function HeroSection() {
  const t = useTranslations("Hero");

  return (
    <section id="hero" data-marketing-surface="hero" className="hero-panel relative overflow-hidden pt-[72px]">
      <div className="x-container relative">
        <div className="relative">
          {/* Copy and actions precede the device on mobile. On desktop the
              device spans both rows, preserving the original two-column hero. */}
          <div className="grid gap-10 pt-14 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-6 md:pt-24">
            <div className="flex flex-col items-start gap-6 md:col-span-7 md:col-start-1 md:row-start-1">
              <h1 className="t-display1 text-xprimary max-w-[13ch]">{t("heading")}</h1>
              <p className="t-lead text-xsecondary max-w-[46ch]">{t("lead")}</p>
            </div>

            <div className="flex flex-col items-start gap-6 pb-2 md:col-span-7 md:col-start-1 md:row-start-2 md:self-start md:pb-24">
              <AppDownloadLinks priority />

              <p className="t-caption text-xtertiary max-w-[52ch]">{t("startHint")}</p>
              <ComplianceStrip />
            </div>
            <div className="relative flex items-end justify-center md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:justify-end">
              <DeviceCanvas
                screen="/images/screens-hero.webp"
                screenDark="/images/screens-hero-dark.webp"
                poster="/images/closing-phone.webp"
                posterDark="/images/closing-phone-dark.webp"
                alt={t("phoneAlt")}
                posterSizes="(max-width: 536px) calc(59vw - 28px), (max-width: 767px) 288px, 330px"
                priority
                entrance="flip"
                scrollScope="#hero"
                parallax={0}
                className="hero-phone-slot w-[86%] max-w-[420px] md:w-full md:max-w-[480px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
