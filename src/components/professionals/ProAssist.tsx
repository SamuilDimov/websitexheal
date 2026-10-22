import { useTranslations } from "next-intl";
import { MessageSquare, Sparkles } from "lucide-react";
import ScrollReveal from "@/components/ui/ScrollReveal";
import WorkspaceVideo from "@/components/professionals/WorkspaceVideo";

/**
 * What happens between visits: asking xHeal AI about a client, and writing to
 * them. Two equal columns because the two are peers, each a heading, a line and
 * the real screen, recorded. The note under them is the same boundary the product itself
 * prints under every AI answer.
 */
const PANELS = [
  { key: "Ai", icon: Sparkles, shot: "ai-chat" },
  { key: "Inbox", icon: MessageSquare, shot: "inbox" },
] as const;

export default function ProAssist() {
  const t = useTranslations("Pro");

  return (
    <section id="between-visits" aria-labelledby="pro-assist-heading" className="scroll-mt-[88px] bg-xbg">
      <div className="x-container x-section flex flex-col gap-12 md:gap-16">
        <ScrollReveal>
          <div className="flex flex-col gap-4">
            <p className="t-eyebrow text-xtertiary">{t("assistEyebrow")}</p>
            <h2 id="pro-assist-heading" className="t-display2 text-xprimary max-w-[24ch]">{t("assistHeading")}</h2>
            <p className="t-lead text-xsecondary max-w-[60ch]">{t("assistLead")}</p>
          </div>
        </ScrollReveal>

        <ul role="list" className="grid gap-12 md:grid-cols-2 md:gap-8">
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
                  sizes="(max-width: 767px) 92vw, (max-width: 1280px) 48vw, 620px"
                />
              </ScrollReveal>
            </li>
          ))}
        </ul>

        <p className="t-caption text-xtertiary max-w-[70ch]">{t("assistNote")}</p>
      </div>
    </section>
  );
}
