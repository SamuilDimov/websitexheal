import { useTranslations } from "next-intl";
import ProAskScroll from "@/components/professionals/ProAskScroll";

/** Server side of the scroll-told xHeal AI section: reads the copy, the client part animates it. */
export default function ProAsk() {
  const t = useTranslations("Pro");
  return (
    <ProAskScroll
      copy={{
        eyebrow: t("askEyebrow"),
        heading: t("askHeading"),
        headingAfter: t("askHeadingAfter"),
        question1: t("askQuestion1"),
        question2: t("askQuestion2"),
        checking: t("askChecking"),
        sources: [t("askSource1"), t("askSource2"), t("askSource3")],
        answer1: t("askAnswer1"),
        answer2: t("askAnswer2"),
        glucoseLabel: t("askGlucoseLabel"),
        glucoseUnit: t("askGlucoseUnit"),
        glucoseChange: t("askGlucoseChange"),
        rule: t("askRule"),
        stats: [
          [t("askStat1Label"), t("askStat1Value")],
          [t("askStat2Label"), t("askStat2Value")],
          [t("askStat3Label"), t("askStat3Value")],
        ],
        sleepLabel: t("askSleepLabel"),
        goal: t("askGoal"),
        days: t("askDays").split(","),
        hrvLabel: t("askHrvLabel"),
        hrvPrevious: t("askHrvPrevious"),
        hrvRecent: t("askHrvRecent"),
        actionTitle: t("askActionTitle"),
        actionMeta: t("askActionMeta"),
        actionCta: t("askActionCta"),
        actionDismiss: t("askActionDismiss"),
        sourcesLabel: t("askSourcesLabel"),
        inputLabel: t("askInputLabel"),
        client: t("askClient"),
        note: t("assistNote"),
        demo: t("askDemo"),
      }}
    />
  );
}
