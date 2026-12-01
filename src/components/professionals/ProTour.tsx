"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";

/**
 * The hero's second, lighter way in: the narrated two-minute xHeal Provider
 * Workspace tour in a dialog, for the visitor who wants to see the product
 * before talking to anyone. Opening it is the visitor's own click, so it plays
 * with sound; nothing downloads until then.
 *
 * The player is deliberately bare: the film, a hairline progress bar you can
 * click to seek, play/pause, and volume (a slider that opens beside the
 * speaker on hover or focus; the speaker itself mutes). Controls fade out
 * while it plays and come back on pointer movement, focus or pause. Space
 * toggles play, M mutes, left/right skip 5 s, up/down change volume,
 * Escape closes.
 */
const SRC = "/videos/professionals/demo-tour.mp4";
const POSTER = "/images/professionals/demo-tour-poster.webp";
const IDLE_MS = 1800;

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export default function ProTour({ label, open: openLabel, close }: { label: string; open: string; close: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const idle = useRef(0);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [awake, setAwake] = useState(true);

  const wake = useCallback(() => {
    setAwake(true);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setAwake(false), IDLE_MS);
  }, []);

  const toggle = useCallback(() => {
    const clip = video.current;
    if (!clip) return;
    if (clip.paused) clip.play().catch(() => {});
    else clip.pause();
    wake();
  }, [wake]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const onClose = () => {
      setShown(false);
      setPlaying(false);
      setTime(0);
    };
    element.addEventListener("close", onClose);
    return () => element.removeEventListener("close", onClose);
  }, []);

  useEffect(() => () => window.clearTimeout(idle.current), []);

  const onKey = (event: React.KeyboardEvent) => {
    const clip = video.current;
    if (!clip) return;
    if (event.key === " " || event.key === "k") {
      if ((event.target as HTMLElement).tagName === "BUTTON" && event.key === " ") return;
      event.preventDefault();
      toggle();
    }
    if (event.key === "m") {
      clip.muted = !clip.muted;
      wake();
    }
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      if ((event.target as HTMLElement).tagName === "INPUT") return;
      event.preventDefault();
      clip.volume = Math.min(1, Math.max(0, clip.volume + (event.key === "ArrowUp" ? 0.1 : -0.1)));
      clip.muted = clip.volume === 0;
      wake();
    }
    if (event.key === "ArrowRight") clip.currentTime = Math.min(clip.duration, clip.currentTime + 5);
    if (event.key === "ArrowLeft") clip.currentTime = Math.max(0, clip.currentTime - 5);
  };

  const seek = (event: React.PointerEvent<HTMLDivElement>) => {
    const clip = video.current;
    if (!clip || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    clip.currentTime = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) * duration;
    wake();
  };

  const visible = awake || !playing;
  const progress = duration ? (time / duration) * 100 : 0;

  return (
    <>
      <button
        type="button"
        className="x-btn x-btn--ghost"
        onClick={() => {
          setShown(true);
          setAwake(true);
          dialog.current?.showModal();
          // The dialog would focus its first button (close), so Space would close it. Focus the player.
          stage.current?.focus();
        }}
      >
        <Play size={16} aria-hidden="true" /> {openLabel}
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="pro-tour m-auto w-[min(1180px,94vw)] overflow-visible bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        onKeyDown={onKey}
      >
        <div
          ref={stage}
          tabIndex={-1}
          className={`group relative overflow-hidden rounded-[14px] bg-black outline-none ${visible ? "" : "cursor-none"}`}
          onPointerMove={wake}
          onFocus={wake}
        >
          {shown && (
            <video
              ref={(clip) => {
                video.current = clip;
                if (!clip || clip.dataset.started) return;
                clip.dataset.started = "true";
                // Sound first; if the browser refuses, play muted so the tour still starts.
                clip.play().catch(() => {
                  clip.muted = true;
                  clip.play().catch(() => {});
                });
              }}
              src={SRC}
              poster={POSTER}
              playsInline
              className="block aspect-video w-full"
              onClick={toggle}
              onPlay={() => {
                setPlaying(true);
                wake();
              }}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onVolumeChange={(event) => {
                setMuted(event.currentTarget.muted);
                setVolume(event.currentTarget.volume);
              }}
              onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
              onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
            />
          )}

          {/* Centre play mark, only while paused. */}
          {shown && !playing && (
            <button
              type="button"
              onClick={toggle}
              aria-label="Play"
              className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black shadow-lg transition-transform duration-200 hover:scale-105"
            >
              <Play size={24} className="translate-x-[1px]" fill="currentColor" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={close}
            className={`absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-black/40 text-white/90 transition-opacity duration-300 hover:bg-black/60 ${visible ? "opacity-100" : "opacity-0"}`}
          >
            <X size={16} aria-hidden="true" />
          </button>

          {/* Bottom bar: play, time, hairline progress, mute. */}
          <div
            className={`absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/55 to-transparent px-4 pb-3 pt-10 text-white transition-opacity duration-300 ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="flex size-7 items-center justify-center text-white/90 hover:text-white">
              {playing ? <Pause size={16} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
            </button>
            <span className="w-[4.5rem] shrink-0 text-[12px] tabular-nums text-white/75">
              {clock(time)} / {clock(duration)}
            </span>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(time)}
              aria-valuetext={`${clock(time)} of ${clock(duration)}`}
              className="group/bar relative flex h-5 flex-1 cursor-pointer items-center"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                seek(event);
              }}
              onPointerMove={(event) => {
                if (event.buttons) seek(event);
              }}
            >
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/25 transition-[height] duration-150 group-hover/bar:h-[4px]">
                <div className="h-full bg-white" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="group/vol flex items-center">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                aria-label="Volume"
                className="tour-volume w-0 opacity-0 transition-[width,opacity,margin] duration-200 group-focus-within/vol:mr-2 group-focus-within/vol:w-[76px] group-focus-within/vol:opacity-100 group-hover/vol:mr-2 group-hover/vol:w-[76px] group-hover/vol:opacity-100"
                style={{ "--fill": `${(muted ? 0 : volume) * 100}%` } as React.CSSProperties}
                onChange={(event) => {
                  const clip = video.current;
                  if (!clip) return;
                  clip.volume = Number(event.target.value);
                  clip.muted = clip.volume === 0;
                  wake();
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const clip = video.current;
                  if (!clip) return;
                  if (clip.muted && clip.volume === 0) clip.volume = 0.6;
                  clip.muted = !clip.muted;
                  wake();
                }}
                aria-label={muted ? "Unmute" : "Mute"}
                className="flex size-7 items-center justify-center text-white/90 hover:text-white"
              >
                {muted || volume === 0 ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
