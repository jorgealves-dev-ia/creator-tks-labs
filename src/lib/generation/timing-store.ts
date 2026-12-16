import { create } from "zustand";

import { openingTimes } from "@/lib/canvas/opening";
import type { TimedGeneration } from "@/lib/generation/timing";
import { listGenerationTimes } from "@/lib/generation/timing-actions";

/**
 * The measured times, once per page and not once per block.
 *
 * The first answer comes with the page, like the pictures; a generation that ends
 * asks again, because it has just added a measurement.
 */
export const useGenerationTimes = create<{ timed: readonly TimedGeneration[] }>(() => ({
  timed: [],
}));

let loading: Promise<void> | null = null;
let started = false;

export function loadGenerationTimes(): void {
  if (started) return;

  started = true;
  void read(openingTimes);
}

export function refreshGenerationTimes(): void {
  started = true;
  void read(null);
}

/** A failure keeps what was there: it is a note on the screen, not a state. */
function read(first: (() => Promise<TimedGeneration[] | null>) | null): Promise<void> {
  loading ??= (async () => {
    try {
      const timed = (await first?.()) ?? (await listGenerationTimes());

      useGenerationTimes.setState({ timed });
    } catch {
      // Nothing to say without a measurement.
    } finally {
      loading = null;
    }
  })();

  return loading;
}
