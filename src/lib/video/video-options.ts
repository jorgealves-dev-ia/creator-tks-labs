/**
 * What a video model sells, read as choices — pure, shared by the screen and the server.
 *
 * The catalogue (`ai_model_video_prices`) is a flat list: one row per
 * duration × resolution × native sound, each with its price. A person does not
 * choose a row; they choose a resolution, then a duration, then whether the
 * model's own sound is on. This file is the one place that turns the list into
 * those three choices and back — so the price under the button and the price
 * the server validates are the same lookup, not two that happen to agree.
 *
 * Nothing here knows a model by name. A model with one row (the Kling 2.1 of
 * 2026) reads as "one resolution, one duration, no sound" by the same code that
 * reads Seedance 2.5 as four resolutions and twenty-seven durations.
 */

export type VideoOption = {
  seconds: number;
  /** As the catalogue writes it: `480p`, `720p`, `1080p`, `4k`. */
  resolution: string;
  /** The model's own generated sound. Not the character's voice — see docs/plano-voz.md. */
  withAudio: boolean;
  sparks: number;
};

export type VideoChoice = {
  seconds: number;
  resolution: string;
  withAudio: boolean;
};

/**
 * The floor the engine defaults to (owner, 2026-12-14: «a gente ajusta então
 * para ter 720»). Lip sync needs a clip at least 720 px on its short side, so
 * the default never picks a resolution below it when the model sells one at or
 * above. A lower one stays available — as a choice, never as the default.
 */
export const DEFAULT_MIN_HEIGHT = 720;

/** `720p` → 720, `4k` → 2160. Unknown labels sort last and never win a default. */
export function resolutionHeight(resolution: string): number {
  const label = resolution.trim().toLowerCase();

  if (label === "4k") return 2160;
  if (label === "2k") return 1440;

  const match = /^(\d{3,4})p$/.exec(label);

  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
}

/** Display label: `4k` → `4K`, the rest as written. */
export function resolutionLabel(resolution: string): string {
  return resolution.toLowerCase() === "4k" ? "4K" : resolution;
}

/** The resolutions a model sells, smallest first. */
export function resolutionsOf(options: readonly VideoOption[]): string[] {
  return [...new Set(options.map((option) => option.resolution))].sort(
    (a, b) => resolutionHeight(a) - resolutionHeight(b),
  );
}

/**
 * The resolution a model starts on: the smallest one at or above the floor;
 * failing that, the largest it has.
 */
export function defaultResolution(options: readonly VideoOption[]): string | null {
  const resolutions = resolutionsOf(options);

  if (resolutions.length === 0) return null;

  return (
    resolutions.find((resolution) => resolutionHeight(resolution) >= DEFAULT_MIN_HEIGHT) ??
    resolutions[resolutions.length - 1]
  );
}

/** The durations sold at a resolution, shortest first. */
export function durationsOf(options: readonly VideoOption[], resolution: string): number[] {
  return [
    ...new Set(
      options.filter((option) => option.resolution === resolution).map((option) => option.seconds),
    ),
  ].sort((a, b) => a - b);
}

/** Whether the model can generate its own sound at this resolution. */
export function soundAvailable(options: readonly VideoOption[], resolution: string): boolean {
  return options.some((option) => option.resolution === resolution && option.withAudio);
}

/** What turning the sound on adds to this choice, from the catalogue; 0 when it adds nothing. */
export function soundExtraOf(options: readonly VideoOption[], choice: VideoChoice): number {
  const silent = findVideoOption(options, { ...choice, withAudio: false });
  const withSound = findVideoOption(options, { ...choice, withAudio: true });
  return silent && withSound ? withSound.sparks - silent.sparks : 0;
}

/** The exact row for a choice — `null` when the catalogue does not sell it. */
export function findVideoOption(
  options: readonly VideoOption[],
  choice: VideoChoice,
): VideoOption | null {
  return (
    options.find(
      (option) =>
        option.seconds === choice.seconds &&
        option.resolution === choice.resolution &&
        option.withAudio === choice.withAudio,
    ) ?? null
  );
}

/**
 * Turns whatever was remembered — from another model, from an older canvas,
 * from nothing — into a choice this model actually sells.
 *
 * Each field falls back on its own: an unknown resolution becomes the default
 * one, a duration the model does not have becomes the nearest it does (ties go
 * to the shorter, which is the cheaper), and sound is dropped when the model has
 * none. Switching models therefore never leaves the screen showing a price for
 * something that cannot be bought.
 */
export function resolveVideoChoice(
  options: readonly VideoOption[],
  wanted: Partial<VideoChoice> = {},
): VideoOption | null {
  if (options.length === 0) return null;

  const resolutions = resolutionsOf(options);
  const resolution =
    wanted.resolution !== undefined && resolutions.includes(wanted.resolution)
      ? wanted.resolution
      : defaultResolution(options);

  if (resolution === null) return null;

  const durations = durationsOf(options, resolution);
  const target = wanted.seconds ?? DEFAULT_SECONDS;
  const seconds = durations.reduce(
    (best, candidate) =>
      Math.abs(candidate - target) < Math.abs(best - target) ? candidate : best,
    durations[0],
  );

  const withAudio = wanted.withAudio === true && soundAvailable(options, resolution);

  return (
    findVideoOption(options, { seconds, resolution, withAudio }) ??
    findVideoOption(options, { seconds, resolution, withAudio: false })
  );
}

/** What a fresh block asks for before anyone chooses. The nearest sold duration wins. */
export const DEFAULT_SECONDS = 5;

/**
 * The one-per-duration view older callers read: silent, at the default
 * resolution. The Máquina prices a scene by duration alone, and this keeps that
 * lookup pointing at one row instead of at whichever happened to sort first.
 */
export function defaultDurations(options: readonly VideoOption[]): VideoOption[] {
  const resolution = defaultResolution(options);

  if (resolution === null) return [];

  return options
    .filter((option) => option.resolution === resolution && !option.withAudio)
    .sort((a, b) => a.seconds - b.seconds);
}

/**
 * A model's line and its version inside the line, for the two-step picker.
 *
 * `Kling 4.0 Flash` in the line `kling` reads as line «Kling», version
 * «4.0 Flash». A model without a line is its own line, with no version to pick.
 */
export function splitModelName(
  displayName: string,
  line: string | null,
): { lineLabel: string; versionLabel: string } {
  if (line === null || line === "") return { lineLabel: displayName, versionLabel: displayName };

  // `kling-motion` is the Kling line seen from the Movimento port: same name on screen.
  const name = line.replace(/-motion$/, "");
  const prefix = displayName.slice(0, name.length);
  const matches = prefix.toLowerCase() === name.toLowerCase();
  const lineLabel = matches ? prefix : name.charAt(0).toUpperCase() + name.slice(1);
  const rest = matches ? displayName.slice(name.length).trim() : "";

  return { lineLabel, versionLabel: rest === "" ? displayName : rest };
}

/** Models grouped by line, in catalogue order — the first model of a line places the line. */
export function groupByLine<T extends { line: string | null; id: string }>(
  models: readonly T[],
): { line: string; models: T[] }[] {
  const groups: { line: string; models: T[] }[] = [];

  for (const model of models) {
    const key = model.line ?? `·${model.id}`;
    const group = groups.find((entry) => entry.line === key);

    if (group) group.models.push(model);
    else groups.push({ line: key, models: [model] });
  }

  return groups;
}
