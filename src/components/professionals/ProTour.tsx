"use client";

import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";

/**
 * The hero's second, lighter way in: the narrated two-minute xHeal Provider
 * Workspace tour in a dialog, for the visitor who wants to see the product
 * before talking to anyone. Opening it is the visitor's own click, so it plays
 * with sound; nothing downloads until then.
 */
const SRC = "/videos/professionals/demo-tour.mp4";
const POSTER = "/images/professionals/demo-tour-poster.webp";
export default function ProTour({ label, open: openLabel, close }: { label: string; open: string; close: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const onClose = () => setShown(false);
    element.addEventListener("close", onClose);
    return () => element.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <button
        type="button"
        className="x-btn x-btn--ghost"
        onClick={() => {
          setShown(true);
          dialog.current?.showModal();
        }}
      >
        <Play size={16} aria-hidden="true" /> {openLabel}
      </button>
      <dialog
        ref={dialog}
        aria-label={label}
        className="pro-tour m-auto w-[min(1100px,94vw)] overflow-visible rounded-[18px] bg-transparent p-0 backdrop:bg-black/70"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="relative overflow-hidden rounded-[18px] border border-xborder-subtle bg-xbg shadow-2xl">
          {shown && (
            <video
              src={SRC}
              poster={POSTER}
              className="block aspect-video w-full bg-black"
              controls
              playsInline
              ref={(clip) => {
                if (!clip || !clip.paused) return;
                // Sound first; if the browser refuses, play muted so the tour still starts.
                clip.play().catch(() => {
                  clip.muted = true;
                  clip.play().catch(() => {});
                });
              }}
            />
          )}
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={close}
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-black/60 text-white"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </>
  );
}
