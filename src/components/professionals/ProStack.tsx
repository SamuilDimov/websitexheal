import { useTranslations } from "next-intl";
import Icon from "@/components/ui/Icon";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Image from "next/image";

/**
 * Six workspace modules, each with an icon and a short description.
 * The unnumbered grid presents workspace areas rather than sequential steps.
 */
const MODULES = [
  { key: "analytics", icon: "monitoring" },
  { key: "services", icon: "storefront" },
  { key: "appointments", icon: "event_note" },
  { key: "clients", icon: "groups" },
  { key: "documents", icon: "description" },
  { key: "intent", icon: "target" },
] as const;

export default function ProStack() {
  const t = useTranslations("Pro");

  return (
    <section id="workspace" aria-labelledby="pro-stack-heading" className="scroll-mt-[88px] bg-xbg">
      <div className="x-container x-section flex flex-col gap-12 md:gap-16">
        <ScrollReveal>
          <div className="flex flex-col gap-4">
            <h2
              id="pro-stack-heading"
              className="t-display2 text-xprimary max-w-[24ch]"
            >
              {t("stackHeading")}
            </h2>
            <p className="t-lead text-xsecondary max-w-[60ch]">{t("stackLead")}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <figure>
            <a
              href="/images/provider-workspace-current.webp"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("stackScreenshotOpen")}
              className="block overflow-hidden rounded-2xl border border-xborder-subtle focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-xbrand"
            >
              <Image
                src="/images/provider-workspace-current.webp"
                alt={t("stackScreenshotAlt")}
                width={1998}
                height={1052}
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="h-auto w-full"
              />
            </a>
            <figcaption className="mt-4 flex flex-col gap-1 t-caption text-xtertiary">
              <span>{t("stackScreenshotCaption")}</span>
              <span>{t("stackScreenshotNote")}</span>
            </figcaption>
          </figure>
        </ScrollReveal>

        <ul role="list" className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module, index) => (
            <li key={module.key}>
              <ScrollReveal delay={index * 70}>
                <div className="grid grid-cols-[24px_1fr] items-start gap-x-3 gap-y-2 border-t border-xborder-subtle pt-5">
                  <span className="pro-stack__icon">
                    <Icon name={module.icon} size={19} />
                  </span>
                  <p className="pro-stack__title">{t(`stack${index + 1}Title`)}</p>
                  <p className="col-start-2 text-[15px] leading-relaxed text-xsecondary">{t(`stack${index + 1}Body`)}</p>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
