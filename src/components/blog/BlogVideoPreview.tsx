"use client";

import { useEffect, useRef, useState } from "react";

interface BlogVideoPreviewProps {
  src: string;
  poster: string;
  paused: boolean;
  position?: string;
}

/** Decorative, silent card preview. The article contains the controlled player. */
export default function BlogVideoPreview({ src, poster, paused, position }: BlogVideoPreviewProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let visible = false;
    let active = true;
    const update = () => {
      if (!visible || paused || document.hidden) {
        video.pause();
        return;
      }
      if (!video.getAttribute("src")) video.src = src;
      void video.play().catch(() => {
        if (active) setReady(false);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: 0.25 });
    observer.observe(video);
    document.addEventListener("visibilitychange", update);
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      video.pause();
    };
  }, [src, paused]);

  return <video
    ref={ref}
    data-blog-preview
    muted
    loop
    playsInline
    preload="none"
    poster={poster}
    aria-hidden="true"
    tabIndex={-1}
    onPlaying={() => setReady(true)}
    onError={() => setReady(false)}
    className={`pointer-events-none absolute inset-0 h-full w-full bg-white object-contain ${ready ? "opacity-100" : "opacity-0"}`}
    style={{ objectPosition: position }}
  />;
}
