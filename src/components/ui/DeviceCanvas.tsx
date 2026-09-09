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
    let intersecting = false;
    let activated = false;

    const cancelPending = () => {
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
      timer = 0;
      idle = 0;
    };
    const activate = () => {
      idle = 0;
      if (!intersecting || !desktop.matches || document.visibilityState !== "visible") return;
      activated = true;
      setEnhance(true);
    };
    const update = () => {
      cancelPending();
      if (!desktop.matches) {
        activated = false;
        setEnhance(false);
        setReady(false);
        return;
      }
      if (activated || !intersecting || document.visibilityState !== "visible") return;
      // The above-the-fold entrance is foreground work. Waiting for a timer
      // and then an idle slot leaves the still on screen while the user waits
      // for the phone to move. Start loading as soon as the hero is visible.
      if (priority) {
        activate();
        return;
      }
      timer = window.setTimeout(() => {
        timer = 0;
        if ("requestIdleCallback" in window) {
          idle = window.requestIdleCallback(activate, { timeout: 1000 });
        } else {
          activate();
        }
      }, 250);
    };
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    }, { rootMargin: "100px" });
    observer.observe(element);
    desktop.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      cancelPending();
    };
  }, [priority]);

  // Swap layers in one paint. Crossfading a still and a moving 3D pose creates
  // two translucent phones; the model already owns its entrance animation.
  const showModel = enhance && ready;

  return (
    <div
      ref={container}
      className={`relative ${className}`}
      style={{ aspectRatio: aspect }}
      data-device={device}
      data-device-ready={showModel}
    >
      {posterContent ? (
        <div
          data-device-poster
          className={`absolute inset-0 ${showModel ? "opacity-0" : "opacity-100"}`}
        >
          {posterContent}
        </div>
      ) : (
        <ResponsiveImage
          src={poster ?? screen}
          alt={alt}
          sizes={posterSizes ?? (device === "laptop" ? "(max-width: 767px) 90vw, 600px" : "(max-width: 767px) 80vw, 480px")}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          data-device-poster
          className={`absolute inset-0 h-full w-full object-contain ${showModel ? "opacity-0" : "opacity-100"}`}
        />
      )}
      <div data-device-live className={`absolute inset-0 ${showModel ? "opacity-100" : "opacity-0"}`}>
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
