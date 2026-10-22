import { useTranslations } from "next-intl";
import { FileCheck2, UserRoundCheck, ClipboardList } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import WorkspaceShot from "@/components/professionals/WorkspaceShot";
import WorkspaceVideo from "@/components/professionals/WorkspaceVideo";

/**
 * Booking to visit, in three steps, each beside the screen it happens on.
 *
 * Rows rather than three columns: the screenshots are desktop UI, and a third
 * of the container is too narrow to read them. Rows alternate sides so the eye
 * zig-zags down the section instead of running down one edge.
 */
const STEPS = [
  { icon: ClipboardList, shot: "book-service", video: null },
  { icon: UserRoundCheck, shot: "video-sharing", video: "sharing" },
  { icon: FileCheck2, shot: "screen-patient-dashboard", video: null },
] as const;

const SIZES = "(max-width: 767px) 92vw, (max-width: 1280px) 62vw, 820px";

export default function ProContextWalkthrough() {
  const t = useTranslations("Pro");

  return (
    <section id="shared-context" className="scroll-mt-24 border-y border-xborder" aria-labelledby="shared-context-heading">
      <div className="x-container x-section">
        <ScrollReveal>
          <div className="flex flex-col gap-4">
            <h2 id="shared-context-heading" className="t-display2 max-w-[24ch]">{t("contextHeading")}</h2>
            <p className="t-lead text-xsecondary max-w-[60ch]">{t("contextLead")}</p>
          </div>
        </ScrollReveal>
        <ol role="list" className="mt-12 flex flex-col gap-14 md:mt-16 md:gap-20">
          {STEPS.map((step, index) => {
            const n = index + 1;
            const flip = index % 2 === 1;
            return (
              <li key={step.shot} className="grid items-center gap-8 border-t x-hairline pt-8 md:grid-cols-12 md:gap-10">
                <div className={`flex flex-col gap-5 md:col-span-4 ${flip ? "md:order-2 md:col-start-9" : ""}`}>
                  <step.icon size={24} className="text-xbrand" aria-hidden="true" />
                  <h3 className="t-h3">{t(`context${n}Title`)}</h3>
                  <p className="t-body1 text-xsecondary">{t(`context${n}Text`)}</p>
                </div>
                <ScrollReveal className={`md:col-span-8 ${flip ? "md:order-1 md:col-start-1" : ""}`}>
                  {step.video ? (
                    <WorkspaceVideo
                      src={`/videos/professionals/${step.video}.mp4`}
                      poster={`/images/professionals/${step.shot}.webp`}
                      label={t(`context${n}ShotAlt`)}
                      play={t("videoPlay")}
                      pause={t("videoPause")}
                      sizes={SIZES}
                    />
                  ) : (
                    <WorkspaceShot src={`/images/professionals/${step.shot}.webp`} alt={t(`context${n}ShotAlt`)} sizes={SIZES} />
                  )}
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
