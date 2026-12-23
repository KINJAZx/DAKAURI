"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

export interface LightboxPhotoItem {
  photoId: number;
  url: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export function GalleryLightbox({ photos }: { photos: LightboxPhotoItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastOpenedIdx = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();

  function openAt(idx: number) {
    lastOpenedIdx.current = idx;
    setActiveIndex(idx);
  }

  function closeLightbox() {
    dialog.current?.close();
    setActiveIndex(null);
    const idx = lastOpenedIdx.current;
    if (idx !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[idx]?.focus();
      });
    }
  }

  useEffect(() => {
    if (activeIndex === null) return;
    if (!dialog.current?.open) dialog.current?.showModal();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((cur) => (cur === null ? null : (cur + 1) % photos.length));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((cur) => (cur === null ? null : (cur - 1 + photos.length) % photos.length));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p, idx) => (
          <figure
            key={p.photoId}
            className="depth-card overflow-hidden rounded-2xl border border-canopy/12 bg-ground"
          >
            <button
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => openAt(idx)}
              aria-label={`Perbesar foto: ${p.alt}`}
              className="group relative block aspect-[3/2] w-full overflow-hidden bg-surface text-left"
            >
              <img
                src={p.url}
                alt={p.alt}
                width={p.width}
                height={p.height}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-canopy/85 text-ground opacity-90 transition-opacity group-hover:opacity-100">
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
            {p.caption && <figcaption className="p-4 text-sm text-ink-muted">{p.caption}</figcaption>}
          </figure>
        ))}
      </div>

      {activePhoto && activeIndex !== null && (
        <dialog
          ref={dialog}
          data-lenis-prevent
          aria-label={`Pratinjau foto ${activeIndex + 1} dari ${photos.length}`}
          onClick={closeLightbox}
          onCancel={closeLightbox}
          className="photo-dialog"
        >
          <motion.div
            initial={prefersReduced ? false : { scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-canopy text-ground shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ground/12 px-4 py-3">
              <span className="tabular-nums-strict text-xs font-semibold text-ground/80">
                Foto {activeIndex + 1} dari {photos.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Tutup lightbox"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ground/10 text-ground hover:bg-ground hover:text-canopy"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-auto bg-ink p-4">
              <img
                src={activePhoto.url}
                alt={activePhoto.alt}
                width={activePhoto.width}
                height={activePhoto.height}
                className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex - 1 + photos.length) % photos.length)}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-canopy/90 text-ground hover:bg-ground hover:text-canopy"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-canopy/90 text-ground hover:bg-ground hover:text-canopy"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-ground/12 px-5 py-4 text-sm">
              <p className="font-medium text-ground">{activePhoto.caption || activePhoto.alt}</p>
            </div>
          </motion.div>
        </dialog>
      )}
    </>
  );
}
