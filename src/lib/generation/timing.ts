/**
 * How long things take — E5b, docs/plano-estilos-video.md.
 *
 * Information, never a rule: nothing waits, stops or is refused because of a
 * number from here. The estimate is what THIS account measured, for the same
 * model at the same size; with nothing measured there is nothing to say, and the
 * screen says nothing instead of a guess.
 *
 * Pure: rows in, sentences out.
 */

export type TimedGeneration = {
  /** `imageTimeKey` or `videoTimeKey` — what makes two generations comparable. */
  key: string;
  ms: number;
};

export type TimeEstimate = { typicalMs: number; lastMs: number; count: number };

export function imageTimeKey(modelId: string, imageSize: string): string {
  return `image|${modelId}|${imageSize}`;
}

export function videoTimeKey(modelId: string, seconds: number, resolution: string): string {
  return `video|${modelId}|${seconds}|${resolution}`;
}

/**
 * Past this it was not the model: a return that never came and was fetched by
 * hand, hours later. Counting it would teach the screen to scare people.
 */
const MAX_MS = 20 * 60 * 1000;

/** How many of the latest ones speak for a model. */
const SAMPLE = 15;

type TimedRow = {
  media_kind: string | null;
  model_id: string | null;
  created_at: string;
  completed_at: string | null;
  params: unknown;
};

function numberAt(value: unknown, ...path: string[]): number | null {
  let current: unknown = value;

  for (const key of path) {
    if (typeof current !== "object" || current === null) return null;
    current = (current as Record<string, unknown>)[key];
  }

  return typeof current === "number" && Number.isFinite(current) && current >= 0 ? current : null;
}

function stringAt(value: unknown, key: string): string | null {
  if (typeof value !== "object" || value === null) return null;

  const found = (value as Record<string, unknown>)[key];

  return typeof found === "string" && found !== "" ? found : null;
}

/**
 * From the click to the file, in milliseconds.
 *
 * An image's row is written when the image already exists, so its time is the one
 * the server measured and stored. A video's row is written before the provider is
 * called, so its own two dates tell the wait, plus the preparation before them.
 */
export function generationMs(row: Omit<TimedRow, "model_id">): number | null {
  const ms =
    row.media_kind === "video"
      ? row.completed_at === null
        ? null
        : new Date(row.completed_at).getTime() -
          new Date(row.created_at).getTime() +
          (numberAt(row.params, "tempo", "preparo_ms") ?? 0)
      : numberAt(row.params, "tempo", "total_ms");

  return ms !== null && Number.isFinite(ms) && ms > 0 && ms <= MAX_MS ? ms : null;
}

/** The rows that can be compared, in the order they came: newest first. */
export function timedGenerations(rows: readonly TimedRow[]): TimedGeneration[] {
  return rows.flatMap((row) => {
    const ms = generationMs(row);

    if (ms === null || row.model_id === null) return [];

    if (row.media_kind === "video") {
      const seconds = numberAt(row.params, "duration_seconds");
      const resolution = stringAt(row.params, "resolution");

      return seconds === null || resolution === null
        ? []
        : [{ key: videoTimeKey(row.model_id, seconds, resolution), ms }];
    }

    const size = stringAt(row.params, "image_size");

    return size === null ? [] : [{ key: imageTimeKey(row.model_id, size), ms }];
  });
}

export function estimateFor(
  timed: readonly TimedGeneration[],
  key: string,
): TimeEstimate | null {
  const sample = timed.filter((entry) => entry.key === key).slice(0, SAMPLE);

  if (sample.length === 0) return null;

  const sorted = sample.map((entry) => entry.ms).sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return {
    typicalMs:
      sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    lastMs: sample[0].ms,
    count: sample.length,
  };
}

/** «28 s» · «2 min» · «2 min 37 s». */
export function durationLabel(ms: number): string {
  const total = Math.max(1, Math.round(ms / 1000));

  if (total < 60) return `${total} s`;

  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds} s`;
}
