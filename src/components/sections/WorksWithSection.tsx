import { useTranslations } from "next-intl";
import Image from "next/image";
import { Camera, FilePlus2, NotebookPen } from "lucide-react";

/**
 * Works-with strip: where the data comes from. Sits directly under the hero.
 * Group health platforms, wearables/activity and personal records so a
 * visitor can scan for the sources they already use. The professionals page
 * reuses it with its own heading: the sources are the same, told to a practice.
 */
export default function WorksWithSection({ heading, description, plainLabels = false }: { heading?: string; description?: string; plainLabels?: boolean } = {}) {
  const t = useTranslations("Integrations");

  const groups = [
    {
      id: "health-platforms",
      label: t("healthPlatforms"),
      sources: [
        { icon: "apple_health", label: t("appleHealth") },
        { icon: "health_connect", label: "Health Connect" },
      ],
    },
    {
      id: "wearables-activity",
      label: t("wearablesActivity"),
      sources: [
        { icon: "polar", label: "Polar" },
        { icon: "suunto", label: "Suunto" },
        { icon: "strava", label: "Strava" },
        { icon: "whoop", label: "WHOOP" },
        { icon: "oura", label: "Oura Ring" },
        { icon: "withings", label: "Withings" },
        { icon: "fitbit", label: "Fitbit" },
        { icon: "garmin", label: "Garmin" },
        { icon: "apple_watch", label: t("appleWatch") },
      ],
    },
    {
      id: "records-logs",
      label: t("recordsLogs"),
      sources: [
        { icon: "my_chart", label: t("myChart") },
        { icon: "nhs", label: "NHS" },
        { icon: "lab_pdf", label: t("labPdfs") },
        { icon: "photos", label: t("photos") },
        { icon: "manual_logs", label: t("manualLogs") },
      ],
    },
  ] as const;

  return (
    <section
      aria-labelledby="works-with-heading"
      className="border-y x-hairline bg-xbg"
    >
      <div className="x-container py-8">
        <div className="mb-6 max-w-[62ch]">
          <h2 id="works-with-heading" className="t-body2 text-xsecondary">
            {heading ?? t("importText")}
          </h2>
          <p className="t-body3 text-xsecondary mt-3">{description ?? t("importDescription")}</p>
        </div>
        <div className="divide-y divide-xborder-subtle">
          {groups.map((group) => (
            <div key={group.id} className="grid gap-4 py-5 first:pt-0 last:pb-0 lg:grid-cols-[180px_1fr] lg:gap-8">
              <h3 id={group.id} className={`${plainLabels ? "t-body3 font-medium" : "t-eyebrow"} text-xtertiary lg:pt-2.5`}>{group.label}</h3>
              <ul role="list" aria-labelledby={group.id} className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4">
                {group.sources.map((source) => (
                  <li key={source.icon} className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-xborder-subtle bg-white shadow-[0_1px_2px_rgba(20,24,45,0.04)] grayscale">
                      <SourceMark kind={source.icon} />
                    </span>
                    <span className="min-w-0 text-[15px] leading-5 font-medium text-xprimary">{source.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SourceMark({
  kind,
}: {
  kind:
    | "apple_health"
    | "apple_watch"
    | "health_connect"
    | "whoop"
    | "strava"
    | "polar"
    | "suunto"
    | "oura"
    | "withings"
    | "fitbit"
    | "garmin"
    | "nhs"
    | "my_chart"
    | "lab_pdf"
    | "photos"
    | "manual_logs";
}) {
  const common = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "text-xsecondary",
  };
  switch (kind) {
    case "apple_health":
      return (
        <Image src="/images/integrations/apple-health.png" alt="" width={34} height={34} />
      );
    case "apple_watch":
      return (
        <svg {...common} className="text-xprimary">
          <path d="m8 6 .7-4h6.6l.7 4M8 18l.7 4h6.6l.7-4" fill="currentColor" stroke="none" />
          <rect x="5.5" y="5" width="13" height="14" rx="4" />
          <path d="M20 9v3M12 8v4l2 1.5" />
        </svg>
      );
    case "health_connect":
      return <Image src="/images/integrations/health-connect.png" alt="" width={26} height={26} />;
    case "my_chart":
      return (
        <Image src="/images/integrations/mychart.png" alt="" width={26} height={26} className="object-contain" />
      );
    // Oura, Withings and Garmin have no compact mark, only wordmarks, so
    // they use the app icons the companies publish, as Apple Health does.
    case "oura":
    case "withings":
    case "garmin":
      return <Image src={`/images/integrations/${kind}.png`} alt="" width={34} height={34} />;
    case "nhs":
      return <Image src="/images/integrations/nhs.svg" alt="" width={28} height={11} className="object-contain" />;
    case "whoop":
    case "strava":
    case "polar":
    case "suunto":
    case "fitbit":
      return <Image src={`/images/integrations/${kind}.svg`} alt="" width={26} height={26} className="object-contain" />;
    case "lab_pdf":
      return <FilePlus2 size={23} strokeWidth={1.75} className="text-xbrand" />;
    case "photos":
      return <Camera size={23} strokeWidth={1.75} className="text-xsecondary" />;
    case "manual_logs":
      return <NotebookPen size={23} strokeWidth={1.75} className="text-xbrand" />;
  }
}
