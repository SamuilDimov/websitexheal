"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Progress of `p` through the window [a, b], clamped to 0..1. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** The first `amount` of a string, for text that types itself as you scroll. */
export const typed = (text: string, amount: number) => text.slice(0, Math.round(text.length * amount));

export type ChapterStep = { title: string; text: string; at: number };

/**
 * One scroll-told chapter of the provider page. The section is several
 * screens tall; its inner stage pins while the visitor scrolls through it,
 * and `progress` (0..1) drives what the stage shows. The steps on the left
 * follow the same progress, so copy and product move together.
 *
 * Pacing follows the pinned sections measured on Abridge and Nabla: the scene
 * plays over the first `play` share of the scroll and its finished state then
 * holds, still, for the rest before the page moves on. Scrolling stays native
 * (position: sticky, no smooth-scroll library), as on Attio, Apple and Linear.
 *
 * Without JavaScript or under reduced motion the section is ordinary flow at
 * progress 1: every step listed and the stage in its finished state.
 */
const PLAY = 0.6;
export default function ScrollChapter({
  id,
  heading,
  headingAfter,
  steps,
  screens = 4,
  children,
}: {
  id: string;
  heading: string;
  headingAfter: string;
  steps: ChapterStep[];
  /** Section height in viewport heights while animated. */
  screens?: number;
  children: (progress: number, animated: boolean) => ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const [animated, setAnimated] = useState(false);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sync = () => {
      setAnimated(motion.matches);
      if (!motion.matches) setProgress(1);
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
      const next = clamp(-element.getBoundingClientRect().top / Math.max(total, 1) / PLAY);
      setProgress((current) => (Math.abs(current - next) > 0.0015 ? next : current));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [animated]);

  const p = animated ? progress : 1;
  const active = steps.reduce((current, step, i) => (p >= step.at ? i : current), 0);

  return (
    <section
      ref={section}
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scene relative scroll-mt-[88px] border-t x-hairline"
      style={animated ? { height: `${screens * 100}svh` } : undefined}
    >
      <div className={animated ? "sticky top-0 flex h-[100svh] items-center overflow-hidden pt-[72px]" : "py-16 md:py-32"}>
        <div className="mx-auto grid w-full max-w-[1304px] items-center gap-6 px-6 md:grid-cols-12 md:gap-12 md:px-8">
          <div className="flex flex-col gap-4 md:col-span-4 md:gap-6 lg:col-span-3">
            <h2 id={`${id}-heading`} className="scene-heading text-xprimary">
              {heading} <span className="text-xtertiary">{headingAfter}</span>
            </h2>
            <ol role="list" className="scene-steps flex flex-col">
              {steps.map((step, i) => {
                const on = i === active;
                const done = i < active;
                return (
                  <li key={step.title} className="scene-step" data-state={on ? "active" : done ? "done" : "next"}>
                    <div className="scene-step__title">{step.title}</div>
                    <div className="scene-step__text">{step.text}</div>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="scene-zoom md:col-span-8 lg:col-span-9">{children(p, animated)}</div>
        </div>
      </div>
    </section>
  );
}
