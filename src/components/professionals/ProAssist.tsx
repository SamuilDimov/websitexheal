import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import WorkspaceVideo from "@/components/professionals/WorkspaceVideo";

/**
 * What happens between visits: writing to clients from the workspace. Asking
 * xHeal AI has its own scroll-told section just above (ProAsk), so this keeps
 * the recorded inbox, one wide panel.
 */
const PANELS = [{ key: "Inbox", icon: MessageSquare, shot: "inbox" }] as const;

export default function ProAssist() {
  const t = useTranslations("Pro");

  return (
    <section id="between-visits" aria-labelledby="pro-assist-heading" className="scroll-mt-[88px] bg-xbg">
      <div className="x-container x-section flex flex-col gap-12 md:gap-16">
        <ScrollReveal>
          <div className="flex flex-col gap-4">
            <p className="t-eyebrow text-xtertiary">{t("assistEyebrow")}</p>
            <h2 id="pro-assist-heading" className="t-display2 text-xprimary max-w-[24ch]">{t("assistReplyHeading")}</h2>
            <p className="t-lead text-xsecondary max-w-[60ch]">{t("assistReplyLead")}</p>
          </div>
        </ScrollReveal>

        <ul role="list" className="grid max-w-[980px] gap-12">
          {PANELS.map((panel, index) => (
            <li key={panel.key}>
              <ScrollReveal delay={index * 90} className="flex flex-col gap-5">
                <div className="flex flex-col gap-3">
                  <panel.icon size={22} className="text-xbrand" aria-hidden="true" />
                  <h3 className="t-h3">{t(`assist${panel.key}Title`)}</h3>
                  <p className="t-body1 text-xsecondary max-w-[48ch]">{t(`assist${panel.key}Body`)}</p>
                </div>
                <WorkspaceVideo
                  src={`/videos/professionals/${panel.shot}.mp4`}
                  poster={`/images/professionals/video-${panel.shot}.webp`}
                  label={t(`assist${panel.key}Alt`)}
                  play={t("videoPlay")}
                  pause={t("videoPause")}
                  sizes="(max-width: 767px) 92vw, 980px"
                />
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
