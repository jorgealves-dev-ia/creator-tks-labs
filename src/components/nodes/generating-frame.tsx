"use client";

import { useEffect, useState } from "react";

import { t } from "@/lib/i18n/pt-BR";
import type { ProgressView } from "@/lib/generation/progress";

/**
 * The frame while something is being generated — T1b, 16/12/2026.
 *
 * **The frame keeps its size; what takes the result's shape is the clip inside
 * it.** The square frame is a rule of this block (a frame that changed shape
 * would make the controls jump under the pointer), so a 9:16 job draws a 9:16
 * clip centred in the square, and a 16:9 job a wide one. The person sees the
 * shape of what is coming without the block moving.
 *
 * The motion is the information here — a light going round and a sheen passing
 * — and with reduced motion both stop while the words stay (globals.css).
 */

const copy = t.generation.progress;

/** «9:16» → width / height. Anything unreadable is a square. */
export function ratioValue(ratio: string | null | undefined): number {
  const match = /^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/u.exec(ratio ?? "");

  if (!match) return 1;

  const value = Number(match[1]) / Number(match[2]);

  return Number.isFinite(value) && value > 0 ? value : 1;
}

/** Ticks once a second while `active`, so the countdown moves without a store. */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;

    const tick = () => setNow(Date.now());
    // The first tick right away: the clock may have been asleep for minutes.
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [active]);

  return now;
}

export function GeneratingFrame({
  ratio,
  view,
}: {
  ratio: string | null;
  view: ProgressView;
}) {
  const value = ratioValue(ratio);
  // Fits inside the square: the long side fills it, the short one follows.
  const size =
    value >= 1
      ? { aspectRatio: value, width: "100%" }
      : { aspectRatio: value, height: "100%" };

  return (
    <div
      className="flex aspect-square w-full items-center justify-center rounded-lg border border-line
                 bg-canvas p-3"
      data-generating-frame
      role="status"
      aria-live="polite"
    >
      <div
        className="generating-clip relative overflow-hidden rounded-md border border-accent/30
                   bg-surface"
        style={size}
        data-ratio={ratio ?? ""}
      >
        <div className="generating-spin" aria-hidden />
        <div className="generating-sheen" aria-hidden />

        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 px-2
                     text-center"
        >
          <strong className="text-[13px] font-semibold text-ink" data-progress-title>
            {view.title}…
          </strong>
          <span
            className={`text-[11px] leading-snug ${view.overdue ? "text-warning" : "text-ink-muted"}`}
            data-progress-detail
          >
            {view.detail}
          </span>

          <ol className="mt-1 flex gap-1" aria-label={copy.steps.join(", ")}>
            {copy.steps.map((label, index) => (
              <li
                key={label}
                title={label}
                className={`h-[3px] w-5 rounded-full ${
                  index < view.step
                    ? "bg-accent-hover"
                    : index === view.step
                      ? "bg-accent-hover animate-pulse"
                      : "bg-line"
                }`}
              >
                <span className="sr-only">{label}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
