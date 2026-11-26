"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import type { DeviceName, EntranceName, ScreenPointer } from "@/components/ui/DeviceModel";
import { useTheme } from "@/lib/theme";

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
type DeviceModelComponent = typeof import("@/components/ui/DeviceModel").default;
let modelModule: Promise<typeof import("@/components/ui/DeviceModel")> | undefined;

function loadModelModule() {
  modelModule ??= import("@/components/ui/DeviceModel").catch((error) => {
    modelModule = undefined;
    throw error;
  });
  return modelModule;
}

class DeviceBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function DeviceCanvas({
  screen,
  screenDark,
  poster,
  posterDark,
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
  pointer,
  className = "",
  aspect = "1494 / 2364",
  overscan = 0,
}: {
  screen: string;
  /** The same screen in the app's dark theme, shown when the site is dark. */
  screenDark?: string;
  poster?: string;
  /** The poster with `screenDark` on it. */
  posterDark?: string;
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
  /** A cursor on the live display; ignored by the poster. */
  pointer?: ScreenPointer | null;
  className?: string;
  /** The canvas box. Wider than the device, which needs room to turn. */
  aspect?: string;
  /**
   * Extra live-canvas width on each side, as a fraction of the box width. The
   * device keeps its resting size and place; the margin is only room for a
   * turn that would otherwise be clipped at the box's edge. Width-fit only.
   */
  overscan?: number;
}) {
  const [ready, setReady] = useState(false);
  const [enhance, setEnhance] = useState(false);
  const [failed, setFailed] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [DeviceModel, setDeviceModel] = useState<DeviceModelComponent | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const liveScreen = theme === "dark" && screenDark ? screenDark : screen;

  const handleReady = useCallback((value: boolean) => {
    setReady(value);
    if (!value) {
      setFailed(true);
      setEnhance(false);
    }
  }, []);
  const handleError = useCallback(() => handleReady(false), [handleReady]);
  const handlePrepared = useCallback(() => setPrepared(true), []);

  useEffect(() => {
    if (!enhance) return;
    // Resolve the optional renderer before mounting it. A suspended dynamic
    // component can otherwise retain the departing page's head tags when a
    // visitor navigates during its download.
    let cancelled = false;
    loadModelModule().then((module) => {
      if (!cancelled) setDeviceModel(() => module.default);
    }).catch(() => {
      if (!cancelled) handleError();
    });
    return () => { cancelled = true; };
  }, [enhance, handleError]);

  useEffect(() => {
    if (!enhance || prepared || ready) return;
    // A stalled chunk, model or texture must resolve to the existing still.
    const timeout = window.setTimeout(handleError, 8000);
    return () => window.clearTimeout(timeout);
  }, [enhance, prepared, ready, handleError]);

  useEffect(() => {
    const element = container.current;
    const desktop = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!element) return;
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
      if (!intersecting || !desktop.matches || connection?.saveData || document.visibilityState !== "visible") return;
      activated = true;
      setFailed(false);
      setPrepared(false);
      setEnhance(true);
    };
    const update = () => {
      cancelPending();
      if (!desktop.matches || connection?.saveData) {
        activated = false;
        setEnhance(false);
        setReady(false);
        setFailed(Boolean(connection?.saveData));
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
      data-device-entrance={entrance}
      data-device-state={showModel ? "ready" : failed ? "fallback" : enhance ? "loading" : "pending"}
    >
      {posterContent ? (
        <div
          data-device-poster
          className={`absolute inset-0 ${showModel ? "opacity-0" : "opacity-100"}`}
        >
          {posterContent}
        </div>
      ) : (
        <>
          <ResponsiveImage
            src={poster ?? screen}
            alt={alt}
            sizes={posterSizes ?? (device === "laptop" ? "(max-width: 767px) 90vw, 600px" : "(max-width: 767px) 80vw, 480px")}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            data-device-poster
            data-surface-only={posterDark ? "light" : undefined}
            className={`absolute inset-0 h-full w-full object-contain ${showModel ? "opacity-0" : "opacity-100"}`}
          />
          {/* The server cannot know the visitor's theme, so both stills are
              in the HTML and CSS shows one. The hidden one is lazy, which
              keeps it from downloading while it is display: none. */}
          {posterDark && (
            <ResponsiveImage
              src={posterDark}
              alt={alt}
              sizes={posterSizes ?? (device === "laptop" ? "(max-width: 767px) 90vw, 600px" : "(max-width: 767px) 80vw, 480px")}
              data-device-poster
              data-surface-only="dark"
              className={`absolute inset-0 h-full w-full object-contain ${showModel ? "opacity-0" : "opacity-100"}`}
            />
          )}
        </>
      )}
      {(entrance === "flip" || entrance === "open") && <noscript><style>{`[data-device-entrance="${entrance}"] > [data-device-poster] { opacity: 1 !important; }`}</style></noscript>}
      <div
        data-device-live
        className={`absolute inset-y-0 ${overscan ? "pointer-events-none" : ""} ${showModel ? "opacity-100" : "opacity-0"}`}
        style={{ left: `${-overscan * 100}%`, right: `${-overscan * 100}%` }}
      >
        {enhance && DeviceModel && <DeviceBoundary onError={handleError}><DeviceModel
          screen={liveScreen}
          device={device}
          entrance={entrance}
          fill={fill / (1 + 2 * overscan)}
          fitBy={fitBy ?? (device === "laptop" ? "width" : "height")}
          envIntensity={envIntensity}
          parallax={parallax}
          tilt={tilt}
          scrollScope={scrollScope}
          pointer={pointer}
          onPrepared={handlePrepared}
          onReady={handleReady}
          className="h-full w-full"
        /></DeviceBoundary>}
      </div>
    </div>
  );
}
