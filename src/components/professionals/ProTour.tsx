"use client";

import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { useTheme } from "@/lib/theme";

/**
 * The hero's second, lighter way in: a two-minute tour in a dialog, for the
 * visitor who wants to see the product before talking to anyone. The clip
 * follows the site theme like every other workspace recording.
 */
export default function ProTour({ label, open: openLabel, close }: { label: string; open: string; close: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const { theme } = useTheme();
  const src = theme === "dark" ? "/videos/professionals/tour-dark.mp4" : "/videos/professionals/tour.mp4";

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
            <video key={src} src={src} className="block aspect-[16/10] w-full" controls autoPlay muted playsInline />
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
