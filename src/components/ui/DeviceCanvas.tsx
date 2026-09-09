"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import type { DeviceName, EntranceName } from "@/components/ui/DeviceModel";

/**
 * Lazy boundary for every 3D device on the site.
 *
 * three.js plus GLTFLoader is 296 KB gzipped — more than the rest of the
 * site's JavaScript put together, and none of it is needed to read the page.
 * Loading `DeviceModel` dynamically keeps it out of the entry chunk and off
 * the hydration path. The poster lives outside that lazy boundary so it is
 * present in the server HTML, during loading, and without WebGL or JavaScript.
 * One shared chunk however many devices a page has.
 */
const DeviceModel = dynamic(() => import("@/components/ui/DeviceModel"), {
  ssr: false,
});

export default function DeviceCanvas({
  screen,
  poster,
  posterContent,
  posterSizes,
  alt = "",
  priority = false,
  device = "phone",
  entrance = "settle",
  fill = 0.9,
  fitBy,
  envIntensity,
  parallax,
  tilt,
  scrollScope,
  className = "",
  aspect = "1494 / 2364",
}: {
  screen: string;
  poster?: string;
  /** A composed fallback, such as a screen inside a phone frame. */
  posterContent?: ReactNode;
  /** Width of the painted poster, which can be narrower than its canvas box. */
  posterSizes?: string;
  alt?: string;
  priority?: boolean;
  device?: DeviceName;
  entrance?: EntranceName;
  fill?: number;
  fitBy?: "height" | "width";
  envIntensity?: number;
  parallax?: number;
  tilt?: number;
  scrollScope?: string;
  className?: string;
  /** The canvas box. Wider than the device, which needs room to turn. */
  aspect?: string;
}) {
  const [ready, setReady] = useState(false);
  const [enhance, setEnhance] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    const desktop = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!element || connection?.saveData) return;
    let timer = 0;
    let idle = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting || !desktop.matches) return;
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) {
          idle = window.requestIdleCallback(() => setEnhance(true));
        } else {
          setEnhance(true);
        }
      }, priority ? 1800 : 250);
    }, { rootMargin: "100px" });
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [priority]);

  return (
    <div
      ref={container}
      className={`relative ${className}`}
      style={{ aspectRatio: aspect }}
      data-device={device}
      data-device-ready={ready}
    >
      {posterContent ? (
        <div
          data-device-poster
          className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${ready ? "opacity-0" : "opacity-100"}`}
        >
          {posterContent}
        </div>
      ) : <ResponsiveImage
        src={poster ?? screen}
        alt={alt}
        sizes={posterSizes ?? (device === "laptop" ? "(max-width: 767px) 90vw, 600px" : "(max-width: 767px) 80vw, 480px")}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        data-device-poster
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-200 motion-reduce:transition-none ${ready ? "opacity-0" : "opacity-100"}`}
      />}
      <div className={`absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-0"}`}>
        {enhance && <DeviceModel
          screen={screen}
          device={device}
          entrance={entrance}
          fill={fill}
          fitBy={fitBy ?? (device === "laptop" ? "width" : "height")}
          envIntensity={envIntensity}
          parallax={parallax}
          tilt={tilt}
          scrollScope={scrollScope}
          onReady={setReady}
          className="h-full w-full"
        />}
      </div>
    </div>
  );
}
