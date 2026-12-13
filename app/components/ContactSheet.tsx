"use client";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "../content";

const PER_STRIP = 6;

// Thumbnails are built by scripts/make-thumbnails.mjs (npm run photos): /photos/x.jpg -> /photos/thumbs/x.webp
export const thumbnailOf = (src: string) => src.replace(/^\/photos\/(.+)\.\w+$/, "/photos/thumbs/$1.webp");

function PickCircle() {
  // A grease-pencil loop, the way favourites get marked on a real contact sheet
  return (
    <svg aria-hidden className="pick pointer-events-none absolute -inset-x-3 -inset-y-4 w-[calc(100%+1.5rem)] h-[calc(100%+2rem)]" viewBox="0 0 200 140" preserveAspectRatio="none" fill="none">
      <path d="M100 8 C 160 6, 194 30, 192 70 C 190 112, 150 134, 96 132 C 40 130, 6 108, 8 68 C 10 30, 50 10, 112 12 C 130 13, 140 16, 150 20" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

// Static export has no image server, so next/image could not resize these. Instead the thumbnail is a
// pre-built 480px WebP; the browser picks it or the full photo from srcSet, using sizes to know the
// on-screen width. width and height reserve the space, so nothing jumps while photos load.
function Thumbnail({ photo, frameNumber }: { photo: Photo; frameNumber: number }) {
  if (!photo.src) {
    return (
      <span className="unexposed absolute inset-0 flex items-center justify-center">
        <span className="note text-mist/55 text-[15px]">Frame {frameNumber}</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see the comment above
    <img
      src={thumbnailOf(photo.src)}
      srcSet={`${thumbnailOf(photo.src)} 480w, ${photo.src} 1200w`}
      sizes="(min-width: 768px) 200px, 33vw"
      width={photo.landscape ? 1600 : 1200}
      height={photo.landscape ? 1200 : 1600}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}

function FullPhoto({ photo }: { photo: Photo }) {
  if (!photo.src) {
    return (
      <span className={`unexposed flex items-center justify-center text-center ${photo.landscape ? "w-full max-h-full aspect-[4/3]" : "h-full max-w-full aspect-[3/4]"}`}>
        <span className="note text-mist/55 text-[22px] max-w-[30ch]">No photo here yet. Add one in content.ts and it appears on this frame.</span>
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- full-size photo, already sized for the viewer
  return <img src={photo.src} alt={photo.caption} className="block max-h-full max-w-full w-auto h-auto object-contain" />;
}

export default function ContactSheet({ photos }: { photos: Photo[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const frameButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const lastViewed = useRef(0);

  const strips: Photo[][] = [];
  for (let start = 0; start < photos.length; start += PER_STRIP) strips.push(photos.slice(start, start + PER_STRIP));

  const show = (index: number) => {
    setOpenIndex(index);
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const step = (delta: number) =>
    setOpenIndex((index) => (index === null ? index : (index + delta + photos.length) % photos.length));

  const isOpen = openIndex !== null;
  useEffect(() => {
    if (openIndex !== null) lastViewed.current = openIndex;
  }, [openIndex]);

  // showModal() runs before React has rendered the viewer's contents, so the browser has nothing to
  // focus yet. Once the contents exist, put focus on Close, the first control.
  useEffect(() => {
    if (isOpen) closeButton.current?.focus();
  }, [isOpen]);

  const onClose = () => {
    setOpenIndex(null);
    // Return focus to the frame last shown, so a keyboard user carries on from where they were
    frameButtons.current[lastViewed.current]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  const current = openIndex === null ? null : photos[openIndex];

  return (
    <>
      <div className="paper sheet rounded-[2px] px-4 py-6 sm:px-8 sm:py-9 md:px-12 md:py-12">
        <div className="mb-5 md:mb-7">
          <p className="text-[14px] opacity-70">{photos.length} frames. Select one to look closer.</p>
        </div>

        <div className="space-y-5 md:space-y-7">
          {strips.map((strip, stripIndex) => (
            <div key={stripIndex} className="film">
              <ul aria-label={`Film strip ${stripIndex + 1}`} className="grid grid-cols-3 md:grid-cols-6 gap-x-[6px] gap-y-3">
                {strip.map((photo, indexInStrip) => {
                  const index = stripIndex * PER_STRIP + indexInStrip;
                  const frameNumber = index + 1;
                  return (
                    <li key={index} className={`relative ${photo.landscape ? "col-span-2" : ""}`}>
                      <button
                        ref={(el) => {
                          frameButtons.current[index] = el;
                        }}
                        type="button"
                        data-frame={index}
                        onClick={() => show(index)}
                        aria-label={`Open frame ${frameNumber}: ${photo.caption}${photo.pick ? " (a favourite)" : ""}`}
                        className={`frame group relative block w-full overflow-hidden ${photo.landscape ? "aspect-[3/2]" : "aspect-[3/4]"}`}
                      >
                        <Thumbnail photo={photo} frameNumber={frameNumber} />
                      </button>
                      <p aria-hidden className="edge flex justify-between mt-1 px-0.5">
                        <span>{frameNumber}</span>
                        <span>{frameNumber}A</span>
                      </p>
                      {photo.pick && <PickCircle />}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <dialog ref={dialog} className="loupe" aria-label="Photo viewer" onClose={onClose} onKeyDown={onKeyDown}>
        {current && openIndex !== null && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              {/* Announced on each step, so a screen reader user hears where they are */}
              <p className="text-[14px] text-muted" aria-live="polite">
                Frame {openIndex + 1} of {photos.length}
              </p>
              <form method="dialog">
                <button ref={closeButton} className="rounded-full border border-hair px-4 py-2 text-[14px] leading-none hover:border-lilac hover:text-lilac transition-colors">
                  Close
                </button>
              </form>
            </div>
            {/* Fixed-size stage, so the controls below never move between frames */}
            <div className="loupe-stage relative flex items-center justify-center">
              <FullPhoto photo={current} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-start gap-x-8 gap-y-4">
              <div className="min-w-0">
                <p className="display text-[clamp(24px,3vw,34px)]">{current.caption}</p>
                {(current.place || current.year) && (
                  <p className="note text-[19px] text-lilac mt-1">{[current.place, current.year].filter(Boolean).join(", ")}</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0 whitespace-nowrap justify-end order-first sm:order-none">
                <button type="button" onClick={() => step(-1)} className="rounded-full border border-hair px-3 sm:px-4 py-2 text-[15px] leading-none hover:border-lilac hover:text-lilac transition-colors">
                  <span aria-hidden>←</span> Previous
                </button>
                <button type="button" onClick={() => step(1)} className="rounded-full border border-hair px-3 sm:px-4 py-2 text-[15px] leading-none hover:border-lilac hover:text-lilac transition-colors">
                  Next <span aria-hidden>→</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
