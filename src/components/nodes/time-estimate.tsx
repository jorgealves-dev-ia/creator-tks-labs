"use client";

import { useEffect, useMemo } from "react";

import { t } from "@/lib/i18n/pt-BR";
import { durationLabel, estimateFor } from "@/lib/generation/timing";
import { loadGenerationTimes, useGenerationTimes } from "@/lib/generation/timing-store";

/**
 * «Costuma levar ~2 min 30 s · a última levou 2 min 37 s» — under the button, from
 * what this account measured. Nothing measured for this choice, nothing on screen.
 */
export function TimeEstimate({ timeKey }: { timeKey: string | null }) {
  const timed = useGenerationTimes((state) => state.timed);
  const estimate = useMemo(
    () => (timeKey === null ? null : estimateFor(timed, timeKey)),
    [timed, timeKey],
  );

  useEffect(() => {
    loadGenerationTimes();
  }, []);

  if (!estimate) return null;

  return (
    <p className="mt-1 text-center text-[10px] text-ink-faint" data-time-estimate>
      {t.generation.timing.estimate(
        durationLabel(estimate.typicalMs),
        durationLabel(estimate.lastMs),
        estimate.count,
      )}
    </p>
  );
}
