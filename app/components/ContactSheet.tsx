"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "../content";

const PER_STRIP = 6;

function PickCircle() {
  // A grease-pencil loop, the way favourites get marked on a real contact sheet
  return (
    <svg aria-hidden className="pick pointer-events-none absolute -inset-x-3 -inset-y-4 w-[calc(100%+1.5rem)] h-[calc(100%+2rem)]" viewBox="0 0 200 140" preserveAspectRatio="none" fill="none">
      <path d="M100 8 C 160 6, 194 30, 192 70 C 190 112, 150 134, 96 132 C 40 130, 6 108, 8 68 C 10 30, 50 10, 112 12 C 130 13, 140 16, 150 20" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function Frame({ photo, n, big = false }: { photo: Photo; n: number; big?: boolean }) {
  if (photo.src) {
    // Static export serves images unoptimised, so next/image would add nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo.src} alt={photo.caption} loading={big ? "eager" : "lazy"} className={big ? "block max-h-full max-w-full w-auto h-auto object-contain" : "absolute inset-0 w-full h-full object-cover"} />;
  }
  return (
    <span className={`unexposed flex items-center justify-center text-center ${big ? `${photo.landscape ? "w-full max-h-full aspect-[4/3]" : "h-full max-w-full aspect-[3/4]"}` : "absolute inset-0"}`}>
      <span className={`note text-mist/55 ${big ? "text-[22px] max-w-[30ch]" : "text-[15px]"}`}>
        {big ? "No photo here yet. Add one in content.ts and it appears on this frame." : `Frame ${n}`}
      </span>
    </span>
  );
}

export default function ContactSheet({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const strips: Photo[][] = [];
  for (let i = 0; i < photos.length; i += PER_STRIP) strips.push(photos.slice(i, i + PER_STRIP));

  const show = (i: number) => {
    setOpen(i);
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setOpen(null);
    el.addEventListener("keydown", onKey);
    el.addEventListener("close", onClose);
    return () => {
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("close", onClose);
    };
  }, [step]);

  const cur = open === null ? null : photos[open];

  return (
    <>
      <div data-photos={JSON.stringify(photos)} className="paper sheet rounded-[2px] px-4 py-6 sm:px-8 sm:py-9 md:px-12 md:py-12">
        <div className="mb-5 md:mb-7">
          <p className="text-[14px] opacity-70">
            {photos.length} frames. Select one to look closer.
          </p>
        </div>

        <div className="space-y-5 md:space-y-7">
          {strips.map((strip, si) => (
            <div key={si} className="film">
              <ul className="grid grid-cols-3 md:grid-cols-6 gap-x-[6px] gap-y-3">
                {strip.map((p, pi) => {
                  const i = si * PER_STRIP + pi;
                  const n = i + 1;
                  return (
                    <li key={i} className={`relative ${p.landscape ? "col-span-2" : ""}`}>
                      <button
                        type="button"
                        data-frame={i}
                        onClick={() => show(i)}
                        aria-label={`Open frame ${n}: ${p.caption}`}
                        className={`frame group relative block w-full overflow-hidden ${p.landscape ? "aspect-[3/2]" : "aspect-[3/4]"}`}
                      >
                        <Frame photo={p} n={n} />
                      </button>
                      <p aria-hidden className="edge flex justify-between mt-1 px-0.5">
                        <span>{n}</span>
                        <span>{n}A</span>
                      </p>
                      {p.pick && <PickCircle />}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <dialog ref={dialog} className="loupe" aria-label="Photo viewer">
        {cur && open !== null && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[14px] text-muted">
                Frame {open + 1} of {photos.length}
              </p>
              <form method="dialog">
                <button className="rounded-full border border-hair px-4 py-2 text-[14px] leading-none hover:border-lilac hover:text-lilac transition-colors">
                  Close
                </button>
              </form>
            </div>
            {/* Fixed-size stage, so the controls below never move between frames */}
            <div className="loupe-stage relative flex items-center justify-center">
              <Frame photo={cur} n={open + 1} big />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-start gap-x-8 gap-y-4">
              <div className="min-w-0">
                <p className="display text-[clamp(24px,3vw,34px)]">{cur.caption}</p>
                {(cur.place || cur.year) && (
                  <p className="note text-[19px] text-lilac mt-1">{[cur.place, cur.year].filter(Boolean).join(", ")}</p>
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
