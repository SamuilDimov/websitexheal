"use client";

/* eslint-disable @next/next/no-img-element -- small local demo portrait, already sized */
import { useTranslations } from "next-intl";
import { Check, CheckCheck, Lock, Mic, Send, ShieldCheck } from "lucide-react";
import ScrollChapter, { seg, typed } from "@/components/professionals/scenes/ScrollChapter";

/*
 * The provider page's product chapters, told by scrolling instead of by
 * recorded video: the client record, the client's sharing choice, the
 * session note and a reply. Every figure is the preview workspace's
 * demonstration data for Maya Petrova, the same client the AI chapter uses.
 */

const MAYA = "/images/professionals/demo/maya.webp";

function spark(values: number[], width = 120, height = 34) {
  const min = Math.min(...values), max = Math.max(...values);
  return values.map((v, i) => `${i ? "L" : "M"}${((i / (values.length - 1)) * width).toFixed(1)} ${(height - ((v - min) / (max - min || 1)) * height).toFixed(1)}`).join(" ");
}

/** A line that draws itself: `draw` is 0..1 of its length. */
function Spark({ values, draw, tone }: { values: number[]; draw: number; tone: string }) {
  return (
    <svg viewBox="0 -3 120 40" preserveAspectRatio="none" className="h-9 w-full overflow-visible" aria-hidden="true">
      <path d={spark(values)} pathLength={1} fill="none" stroke={tone} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" strokeDasharray="1" strokeDashoffset={1 - draw} />
    </svg>
  );
}

function rise(amount: number, distance = 16) {
  return { opacity: amount, transform: `translateY(${(1 - amount) * distance}px)` };
}

function Who({ size = 36 }: { size?: number }) {
  return <img src={MAYA} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
}

/* ------------------------------------------------------------------ */
/* 1. The record: what changed since the last visit.                   */
/* ------------------------------------------------------------------ */

const METRICS = [
  { key: "glucose", value: "6.2", unit: "mmol/L", tone: "#4764FF", status: "warn", series: [6.8, 6.7, 6.9, 6.6, 6.6, 6.5, 6.4, 6.4, 6.3, 6.2] },
  { key: "sleep", value: "6.8", unit: "h", tone: "#8B5CF6", status: "warn", series: [6.1, 6.3, 6.0, 6.5, 6.4, 6.6, 6.9, 6.7, 6.8] },
  { key: "weight", value: "83.6", unit: "kg", tone: "#10B981", status: "ok", series: [86.2, 85.9, 85.6, 85.2, 84.9, 84.5, 84.2, 83.9, 83.6] },
  { key: "pressure", value: "128", unit: "mmHg", tone: "#F43F5E", status: "ok", series: [134, 133, 131, 132, 130, 129, 128] },
] as const;

export function RecordScene() {
  const t = useTranslations("ProScenes");
  return (
    <ScrollChapter
      id="scene-record"
      index="01"
      eyebrow={t("recordEyebrow")}
      heading={t("recordHeading")}
      headingAfter={t("recordHeadingAfter")}
      steps={[
        { title: t("recordStep1"), text: t("recordStep1Text"), at: 0 },
        { title: t("recordStep2"), text: t("recordStep2Text"), at: 0.3 },
        { title: t("recordStep3"), text: t("recordStep3Text"), at: 0.62 },
      ]}
    >
      {(p) => {
        const open = seg(p, 0, 0.1);
        const summary = seg(p, 0.12, 0.3);
        return (
          <div className="scene-stage" style={rise(Math.max(open, 0.001), 40)}>
            <div className="flex flex-wrap items-center gap-3 border-b x-hairline px-5 py-4">
              <Who size={40} />
              <div className="flex min-w-0 flex-col">
                <span className="text-[16px] font-semibold text-xprimary">Maya Petrova</span>
                <span className="flex items-center gap-1.5 text-[12px] text-emerald-600"><ShieldCheck size={13} aria-hidden="true" /> {t("recordShared")}</span>
              </div>
              <div className="ml-auto hidden gap-1 rounded-full bg-xbg-2 p-1 text-[12px] sm:flex">
                {[t("range30"), t("range90"), t("rangeLast")].map((label, i) => (
                  <span key={label} className={`rounded-full px-2.5 py-1 ${i === 2 ? "bg-xcard text-xprimary shadow-sm" : "text-xtertiary"}`}>{label}</span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-4 p-5">
              <div className="min-h-[3em] text-[14px] leading-[1.55] text-xsecondary">
                <span className="sr-only">{t("recordSummary")}</span>
                <span aria-hidden="true"><b className="font-semibold text-xprimary">{t("recordSince")}</b> {typed(t("recordSummary"), summary)}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {METRICS.map((metric, i) => {
                  const show = seg(p, 0.3 + i * 0.05, 0.38 + i * 0.05);
                  const draw = seg(p, 0.33 + i * 0.05, 0.5 + i * 0.05);
                  return (
                    <div key={metric.key} className="scene-tile" style={rise(show)}>
                      <span className="text-[12px] text-xtertiary">{t(`metric_${metric.key}`)}</span>
                      <span className="flex items-baseline gap-1">
                        <span className="text-[24px] font-semibold tracking-[-0.02em] text-xprimary tabular-nums">{metric.value}</span>
                        <span className="text-[12px] text-xtertiary">{metric.unit}</span>
                      </span>
                      <span className={`self-start rounded-full px-2 py-0.5 text-[11px] font-medium ${metric.status === "warn" ? "bg-amber-500/12 text-amber-600" : "bg-emerald-500/12 text-emerald-600"}`}>{t(`metric_${metric.key}_change`)}</span>
                      <Spark values={[...metric.series]} draw={draw} tone={metric.tone} />
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-col gap-2">
                {[1, 2].map((n) => (
                  <div key={n} className="flex items-center gap-3 rounded-[12px] border x-hairline bg-xbg-2 px-3.5 py-2.5 text-[13px]" style={rise(seg(p, 0.6 + n * 0.06, 0.68 + n * 0.06), 10)}>
                    <span className="size-2 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                    <span className="flex-1 text-xprimary">{t(`recordAlert${n}`)}</span>
                    <span className="text-[12px] text-xbrand">{t("dismiss")}</span>
                  </div>
                ))}
              </div>
              <div className="text-[13px] text-xsecondary" style={rise(seg(p, 0.82, 0.9), 8)}>
                <b className="font-semibold text-xprimary">{t("recordPlanLabel")}</b> {t("recordPlan")}
              </div>
            </div>
          </div>
        );
      }}
    </ScrollChapter>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Sharing: the client chooses what the practice sees.               */
/* ------------------------------------------------------------------ */

const SHARE = ["vitals", "labs", "timeline", "documents", "journal", "routine"] as const;

export function ShareScene() {
  const t = useTranslations("ProScenes");
  return (
    <ScrollChapter
      id="scene-share"
      index="02"
      eyebrow={t("shareEyebrow")}
      heading={t("shareHeading")}
      headingAfter={t("shareHeadingAfter")}
      steps={[
        { title: t("shareStep1"), text: t("shareStep1Text"), at: 0 },
        { title: t("shareStep2"), text: t("shareStep2Text"), at: 0.12 },
        { title: t("shareStep3"), text: t("shareStep3Text"), at: 0.6 },
      ]}
    >
      {(p) => {
        const pressed = p >= 0.52;
        const flipped = p >= 0.6;
        return (
          <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,260px)_1fr]">
            <div className="scene-phone mx-auto w-full max-w-[260px]" style={rise(Math.max(seg(p, 0, 0.1), 0.001), 40)}>
              <div className="flex items-center gap-2 border-b x-hairline px-4 pb-3 pt-4">
                <span className="text-[13px] font-semibold text-xprimary">{t("shareSheetTitle")}</span>
              </div>
              <div className="flex flex-col px-4 py-2">
                {SHARE.map((key, i) => {
                  const on = key !== "routine" && p >= 0.14 + i * 0.055;
                  return (
                    <div key={key} className="flex items-center justify-between border-b x-hairline py-2.5 text-[13px] last:border-0">
                      <span className="text-xprimary">{t(`share_${key}`)}</span>
                      <span className={`scene-toggle ${on ? "is-on" : ""}`} aria-hidden="true"><i /></span>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between py-2.5 text-[13px]" style={{ opacity: seg(p, 0.44, 0.48) }}>
                  <span className="text-xtertiary">{t("shareFrom")}</span>
                  <span className="rounded-full bg-xbg-2 px-2.5 py-1 text-xprimary">1 Aug 2026</span>
                </div>
              </div>
              <div className="px-4 pb-4">
                <span className={`flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-semibold transition-colors ${pressed ? "bg-emerald-500 text-white" : "bg-xbrand text-white"}`}>
                  {pressed && <Check size={14} aria-hidden="true" />} {pressed ? t("shareDone") : t("shareCta")}
                </span>
              </div>
            </div>

            <div className="scene-stage" style={rise(Math.max(seg(p, 0.05, 0.16), 0.001), 30)}>
              <div className="flex items-center justify-between border-b x-hairline px-5 py-3.5">
                <span className="text-[14px] font-semibold text-xprimary">{t("shareListTitle")}</span>
                <span className="text-[12px] text-xtertiary">{t("shareListMeta")}</span>
              </div>
              <div className="flex flex-col">
                {[
                  ["Maya Petrova", "maya", null],
                  ["James Whitaker", "JW", true],
                  ["Aisha Rahman", "AR", false],
                  ["Tomasz Nowak", "TN", true],
                ].map(([name, initials, shared], i) => {
                  const isMaya = i === 0;
                  const on = isMaya ? flipped : shared;
                  return (
                    <div key={name as string} className={`flex flex-col gap-1 border-b x-hairline px-5 py-3 last:border-0 ${isMaya && flipped ? "scene-flash" : ""}`}>
                      <div className="flex items-center gap-3">
                        {isMaya ? <Who size={30} /> : <span className="flex size-[30px] items-center justify-center rounded-full bg-xbg-2 text-[11px] font-semibold text-xsecondary">{initials}</span>}
                        <span className="flex-1 text-[14px] text-xprimary">{name}</span>
                        <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ${on ? "bg-emerald-500/12 text-emerald-600" : "bg-xbg-2 text-xtertiary"}`}>
                          {on ? <ShieldCheck size={12} aria-hidden="true" /> : <Lock size={12} aria-hidden="true" />} {on ? t("shared") : t("private")}
                        </span>
                      </div>
                      {isMaya && (
                        <div className="pl-[42px] text-[12px] text-xsecondary" style={{ opacity: seg(p, 0.66, 0.74) }}>{t("shareDetail")}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }}
    </ScrollChapter>
  );
}

/* ------------------------------------------------------------------ */
/* 3. The session note: transcript in, drafted note out.               */
/* ------------------------------------------------------------------ */

export function NoteScene() {
  const t = useTranslations("ProScenes");
  return (
    <ScrollChapter
      id="scene-note"
      index="03"
      eyebrow={t("noteEyebrow")}
      heading={t("noteHeading")}
      headingAfter={t("noteHeadingAfter")}
      steps={[
        { title: t("noteStep1"), text: t("noteStep1Text"), at: 0 },
        { title: t("noteStep2"), text: t("noteStep2Text"), at: 0.45 },
        { title: t("noteStep3"), text: t("noteStep3Text"), at: 0.86 },
      ]}
    >
      {(p) => {
        const listening = p < 0.45;
        const seconds = Math.round(30 + seg(p, 0, 0.45) * 222);
        const signed = p >= 0.9;
        return (
          <div className="scene-stage" style={rise(Math.max(seg(p, 0, 0.08), 0.001), 40)}>
            <div className="flex flex-wrap items-center gap-3 border-b x-hairline px-5 py-3.5">
              <Who size={32} />
              <div className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-xprimary">Maya Petrova</span>
                <span className="text-[12px] text-xtertiary">{t("noteSession")}</span>
              </div>
              <span className={`ml-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium ${listening ? "bg-rose-500/12 text-rose-600" : "bg-xbg-2 text-xsecondary"}`}>
                {listening ? <><span className="scene-rec" aria-hidden="true" /> <Mic size={12} aria-hidden="true" /> {`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</> : <><Check size={12} aria-hidden="true" /> {t("noteTranscribed")}</>}
              </span>
            </div>
            <div className="grid md:grid-cols-[1fr_1.25fr]">
              <div className="flex flex-col gap-3 border-b x-hairline p-5 md:border-b-0 md:border-r">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-xtertiary">{t("noteTranscript")}</span>
                {[1, 2, 3, 4].map((n) => {
                  const show = seg(p, 0.06 + (n - 1) * 0.09, 0.12 + (n - 1) * 0.09);
                  const practitioner = n % 2 === 1;
                  return (
                    <div key={n} className="flex flex-col gap-0.5 text-[13px] leading-[1.5]" style={rise(show, 8)}>
                      <span className={`text-[11px] font-semibold ${practitioner ? "text-xbrand" : "text-xtertiary"}`}>{practitioner ? "Dr Elena Ivanova" : "Maya"}</span>
                      <span className="text-xprimary">{t(`noteLine${n}`)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-xtertiary">{t("noteTemplate")}</span>
                  <span className="text-[11px] text-xtertiary" style={{ opacity: seg(p, 0.45, 0.5) }}>{signed ? t("noteSigned") : t("noteDraft")}</span>
                </div>
                {(["S", "O", "A", "P"] as const).map((key, i) => {
                  const amount = seg(p, 0.46 + i * 0.09, 0.54 + i * 0.09);
                  return (
                    <div key={key} className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-xprimary">{t(`noteHead${key}`)}</span>
                      <span className="min-h-[1.5em] text-[13px] leading-[1.5] text-xsecondary">
                        <span className="sr-only">{t(`noteBody${key}`)}</span>
                        <span aria-hidden="true">{amount > 0 ? typed(t(`noteBody${key}`), amount) : <span className="scene-shimmer" />}</span>
                      </span>
                    </div>
                  );
                })}
                <span className={`mt-1 flex items-center gap-1.5 self-start rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors ${signed ? "bg-emerald-500 text-white" : "bg-xbrand text-white"}`} style={{ opacity: seg(p, 0.8, 0.84) }}>
                  {signed ? <CheckCheck size={13} aria-hidden="true" /> : null} {signed ? t("noteSignedBy") : t("noteSign")}
                </span>
              </div>
            </div>
          </div>
        );
      }}
    </ScrollChapter>
  );
}

/* ------------------------------------------------------------------ */
/* 5. The reply: write back with the record beside you.                */
/* ------------------------------------------------------------------ */

const READINGS = [6.6, 6.5, 6.7, 6.4, 6.5, 6.3, 6.4];

export function ReplyScene() {
  const t = useTranslations("ProScenes");
  return (
    <ScrollChapter
      id="scene-reply"
      index="05"
      eyebrow={t("replyEyebrow")}
      heading={t("replyHeading")}
      headingAfter={t("replyHeadingAfter")}
      steps={[
        { title: t("replyStep1"), text: t("replyStep1Text"), at: 0 },
        { title: t("replyStep2"), text: t("replyStep2Text"), at: 0.2 },
        { title: t("replyStep3"), text: t("replyStep3Text"), at: 0.68 },
      ]}
    >
      {(p) => {
        const typing = seg(p, 0.22, 0.46);
        const sent = p >= 0.48;
        const read = p >= 0.58;
        const answered = p >= 0.7;
        const series = answered ? [...READINGS, 5.9] : READINGS;
        return (
          <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]" style={rise(Math.max(seg(p, 0, 0.08), 0.001), 40)}>
            <div className="scene-stage flex flex-col">
              <div className="flex items-center gap-3 border-b x-hairline px-5 py-3.5">
                <Who size={32} />
                <div className="flex flex-col">
                  <span className="text-[14px] font-semibold text-xprimary">Maya Petrova</span>
                  <span className="text-[12px] text-xtertiary">Harley Street Metabolic</span>
                </div>
                <span className="ml-auto rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">{t("active")}</span>
              </div>
              <div className="flex min-h-[320px] flex-col gap-3 p-5">
                <span className="self-center text-[11px] text-xtertiary">{t("yesterday")}</span>
                <div className="scene-bubble scene-bubble--in" style={rise(seg(p, 0.04, 0.1), 8)}>{t("replyIn1")}</div>
                {sent && (
                  <div className="flex flex-col items-end gap-1">
                    <div className="scene-bubble scene-bubble--out">{t("replyOut")}</div>
                    <span className="flex items-center gap-1 text-[11px] text-xtertiary">{read ? <CheckCheck size={12} className="text-xbrand" aria-hidden="true" /> : <Check size={12} aria-hidden="true" />} {read ? t("read") : t("delivered")}</span>
                  </div>
                )}
                {answered && (
                  <>
                    <span className="self-center text-[11px] text-xtertiary">{t("today")}</span>
                    <div className="scene-bubble scene-bubble--in">{t("replyIn2")}</div>
                    <span className="self-start rounded-full border x-hairline bg-xbg-2 px-2.5 py-1 text-[11px] text-xsecondary" style={rise(seg(p, 0.74, 0.8), 6)}>{t("replyReading")}</span>
                  </>
                )}
              </div>
              <div className="border-t x-hairline p-3">
                <div className="flex items-center gap-2 rounded-full border x-hairline bg-xbg-2 py-1.5 pl-4 pr-1.5 text-[13px]">
                  <span className={`min-h-[1.5em] flex-1 truncate ${typing > 0 && !sent ? "text-xprimary" : "text-xtertiary"}`}>
                    {typing > 0 && !sent ? typed(t("replyOut"), typing) : t("replyPlaceholder")}
                  </span>
                  <span className={`flex size-8 items-center justify-center rounded-full ${typing >= 1 && !sent ? "bg-xbrand text-white" : "bg-xcard text-xtertiary"}`}><Send size={14} aria-hidden="true" /></span>
                </div>
              </div>
            </div>
            <div className="scene-stage hidden flex-col gap-3 p-5 lg:flex">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-xtertiary">{t("replySide")}</span>
              <span className="text-[13px] text-xsecondary">{t("metric_glucose")}</span>
              <span className="flex items-baseline gap-1">
                <span className="text-[30px] font-semibold tracking-[-0.02em] text-xprimary tabular-nums">{answered ? "5.9" : "6.4"}</span>
                <span className="text-[12px] text-xtertiary">mmol/L</span>
              </span>
              <svg viewBox="0 -4 120 44" preserveAspectRatio="none" className="h-20 w-full overflow-visible" aria-hidden="true">
                <path d={spark(series)} fill="none" stroke="#4764FF" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="text-[12px] text-xtertiary">{t("replySideNote")}</span>
            </div>
          </div>
        );
      }}
    </ScrollChapter>
  );
}
