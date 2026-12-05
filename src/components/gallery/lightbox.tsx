"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, type ReactNode } from "react";

export type LightboxPhoto = { id: string; src: string; width: number; height: number; filename?: string };

type Props = {
  photos: LightboxPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  /** Extra controls rendered in the toolbar (favorite, download, note…) */
  toolbar?: (photo: LightboxPhoto) => ReactNode;
  footer?: (photo: LightboxPhoto) => ReactNode;
};

export function Lightbox({ photos, index, onIndex, onClose, toolbar, footer }: Props) {
  const photo = photos[index];
  const prev = useCallback(() => onIndex((index - 1 + photos.length) % photos.length), [index, photos.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % photos.length), [index, photos.length, onIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA" || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, prev, next]);

  // Preload neighbours for snappy navigation
  useEffect(() => {
    [photos[index + 1], photos[index - 1]].forEach((p) => {
      if (p) {
        const img = new Image();
        img.src = p.src;
      }
    });
  }, [index, photos]);

  // Basic swipe support
  useEffect(() => {
    let startX = 0;
    const start = (e: TouchEvent) => (startX = e.touches[0].clientX);
    const end = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end);
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [prev, next]);

  if (!photo) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white fade-in" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between px-4 py-3 text-sm">
        <span className="tabular-nums text-white/60">
          {index + 1} / {photos.length}
        </span>
        <div className="flex items-center gap-1">
          {toolbar?.(photo)}
          <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10" aria-label="Close">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 md:px-16">
        <img key={photo.id} src={photo.src} alt="" className="max-h-full max-w-full object-contain fade-in select-none" />
        {photos.length > 1 ? (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full p-3 hover:bg-white/10 md:block"
              aria-label="Previous"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full p-3 hover:bg-white/10 md:block"
              aria-label="Next"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        ) : null}
      </div>
      <div className="min-h-12 px-4 py-3">{footer?.(photo)}</div>
    </div>
  );
}
