import { use } from "react";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import MilestoneTimeline from "@/components/about/MilestoneTimeline";

import PageHeader from "@/components/ui/PageHeader";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return buildMetadata({
    locale,
    path: "/about",
    title: t("about.title"),
    description: t("about.description"),
    translated: true,
  });
}

const timelineKeys = [
  "event1", "event3", "eventPersonalTrainer", "eventWellnessClinics", "event4", "event5", "eventDoctorPilots", "event6", "event7",
  "event8", "event9", "event10", "event11", "event12", "event13", "event14",
  "event15", "event16", "event17", "event18", "event19", "event20",
] as const;

const teamKeys = [
  { key: "trifon" as const, image: "/images/trifon.png" },
  { key: "kristiyan" as const, image: "/images/kristiyan.png" },
  { key: "kalin" as const, image: "/images/kalin.png" },
  { key: "nikolayK" as const, image: "/images/nikolay-k.png" },
];

const advisorKeys = [
  { key: "rayna" as const, image: "/images/rayna.jpg" },
  { key: "nikolayM" as const, image: "/images/nikolay-m.png" },
];

export default function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("About");

  return (
    <>
      <PageHeader title={t("heroTitle")} lead={t("heroSubtitle")} />

      <section className="x-container pb-16 md:pb-24" aria-labelledby="purpose-heading"><h2 id="purpose-heading" className="t-display2 max-w-[26ch]">Make your health history easier to use.</h2><p className="t-lead text-xsecondary mt-5 max-w-[62ch]">We build xHeal so people can bring records, wearable trends and everyday notes together, understand what changed and take useful context into their next appointment.</p><p className="t-body2 text-xsecondary mt-4 max-w-[68ch]">Personal experiences shaped the product. Our responsibility is to make its sources, sharing choices and limits clear. Founder stories describe individual experiences; they are not clinical validation.</p><div className="flex flex-wrap gap-6 mt-6"><Link href="/specialist-ready-reports#example-summary" className="x-link">See the health-summary example →</Link><Link href="/how-we-handle-data" className="x-link">How we handle data →</Link></div></section>

      {/* Team */}
      <section className="bg-xbg-2">
        <div className="x-container x-section flex flex-col gap-12">
          <div className="flex flex-col gap-4">
            <h2 className="t-display2 text-xprimary max-w-[20ch]">{t("teamHeading")}</h2>
          </div>

          <div className="grid grid-cols-2 gap-10 w-full max-[767px]:grid-cols-1">
            {teamKeys.map((member) => (
              <div
                key={member.key}
                className="grid grid-cols-[auto_1fr] gap-6 max-[767px]:grid-cols-1"
              >
                 <ResponsiveImage
                  src={member.image}
                  alt={t(`team.${member.key}.name`)}
                  width={200}
                  height={280}
                  sizes="(max-width: 767px) 280px, 160px"
                  className="w-[160px] h-[224px] object-cover rounded-[16px] ring-1 ring-xborder max-[767px]:w-full max-[767px]:h-auto max-[767px]:max-w-[280px]"
                />
                <div className="flex flex-col gap-2">
                  <h3 className="t-h3 text-xprimary">
                    {t(`team.${member.key}.name`)}
                  </h3>
                  <p className="t-h6 text-xbrand">
                    {t(`team.${member.key}.role`)}
                  </p>
                  <p className="t-body1 text-xsecondary">
                    {t(`team.${member.key}.bio`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Advisors */}
      <section className="bg-xbg">
        <div className="x-container x-section flex flex-col gap-12">
          <div className="flex flex-col gap-4">
            <h2 className="t-display2 text-xprimary max-w-[20ch]">{t("advisorsHeading")}</h2>
          </div>

          <div className="grid grid-cols-2 gap-10 w-full max-[767px]:grid-cols-1">
            {advisorKeys.map((advisor) => (
              <div
                key={advisor.key}
                className="grid grid-cols-[auto_1fr] gap-6 max-[767px]:grid-cols-1"
              >
                 <ResponsiveImage
                  src={advisor.image}
                  alt={t(`advisors.${advisor.key}.name`)}
                  width={200}
                  height={280}
                  sizes="(max-width: 767px) 280px, 160px"
                  className="w-[160px] h-[224px] object-cover rounded-[16px] ring-1 ring-xborder max-[767px]:w-full max-[767px]:h-auto max-[767px]:max-w-[280px]"
                />
                <div className="flex flex-col gap-2">
                  <h3 className="t-h3 text-xprimary">
                    {t(`advisors.${advisor.key}.name`)}
                  </h3>
                  <p className="t-h6 text-xbrand">
                    {t(`advisors.${advisor.key}.role`)}
                  </p>
                  <p className="t-body1 text-xsecondary">
                    {t(`advisors.${advisor.key}.bio`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-xbg-2" aria-labelledby="timeline-heading">
        <div className="x-container x-section flex flex-col gap-12 md:gap-16">
          <h2 id="timeline-heading" className="t-display2 text-xprimary max-w-[18ch]">{t("timelineHeading")}</h2>
          <MilestoneTimeline ariaLabel={t("timelineAriaLabel")} events={timelineKeys.map((eventKey) => ({ key: eventKey, date: t(`timeline.${eventKey}.date`), title: t(`timeline.${eventKey}.title`), description: t(`timeline.${eventKey}.description`) }))} />
        </div>
      </section>
    </>
  );
}
