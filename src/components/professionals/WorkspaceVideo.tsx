"use client";

import { useEffect, useRef, useState } from "react";
import ThemedScreen from "@/components/ui/ThemedScreen";
import { useTheme } from "@/lib/theme";

/** Every walkthrough is recorded in both workspace themes, side by side as `name-dark`. */
const dark = (path: string) => path.replace(/(\.[a-z0-9]+)$/i, "-dark$1");

/**
 * A recorded walkthrough of the workspace, framed like the flat screenshots.
 *
 * Muted, inline and looping, and only playing while it is on screen, so the
 * page never runs four videos at once. Nothing downloads until it is near the
 * viewport. Under reduced motion it holds its still frame and offers a play
 * button instead of starting on its own; Save-Data gets the still and the
 * button too. The clip and still follow the site theme: each walkthrough is
 * recorded in the workspace's light and dark themes.
 */
export default function WorkspaceVideo({
  src,
  poster,
  label,
  play,
  pause,
  sizes,
  className = "",
  eager = false,
}: {
  src: string;
  poster: string;
  /** What the clip shows; used as the still's alt text. */
  label: string;
  play: string;
  pause: string;
  sizes: string;
  className?: string;
  /** Load the still at high priority when it is the page's hero. */
  eager?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [auto, setAuto] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Set once the visitor presses play or pause; after that they decide. */
  const [chosen, setChosen] = useState(false);
  const { theme } = useTheme();
  const clipSrc = theme === "dark" ? dark(src) : src;

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setAuto(motion.matches && !connection?.saveData);
    update();
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true);
      const clip = video.current;
      if (!clip) return;
      if (!entry.isIntersecting) clip.pause();
      if (entry.isIntersecting && element.dataset.autoplay === "true") clip.play().catch(() => {});
    }, { rootMargin: "200px 0px", threshold: 0.25 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  const shouldAuto = auto && !chosen;

  useEffect(() => {
    const clip = video.current;
    if (!clip || !near) return;
    if (shouldAuto) clip.play().catch(() => {});
    if (!shouldAuto && !chosen) clip.pause();
  }, [near, shouldAuto, chosen]);

  const toggle = () => {
    const clip = video.current;
    setChosen(true);
    setNear(true);
    if (!clip) return;
    if (!clip.paused) {
      clip.pause();
      return;
    }
    clip.play().catch(() => {});
  };

  return (
    <div ref={box} className={`pro-shot pro-video ${className}`} data-autoplay={shouldAuto}>
      {/* The still carries the description; the clip on top is the same view in motion. */}
      <ThemedScreen src={poster} darkSrc={dark(poster)} alt={label} sizes={sizes} className="h-auto w-full" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
      {near && (
        <video
          ref={video}
          className="pro-video__clip"
          key={clipSrc}
          src={clipSrc}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          data-playing={playing}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      <button type="button" className="pro-video__toggle" onClick={toggle} aria-label={playing ? pause : play}>
        {playing ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        )}
      </button>
    </div>
  );
}
