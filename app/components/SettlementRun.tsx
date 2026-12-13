"use client";
import { useEffect, useState } from "react";

const STEPS = ["bill received", "checked", "recorded", "confirmed ✓"];
const WAITING = -1;
const DONE = STEPS.length - 1;
const STEP_MS = 170;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Each jurisdiction's network bill moves through the same four steps, one after another.
export default function SettlementRun({ states }: { states: string[] }) {
  // Starts finished, so the server-rendered HTML reads correctly without JavaScript.
  const [progress, setProgress] = useState<number[]>(() => states.map(() => DONE));
  // Bumping this restarts the animation; the effect below owns every timer.
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const timers = [window.setTimeout(() => setProgress(states.map(() => WAITING)), 0)];
    states.forEach((_, i) => {
      STEPS.forEach((__, step) => {
        const at = 500 + i * STEP_MS * 2.2 + step * STEP_MS;
        timers.push(window.setTimeout(() => setProgress((p) => p.map((v, j) => (j === i ? step : v))), at));
      });
    });
    return () => timers.forEach(clearTimeout);
  }, [states, runId]);

  const allDone = progress.every((p) => p === DONE);

  return (
    <>
      <ul className="text-[16px]" data-settle>
        {states.map((s, i) => {
          const p = progress[i] ?? WAITING;
          return (
            <li key={s} className="flex justify-between items-center gap-4 border-t border-hair py-3">
              <span>{s}</span>
              <span
                data-status
                className={`whitespace-nowrap transition-colors ${
                  p === DONE ? "text-lilac font-medium" : p >= 0 ? "text-mist/70" : "text-mist/30"
                }`}
              >
                {p >= 0 ? STEPS[p] : "waiting"}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-hair pt-4 flex items-center justify-between gap-4">
        <p className="text-[14px] text-muted" aria-live="polite" data-settle-msg>
          {allDone ? `All ${states.length} jurisdictions checked and confirmed` : "Processing this month's network bills"}
        </p>
        <button
          type="button"
          data-settle-btn
          onClick={() => setRunId((n) => n + 1)}
          disabled={!allDone}
          className="shrink-0 rounded-full border border-hair px-4 py-2 text-[14px] leading-none text-mist hover:border-lilac hover:text-lilac disabled:opacity-40 disabled:hover:border-hair disabled:hover:text-mist transition-colors"
        >
          {allDone ? "Run it again" : "Running"}
        </button>
      </div>
    </>
  );
}
