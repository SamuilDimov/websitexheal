"use client";

import { useEffect, useRef } from "react";

interface ArticleVideoProps {
  src: string;
  webm?: string;
  poster: string;
  label: string;
}

/**
 * Article videos autoplay muted while in view and pause when scrolled away.
 * Controls stay available. A pause the reader chooses is respected until the
 * video leaves the viewport. Reduced-motion and data-saver users get the poster.
 */
export default function ArticleVideo({ src, webm, poster, label }: ArticleVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const autoPausing = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let visible = false;

    const pause = () => {
      if (video.paused) return;
      autoPausing.current = true;
      video.pause();
    };
    const update = () => {
      if (!visible || document.hidden) {
        pause();
        if (!visible) userPaused.current = false;
        return;
      }
      if (userPaused.current || motion.matches || connection?.saveData) return;
      video.muted = true;
      void video.play().catch(() => undefined);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.5 });
    observer.observe(video);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
      video.pause();
    };
  }, [src]);

  return <video
    ref={ref}
    data-article-video
    controls
    muted
    loop
    playsInline
    preload="metadata"
    poster={poster}
    aria-label={label}
    onPause={() => {
      if (!autoPausing.current) userPaused.current = true;
      autoPausing.current = false;
    }}
    onPlay={() => {
      userPaused.current = false;
    }}
    className="h-full w-full object-contain"
  >
    {webm && <source src={webm} type="video/webm" />}
    <source src={src} type="video/mp4" />
    <p><a href={src}>Download the video</a></p>
  </video>;
}
