import { useTranslations } from "next-intl";
import { FileText, Link2, Mic } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import WorkspaceVideo from "@/components/professionals/WorkspaceVideo";

const POINTS = [
  { n: 1, icon: FileText },
  { n: 2, icon: Mic },
  { n: 3, icon: Link2 },
] as const;

/**
 * Session notes: the scribe and dictation, which competitors lead with and the
 * page did not mention. The recorded session sits beside three short points;
 * the lead carries the same review-and-sign-off boundary the product applies.
 */
export default function ProNotes() {
  const t = useTranslations("Pro");

  return (
    <section id="session-notes" aria-labelledby="pro-notes-heading" className="scroll-mt-[88px] border-t x-hairline">
      <div className="x-container x-section grid gap-12 md:grid-cols-12 md:items-center md:gap-10">
        <ScrollReveal className="flex flex-col gap-6 md:col-span-5">
          <p className="t-eyebrow text-xtertiary">{t("notesEyebrow")}</p>
          <h2 id="pro-notes-heading" className="t-display2 text-xprimary max-w-[16ch]">{t("notesHeading")}</h2>
          <p className="t-lead text-xsecondary max-w-[46ch]">{t("notesLead")}</p>
          <ul role="list" className="mt-2 flex flex-col gap-5">
            {POINTS.map((point) => (
              <li key={point.n} className="flex gap-4">
                <point.icon size={22} className="mt-0.5 shrink-0 text-xbrand" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <h3 className="t-h5 text-xprimary">{t(`notesPoint${point.n}Title`)}</h3>
                  <p className="t-body2 text-xsecondary">{t(`notesPoint${point.n}Body`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </ScrollReveal>
        <ScrollReveal delay={90} className="md:col-span-7">
          <WorkspaceVideo
            src="/videos/professionals/sessions.mp4"
            poster="/images/professionals/video-sessions.webp"
            label={t("notesAlt")}
            play={t("videoPlay")}
            pause={t("videoPause")}
            sizes="(max-width: 767px) 92vw, (max-width: 1280px) 56vw, 720px"
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
