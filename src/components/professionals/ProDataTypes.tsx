import { useTranslations } from "next-intl";
import {
  ClipboardCheck,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  Leaf,
  ListChecks,
  Pill,
  RefreshCw,
  Ruler,
  ScanLine,
  Send,
  Target,
} from "lucide-react";

const GROUPS = [
  {
    key: "records",
    types: [
      { key: "labResults", icon: FlaskConical },
      { key: "imagingReports", icon: ScanLine },
      { key: "consultationSummaries", icon: ClipboardList },
    ],
  },
  {
    key: "care",
    types: [
      { key: "carePlans", icon: ListChecks },
      { key: "treatmentInstructions", icon: ClipboardCheck },
      { key: "referrals", icon: Send },
    ],
  },
  {
    key: "medications",
    types: [
      { key: "prescriptions", icon: Pill },
      { key: "medicationUpdates", icon: RefreshCw },
      { key: "supplementRecommendations", icon: Leaf },
    ],
  },
  {
    key: "measurements",
    types: [
      { key: "vitals", icon: HeartPulse },
      { key: "bodyMeasurements", icon: Ruler },
      { key: "goalsIntent", icon: Target },
    ],
  },
] as const;

/** Provider-to-client data, using the consumer integrations strip's layout. */
export default function ProDataTypes() {
  const t = useTranslations("ProDataTypes");

  return (
    <section id="provider-data" aria-labelledby="pro-data-heading" className="border-y x-hairline bg-xbg">
      <div className="x-container py-8">
        <div className="mb-6 max-w-[62ch]">
          <h2 id="pro-data-heading" className="t-body2 text-xsecondary">{t("heading")}</h2>
          <p className="t-body3 text-xsecondary mt-3">{t("description")}</p>
        </div>
        <div className="divide-y divide-xborder-subtle">
          {GROUPS.map((group) => (
            <div key={group.key} className="grid gap-4 py-5 first:pt-0 last:pb-0 lg:grid-cols-[180px_1fr] lg:gap-8">
              <h3 id={`pro-data-${group.key}`} className="t-eyebrow text-xtertiary lg:pt-2.5">{t(group.key)}</h3>
              <ul role="list" aria-labelledby={`pro-data-${group.key}`} className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 sm:gap-x-6 xl:grid-cols-3">
                {group.types.map((type) => {
                  const Mark = type.icon;
                  return (
                    <li key={type.key} className="flex min-w-0 items-center gap-3">
                      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-xborder-subtle bg-xbg-3 text-xsecondary">
                        <Mark size={22} strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0 text-[15px] leading-5 font-medium text-xprimary">{t(type.key)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
