import { useTranslations } from "next-intl";
import Image from "next/image";
import { Camera, FilePlus2, NotebookPen } from "lucide-react";

/**
 * Works-with strip: where the data comes from. Sits directly under the hero
 * Original brand artwork and consistent source tiles, with balanced rows.
 */
export default function WorksWithSection() {
  const t = useTranslations("Integrations");

  const sources = [
    { icon: "apple_health", label: t("appleHealth") },
    { icon: "apple_watch", label: t("appleWatch") },
    { icon: "my_chart", label: t("myChart") },
    { icon: "lab_pdf", label: t("labPdfs") },
    { icon: "photos", label: t("photos") },
    { icon: "manual_logs", label: t("manualLogs") },
  ] as const;

  return (
    <section
      aria-labelledby="works-with-heading"
      className="border-y x-hairline bg-xbg"
    >
      <div className="x-container flex flex-col gap-5 py-8 lg:flex-row lg:items-center lg:gap-10 lg:py-7">
        <div className="lg:w-[220px] lg:shrink-0">
          <h2 id="works-with-heading" className="t-body2 text-xsecondary">
            {t("importText")}
          </h2>
        </div>
        <ul
          role="list"
          className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 sm:gap-x-6"
        >
          {sources.map((source) => (
            <li key={source.icon} className="flex min-w-0 items-center gap-3">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-xborder-subtle bg-white shadow-[0_1px_2px_rgba(20,24,45,0.04)]">
                <SourceMark kind={source.icon} />
              </span>
              <span className="min-w-0 text-[15px] leading-5 font-medium text-xprimary">
                {source.label}
              </span>
            </li>
          ))}
        </ul>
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
    case "my_chart":
      return (
        <Image src="/images/integrations/mychart.png" alt="" width={26} height={26} className="object-contain" />
      );
    case "lab_pdf":
      return <FilePlus2 size={23} strokeWidth={1.75} className="text-xbrand" />;
    case "photos":
      return <Camera size={23} strokeWidth={1.75} className="text-xsecondary" />;
    case "manual_logs":
      return <NotebookPen size={23} strokeWidth={1.75} className="text-xbrand" />;
  }
}
