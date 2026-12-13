"use client";
import { useState } from "react";
import type { Work } from "../content";

export default function WorkList({ work, filters }: { work: Work[]; filters: string[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const shown = tag ? work.filter((w) => w.tags.includes(tag)) : work;

  const chip = (label: string, value: string | null) => {
    const on = tag === value;
    return (
      <button
        key={label}
        type="button"
        aria-pressed={on}
        data-chip={value ?? ""}
        onClick={() => setTag(value)}
        className={`rounded-full border px-4 py-2 text-[15px] leading-none transition-colors ${
          on ? "bg-lilac border-lilac text-night" : "border-hair text-mist/80 hover:border-lilac hover:text-lilac"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 mb-8">
        <span className="note text-[19px] text-muted mr-2">Filter by stack</span>
        {chip("Everything", null)}
        {filters.map((f) => chip(f, f))}
        <span className="text-[14px] text-muted ml-auto" aria-live="polite" data-count>
          {tag ? `${shown.length} of ${work.length} projects use ${tag}` : `${work.length} projects`}
        </span>
      </div>
      <ol className="border-b border-mist/60">
        {shown.map((w) => (
          <li key={w.title} data-tags={w.tags.join("|")} className="row grid grid-cols-12 gap-x-6 gap-y-3 border-t border-hair py-8 md:py-10">
            <p className="col-span-12 md:col-span-2 note text-[20px] text-lilac">{w.years}</p>
            <div className="col-span-12 md:col-span-6">
              <h3 className="font-display font-bold text-[clamp(26px,2.8vw,36px)] leading-[1.05] tracking-tight">
                <span className="row-title pb-1">{w.title}</span>
              </h3>
              <p className="mt-4 text-[17px] leading-relaxed max-w-[54ch] text-mist/85">{w.body}</p>
              <p className="mt-3 text-[14px] text-muted">{w.stack}</p>
            </div>
            <div className="col-span-12 md:col-span-4 md:text-right">
              {w.figure ? (
                <>
                  <p className="row-fig display text-[clamp(52px,5.8vw,84px)] transition-colors">{w.figure}</p>
                  <p className="text-[15px] text-muted mt-1">{w.figureNote}</p>
                </>
              ) : (
                <p className="note text-[22px] text-muted md:pt-4">Quiet, essential plumbing</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
