"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import DeviceCanvas from "@/components/ui/DeviceCanvas";
import type { ScreenPointer } from "@/components/ui/DeviceModel";

type Point = { x: number; y: number };

export type LaptopScreen = {
  src: string;
  darkSrc?: string;
  label: string;
  alt: string;
  /** Where to click, on any screen, to open this one (its sidebar item). */
  entry: Point;
  /** A better place to click when arriving from the screen before it. */
  fromPrevious?: Point;
  /** Where the pointer settles once this screen is showing. */
  rest: Point;
};

/**
 * Time on a screen after it appears, before the pointer sets off again. With
 * the glide and click that makes about four seconds a screen.
 */
const SCREEN_MS = 3200;
/** The glide to a control is 0.65 s in DeviceModel; the press lands just after. */
const SWAP_AFTER_MS = 800;
const REST_AFTER_MS = 1400;

/**
 * The professional hero's laptop, walking through the workspace.
 *
 * A cursor on the display moves to the control that opens the next screen,
 * clicks it, the screen changes, and the cursor drifts onto the new view —
 * the way someone would actually get from Analytics to a patient's dashboard.
 *
 * Only the live model can do any of this: the poster is one rendered still.
 * So the walk and the switcher wait for `DeviceCanvas` to report the model
 * ready, and without it (phones, reduced motion, Save-Data, no WebGL) the
 * laptop holds the first screen and no switcher is shown.
 */
export default function ProHeroLaptop({
  screens,
  poster,
  posterDark,
  label,
}: {
  screens: LaptopScreen[];
  poster: string;
  posterDark?: string;
  label: string;
}) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  /** The lid has finished opening: the walk starts at once from here. */
  const [settled, setSettled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pointer, setPointer] = useState<ScreenPointer | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const clicks = useRef(0);
  const steps = useRef<number[]>([]);
  const current = useRef(0);
  useEffect(() => {
    current.current = active;
  }, [active]);

  const cancel = () => {
    steps.current.forEach((step) => window.clearTimeout(step));
    steps.current = [];
  };

  /** Click through to `target`, then let the pointer settle on it. */
  const go = useCallback((target: number) => {
    cancel();
    const from = current.current;
    if (target === from) return;
    const screen = screens[target];
    const at = target === (from + 1) % screens.length && screen.fromPrevious ? screen.fromPrevious : screen.entry;
    clicks.current += 1;
    setPointer({ ...at, click: clicks.current });
    steps.current = [
      window.setTimeout(() => setActive(target), SWAP_AFTER_MS),
      window.setTimeout(() => setPointer({ ...screen.rest, click: clicks.current }), REST_AFTER_MS),
    ];
  }, [screens]);

  useEffect(() => cancel, []);

  useEffect(() => {
    const element = box.current;
    const device = element?.querySelector("[data-device]");
    if (!element || !device) return;
    // `data-device-phase` lives on the model's own host, which mounts later,
    // so watch the whole subtree for it.
    const check = () => {
      setReady(device.getAttribute("data-device-state") === "ready");
      setSettled(element.querySelector("[data-device-phase]")?.getAttribute("data-device-phase") === "settled");
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(element, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-device-state", "data-device-phase"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (ready) setPointer((value) => value ?? { ...screens[0].rest, click: clicks.current });
  }, [ready, screens]);

  useEffect(() => {
    const element = box.current;
    if (!ready || !settled || !element) return;
    let visible = false;
    let timer = 0;
    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    const schedule = () => {
      stop();
      if (!visible || paused || document.visibilityState !== "visible") return;
      timer = window.setTimeout(() => {
        started.current = true;
        go((current.current + 1) % screens.length);
      }, started.current ? SCREEN_MS : 0);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: 0.4 });
    observer.observe(element);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      stop();
    };
  }, [ready, settled, paused, active, screens.length, go]);

  const screen = screens[ready ? active : 0];

  return (
    <div
      ref={box}
      className="pro-laptop"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <DeviceCanvas
        device="laptop"
        entrance="open"
        screen={screen.src}
        screenDark={screen.darkSrc}
        poster={poster}
        posterDark={posterDark}
        alt={screen.alt}
        pointer={pointer}
        priority
        aspect="1.3 / 1"
        fill={0.8}
        overscan={0.2}
        envIntensity={0.45}
        parallax={0.03}
        tilt={7}
        className="w-full"
      />
      <div className="pro-screens" role="group" aria-label={label} aria-hidden={!ready} inert={!ready} data-ready={ready}>
        {screens.map((item, index) => (
          <button
            key={item.src}
            type="button"
            className="pro-screens__item"
            aria-pressed={index === active}
            onClick={() => {
              started.current = true;
              go(index);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
