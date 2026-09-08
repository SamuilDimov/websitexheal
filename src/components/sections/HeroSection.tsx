import Image from "next/image";
import { useTranslations } from "next-intl";
import { APP_STORE_URL } from "@/lib/site";
import Icon from "@/components/ui/Icon";
import RollText from "@/components/ui/RollText";
import DeviceCanvas from "@/components/ui/DeviceCanvas";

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
 * The phone is a live 3D model (`HeroModel`), not a render sequence.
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
                <a href="#example-summary" className="x-link t-button-sm" data-magnetic data-marketing-action="summary-example">
                  <span data-magnetic-inner>
                    <RollText>{t("secondaryCta")}</RollText>
                    <Icon name="arrow_forward" size={16} />
                  </span>
                </a>
              </div>

              <p className="t-caption text-xtertiary max-w-[52ch]">{t("disclaimer")}</p>
            </div>
            <div className="relative flex items-end justify-center md:col-span-5 md:col-start-8 md:row-span-2 md:row-start-1 md:justify-end">
              <DeviceCanvas
                screen="/images/screens-hero.webp"
                poster="/images/closing-phone.webp"
                alt={t("phoneAlt")}
                posterSizes="(max-width: 536px) calc(59vw - 28px), (max-width: 767px) 288px, 330px"
                priority
                entrance="flip"
                scrollScope="#hero"
                parallax={0}
                className="w-[86%] max-w-[420px] md:w-full md:max-w-[480px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
