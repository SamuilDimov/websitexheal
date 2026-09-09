import Image from "next/image";
import { useTranslations } from "next-intl";
import { APP_STORE_URL } from "@/lib/site";
import Icon from "@/components/ui/Icon";
import ResponsiveImage from "@/components/ui/ResponsiveImage";

/**
 * Hero (redesign phase 2).
 *
 * One headline, one phone, one ask. The copy sits on a full-bleed hero wash
 * over the page-wide `DotDome` layer (mounted in `page.tsx`); the phone
 * stands on the section's bottom edge. Samuil cut the mono eyebrow and the
 * proof strip (parameters, standards, setup time) from here — the headline
 * now opens the page cold. The strings stay in the catalog: Proof still uses
 * the standards line, and `Hero.eyebrow`/`proof1-3` are one edit from coming
 * back.
 *
 * The rendered phone has a CSS entrance, idle motion and pointer tilt inside
 * a fixed layout slot, so animation never moves the surrounding content.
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
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="x-store-badge"
                  data-magnetic
                >
                  <Image
                    src="/images/app-store-badge.svg"
                    alt={t("downloadOnAppStore")}
                    width={168}
                    height={56}
                    priority
                  />
                </a>
                <a href="#example-summary" className="x-link t-button-sm" data-marketing-action="summary-example">
                  {t("secondaryCta")}
                  <Icon name="arrow_forward" size={16} />
                </a>
              </div>

              <p className="t-caption text-xtertiary max-w-[52ch]">{t("disclaimer")}</p>
            </div>
            <div className="relative flex items-end justify-center md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:justify-end">
              <div className="hero-phone-slot relative aspect-[1494/2364] w-[86%] max-w-[420px] md:w-full md:max-w-[480px]">
                <div className="hero-phone__tilt absolute inset-x-0 inset-y-5" data-tilt>
                  <div className="hero-phone relative h-full w-full">
                    <ResponsiveImage
                      src="/images/closing-phone.webp"
                      alt={t("phoneAlt")}
                      sizes="(max-width: 536px) calc(59vw - 28px), (max-width: 767px) 288px, 330px"
                      loading="eager"
                      fetchPriority="high"
                      data-hero-phone
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
