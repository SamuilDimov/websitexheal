"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUp, Check, FileText, HeartPulse, Moon, NotebookPen } from "lucide-react";

export type AskCopy = {
  eyebrow: string;
  heading: string;
  headingAfter: string;
  question1: string;
  question2: string;
  checking: string;
  sources: [string, string, string];
  answer1: string;
  answer2: string;
  glucoseLabel: string;
  glucoseUnit: string;
  glucoseChange: string;
  rule: string;
  stats: [string, string][];
  sleepLabel: string;
  goal: string;
  days: string[];
  hrvLabel: string;
  hrvPrevious: string;
  hrvRecent: string;
  actionTitle: string;
  actionMeta: string;
  actionCta: string;
  actionDismiss: string;
  sourcesLabel: string;
  inputLabel: string;
  client: string;
  note: string;
  demo: string;
};

/**
 * Ask xHeal AI, told by scrolling. The stage pins while the visitor scrolls
 * through a tall section; progress types a question about a client, the
 * mascot reads her shared records, and the answer arrives with the measures
 * behind it, drawn as they are read: a glucose trend, a week of sleep and the
 * HRV change. A follow-up and a suggested task close it.
 *
 * Everything is real text in the DOM. Without JavaScript, and under reduced
 * motion, the whole conversation renders at once in normal flow. The figures
 * are the preview workspace's demonstration data for Maya Petrova.
 */

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const typed = (text: string, amount: number) => text.slice(0, Math.round(text.length * amount));

// Thirty days of fasting glucose easing from 6.8 to 6.2 mmol/L, with the day-to-day wobble.
const GLUCOSE = [6.8, 6.7, 6.9, 6.7, 6.6, 6.8, 6.6, 6.5, 6.7, 6.6, 6.4, 6.6, 6.5, 6.4, 6.6, 6.4, 6.3, 6.5, 6.4, 6.3, 6.5, 6.3, 6.2, 6.4, 6.3, 6.2, 6.3, 6.1, 6.3, 6.2];
const SLEEP = [7.4, 6.3, 7.0, 6.2, 7.2, 6.6, 6.9];
const MASCOT = { idle: "/images/ai-mascot/ai-mascot-idle.webp", thinking: "/images/ai-mascot/ai-mascot-thinking.webp", still: "/images/ai-mascot/ai-mascot.png" };

function glucosePath(width: number, height: number) {
  const min = 5.8, max = 7.0;
  return GLUCOSE.map((value, index) => {
    const x = (index / (GLUCOSE.length - 1)) * width;
    const y = height - ((value - min) / (max - min)) * height;
    return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
}

function Mascot({ thinking, still, className }: { thinking: boolean; still: boolean; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- animated WebP; next/image would re-encode it
    <img src={still ? MASCOT.still : thinking ? MASCOT.thinking : MASCOT.idle} alt="" aria-hidden="true" draggable={false} className={className} />
  );
}

function GlucoseCard({ copy, draw, stats }: { copy: AskCopy; draw: number; stats: number }) {
  const W = 560, H = 120;
  const ruleY = H - ((6.0 - 5.8) / (7.0 - 5.8)) * H;
  const lastY = H - ((6.2 - 5.8) / 1.2) * H;
  return (
    <div className="ask-card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 text-[13px] text-white/70">
          <HeartPulse size={15} className="text-[#7A90FF]" aria-hidden="true" /> {copy.glucoseLabel}
        </div>
        <span className="rounded-full bg-[#34D399]/12 px-2.5 py-1 text-[12px] font-medium text-[#6EE7B7]">{copy.glucoseChange}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-[44px] font-semibold leading-none tracking-[-0.03em] text-white tabular-nums">6.2</span>
        <span className="text-[14px] text-white/60">{copy.glucoseUnit}</span>
      </div>
      <div className="relative mt-4">
      <svg viewBox={`0 -6 ${W} ${H + 12}`} preserveAspectRatio="none" className="h-[120px] w-full overflow-visible" role="img" aria-label={`${copy.glucoseLabel}: 6.8 to 6.2 ${copy.glucoseUnit} over 30 days`}>
        <defs>
          <linearGradient id="ask-glucose-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4764FF" stopOpacity="0.35" />
            <stop offset="1" stopColor="#4764FF" stopOpacity="0" />
          </linearGradient>
          <clipPath id="ask-glucose-clip"><rect x="0" y="-10" width={W * draw} height={H + 20} /></clipPath>
        </defs>
        <line x1="0" x2={W} y1={ruleY} y2={ruleY} stroke="#F59E0B" strokeOpacity="0.6" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
        <g clipPath="url(#ask-glucose-clip)">
          <path d={`${glucosePath(W, H)} L${W} ${H} L0 ${H} Z`} fill="url(#ask-glucose-fill)" />
          <path d={glucosePath(W, H)} fill="none" stroke="#7A90FF" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <span className="absolute right-0 text-[11px] text-[#FBBF24]" style={{ top: `${((ruleY + 6) / (H + 12)) * 100}%`, marginTop: 4 }}>{copy.rule}</span>
      <span aria-hidden="true" className="absolute size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-[#4764FF] bg-white transition-opacity duration-300" style={{ left: "100%", top: `${((lastY + 6) / (H + 12)) * 100}%`, opacity: draw >= 0.98 ? 1 : 0 }} />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4" style={{ opacity: stats, transform: `translateY(${(1 - stats) * 8}px)` }}>
        {copy.stats.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1">
            <dt className="text-[12px] text-white/55">{label}</dt>
            <dd className="text-[15px] font-medium text-white tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function SleepHrvCard({ copy, grow }: { copy: AskCopy; grow: number }) {
  const max = 8;
  return (
    <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr]">
      <div className="ask-card">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[13px] text-white/70"><Moon size={15} className="text-[#A78BFA]" aria-hidden="true" /> {copy.sleepLabel}</span>
          <span className="text-[13px] font-medium text-white tabular-nums">6.8 h</span>
        </div>
        <div className="relative mt-4 flex h-[110px] items-end gap-2" role="img" aria-label={`${copy.sleepLabel}: ${SLEEP.join(", ")} h`}>
          <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/30" style={{ bottom: `${(7 / max) * 100}%` }}>
            <span className="absolute -top-5 right-0 text-[11px] text-white/50">{copy.goal}</span>
          </div>
          {SLEEP.map((hours, index) => {
            const local = clamp(grow * 1.6 - index * 0.09);
            return (
              <div key={index} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="w-full rounded-[6px]" style={{ height: `${(hours / max) * 92 * local}px`, background: hours < 7 ? "linear-gradient(#8B5CF6,#6D28D9)" : "linear-gradient(#A5B4FC,#6366F1)" }} />
                <span className="text-[10px] text-white/45">{copy.days[index]}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="ask-card">
        <span className="flex items-center gap-2 text-[13px] text-white/70"><HeartPulse size={15} className="text-[#F472B6]" aria-hidden="true" /> {copy.hrvLabel}</span>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[32px] font-semibold leading-none tracking-[-0.03em] text-white tabular-nums">41</span>
          <span className="text-[13px] text-white/60">ms</span>
          <span className="rounded-full bg-[#F87171]/12 px-2 py-0.5 text-[12px] font-medium text-[#FCA5A5]">−21%</span>
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          {([[copy.hrvPrevious, 52, "bg-white/30"], [copy.hrvRecent, 41, "bg-[#F472B6]"]] as const).map(([label, value, tone], index) => (
            <div key={label} className="flex flex-col gap-1">
              <div className="flex justify-between text-[11px] text-white/55"><span>{label}</span><span className="tabular-nums">{value} ms</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/8">
                <div className={`h-full rounded-full ${tone}`} style={{ width: `${(value / 60) * 100 * clamp(grow * 1.4 - index * 0.2)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProAskScroll({ copy }: { copy: AskCopy }) {
  const section = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(false);
  const [p, setP] = useState(1);
  const [offset, setOffset] = useState(0);

  // Scroll mode only where motion is welcome; everything else keeps the static, complete layout.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => {
      setAnimated(motion.matches);
      if (!motion.matches) setP(1);
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!animated) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const element = section.current;
      if (!element) return;
      const total = element.offsetHeight - window.innerHeight;
      const next = clamp(-element.getBoundingClientRect().top / Math.max(total, 1));
      setP((current) => (Math.abs(current - next) > 0.0015 ? next : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [animated]);

  // Keep the newest message in view, the way a chat does, once the conversation outgrows the panel.
  useLayoutEffect(() => {
    if (!animated) return;
    const measure = () => setOffset(Math.max(0, (inner.current?.offsetHeight ?? 0) - (body.current?.clientHeight ?? 0)));
    measure();
    const observer = new ResizeObserver(measure);
    if (inner.current) observer.observe(inner.current);
    if (body.current) observer.observe(body.current);
    return () => observer.disconnect();
  }, [animated]);

  const at = animated ? p : 1;
  const show = (from: number) => at >= from;

  // Beats, as fractions of the section's scroll.
  const typing1 = seg(at, 0.04, 0.14);
  const checking = at >= 0.15 && at < 0.26;
  const intro = animated ? 1 - seg(at, 0.22, 0.28) : 0;
  const panel = animated ? seg(at, 0.24, 0.31) : 1;
  const answer1 = seg(at, 0.3, 0.36);
  const draw = seg(at, 0.36, 0.47);
  const stats = seg(at, 0.45, 0.5);
  const typing2 = seg(at, 0.52, 0.57);
  const thinking2 = at >= 0.57 && at < 0.6;
  const answer2 = seg(at, 0.6, 0.65);
  const grow = seg(at, 0.64, 0.74);
  const thinkingNow = checking || (at >= 0.26 && at < 0.3) || thinking2;

  const stageStyle: CSSProperties = animated ? { opacity: panel, transform: `translateY(${(1 - panel) * 60}px) scale(${0.96 + panel * 0.04})` } : {};

  return (
    <section
      ref={section}
      id="ask-ai"
      data-surface="dark"
      aria-labelledby="pro-ask-heading"
      className="ask-ai relative scroll-mt-[88px] bg-[#000E1B] text-white"
      style={animated ? { height: "560svh" } : undefined}
    >
      <div className={animated ? "sticky top-0 h-[100svh] overflow-hidden" : "relative overflow-hidden py-24 md:py-32"}>
        <div aria-hidden="true" className="ask-ai__glow pointer-events-none absolute inset-0" />

        {/* Intro: the mascot, the claim, and the question typing itself into the composer. */}
        <div
          className={animated ? "absolute inset-0 flex flex-col items-center justify-center px-6 text-center" : "x-container relative flex flex-col items-center text-center"}
          style={animated ? { opacity: intro, transform: `translateY(${(1 - intro) * -40}px)`, pointerEvents: intro < 0.5 ? "none" : undefined } : undefined}
        >
          <Mascot thinking={animated && checking} still={!animated} className="size-[96px] md:size-[120px]" />
          <div className="mt-6 text-[13px] font-medium uppercase tracking-[0.14em] text-[#9AA8FF]">{animated && checking ? copy.checking : copy.eyebrow}</div>
          <h2 id="pro-ask-heading" className="mt-3 max-w-[18ch] text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
            {copy.heading} <span className="text-white/45">{copy.headingAfter}</span>
          </h2>
          <ul role="list" className="mt-7 flex flex-wrap justify-center gap-2" style={{ opacity: animated ? seg(at, 0.15, 0.2) : 1 }}>
            {copy.sources.map((source, index) => (
              <li key={source} className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[12px] text-white/75" style={animated ? { transform: `translateY(${(1 - seg(at, 0.15 + index * 0.015, 0.2 + index * 0.015)) * 10}px)` } : undefined}>
                {[<HeartPulse key="h" size={13} aria-hidden="true" />, <FileText key="f" size={13} aria-hidden="true" />, <NotebookPen key="n" size={13} aria-hidden="true" />][index]} {source}
              </li>
            ))}
          </ul>
          {animated && (
            <div className="absolute inset-x-0 bottom-[9svh] flex justify-center px-6">
              <div className="flex w-[min(640px,100%)] items-center gap-3 rounded-full border border-white/15 bg-white/[0.06] py-2 pl-5 pr-2 text-left backdrop-blur-sm">
                <span className="min-h-[1.5em] flex-1 truncate text-[15px] text-white/90">
                  {typing1 > 0 ? typed(copy.question1, typing1) : <span className="text-white/40">{copy.inputLabel}</span>}
                  {typing1 > 0 && typing1 < 1 && <span className="ask-caret" aria-hidden="true" />}
                </span>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${typing1 >= 1 ? "bg-[#4764FF] text-white" : "bg-white/10 text-white/50"}`}>
                  {checking ? <span className="ask-dots" aria-hidden="true"><i /><i /><i /></span> : <ArrowUp size={17} aria-hidden="true" />}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* The conversation. */}
        <div className={animated ? "absolute inset-0 flex items-center justify-center px-4 pt-[72px] md:px-6" : "x-container relative mt-14"} style={animated ? { pointerEvents: panel < 0.5 ? "none" : undefined } : undefined}>
          <div className="ask-panel flex w-full max-w-[880px] flex-col" style={{ ...stageStyle, height: animated ? "min(80svh, 760px)" : undefined }}>
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3.5">
              <Mascot thinking={animated && thinkingNow} still={!animated} className="size-8" />
              <span className="text-[14px] font-semibold">xHeal AI</span>
              <span className="ml-auto rounded-full border border-white/12 px-2.5 py-1 text-[12px] text-white/70">{copy.client}</span>
            </div>

            <div ref={body} className={`relative flex-1 ${animated ? "overflow-hidden" : ""}`}>
              <div ref={inner} className="flex flex-col gap-5 px-5 py-6 transition-transform duration-500 ease-out" style={animated ? { transform: `translateY(${-offset}px)` } : undefined}>
                {show(0.25) && <div className="ask-in ask-bubble">{copy.question1}</div>}

                {show(0.26) && answer1 === 0 && <span className="ask-in ask-dots ask-dots--chat" aria-hidden="true"><i /><i /><i /></span>}
                {answer1 > 0 && (
                  <div className="ask-in max-w-[62ch] text-[15px] leading-[1.6] text-white/85">
                    <span className="sr-only">{copy.answer1}</span>
                    <span aria-hidden="true">{typed(copy.answer1, answer1)}</span>
                  </div>
                )}
                {show(0.34) && (
                  <div className="ask-in">
                    <GlucoseCard copy={copy} draw={draw} stats={stats} />
                  </div>
                )}

                {show(0.52) && (
                  <div className="ask-in ask-bubble">
                    <span className="sr-only">{copy.question2}</span>
                    <span aria-hidden="true">{typed(copy.question2, typing2)}</span>
                  </div>
                )}
                {thinking2 && <span className="ask-in ask-dots ask-dots--chat" aria-hidden="true"><i /><i /><i /></span>}
                {answer2 > 0 && (
                  <div className="ask-in max-w-[62ch] text-[15px] leading-[1.6] text-white/85">
                    <span className="sr-only">{copy.answer2}</span>
                    <span aria-hidden="true">{typed(copy.answer2, answer2)}</span>
                  </div>
                )}
                {show(0.63) && (
                  <div className="ask-in">
                    <SleepHrvCard copy={copy} grow={grow} />
                  </div>
                )}

                {show(0.76) && (
                  <div className="ask-in ask-card flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex flex-1 flex-col gap-1">
                      <span className="text-[15px] font-medium">{copy.actionTitle}</span>
                      <span className="text-[13px] text-white/55">{copy.actionMeta}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="rounded-full border border-white/15 px-3.5 py-2 text-[13px] text-white/75">{copy.actionDismiss}</span>
                      <span className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${show(0.84) ? "bg-[#34D399] text-[#032016]" : "bg-[#4764FF] text-white"}`}>
                        {show(0.84) && <Check size={14} aria-hidden="true" />} {copy.actionCta}
                      </span>
                    </div>
                  </div>
                )}
                {show(0.78) && (
                  <div className="ask-in text-[12px] text-white/45">
                    {copy.sourcesLabel}: {copy.sources.join(" · ")}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-white/10 px-5 pb-4 pt-3">
              <div className="flex items-center gap-3 rounded-full border border-white/12 bg-white/[0.04] py-1.5 pl-4 pr-1.5 text-[14px] text-white/40">
                <span className="flex-1">{copy.inputLabel}</span>
                <span className="flex size-8 items-center justify-center rounded-full bg-white/10"><ArrowUp size={15} aria-hidden="true" /></span>
              </div>
              <div className="mt-2.5 text-center text-[11px] leading-[1.45] text-white/40">{copy.note} {copy.demo}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
