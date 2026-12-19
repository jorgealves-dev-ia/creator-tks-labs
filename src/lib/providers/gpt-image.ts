/**
 * The GPT Image 2 request rules, shared by every road that reaches the model
 * (docs/plano-catalogo-aberto.md §11, 19/12/2026).
 *
 * One model, two roads (proposal 8.7): through fal today, straight to OpenAI
 * later. What the model accepts — the sizes and the quality knob — is the
 * model's, not the road's, so it lives here once and each adapter only wraps it
 * in its own envelope. Pure: no network, no clock, no key.
 */

export type GptImageQuality = "high" | "medium";

/** The catalogue's size vocabulary, as the block sells it. */
export type GptImageSize = "1K" | "2K" | "4K";

/**
 * Each size band: the long edge we aim for, and the most pixels the band may
 * draw. The ceiling is the largest row of fal's price table that the band was
 * priced from (1024×1024, 2560×1440, 3840×2160) — so no picture comes out
 * heavier than the price that covers it.
 */
const BANDS: Record<GptImageSize, { longEdge: number; maxPixels: number }> = {
  "1K": { longEdge: 1024, maxPixels: 1024 * 1024 },
  "2K": { longEdge: 2048, maxPixels: 2560 * 1440 },
  "4K": { longEdge: 3840, maxPixels: 3840 * 2160 },
};

/** The model's own limits, read on fal's schema on 19/12/2026. */
const STEP = 16;
const MAX_EDGE = 3840;
const MIN_PIXELS = 655_360;
const MAX_RATIO = 3;

export function isGptImageSize(size: string): size is GptImageSize {
  return size in BANDS;
}

function parseRatio(aspectRatio: string): number | null {
  const match = /^(\d+):(\d+)$/.exec(aspectRatio);

  if (!match) return null;

  const width = Number(match[1]);
  const height = Number(match[2]);

  if (!(width > 0 && height > 0)) return null;

  return width / height;
}

const down = (value: number) => Math.max(STEP, Math.floor(value / STEP) * STEP);
const up = (value: number) => Math.ceil(value / STEP) * STEP;

/**
 * Width and height in pixels for a ratio and a size band, or null when the
 * model cannot draw that ratio (wider than 3:1). Every side a multiple of 16,
 * the long edge at most 3840, and the total between the model's floor and the
 * band's ceiling.
 */
export function gptImageDimensions(
  aspectRatio: string,
  size: GptImageSize,
): { width: number; height: number } | null {
  const ratio = parseRatio(aspectRatio);

  if (ratio === null || Math.max(ratio, 1 / ratio) > MAX_RATIO) return null;

  const band = BANDS[size];
  const longEdge = Math.min(band.longEdge, MAX_EDGE);

  let width = ratio >= 1 ? longEdge : longEdge * ratio;
  let height = ratio >= 1 ? longEdge / ratio : longEdge;

  // Over the band's ceiling: shrink both sides by the same factor.
  if (width * height > band.maxPixels) {
    const shrink = Math.sqrt(band.maxPixels / (width * height));
    width *= shrink;
    height *= shrink;
  }

  width = down(width);
  height = down(height);

  // Under the model's floor (a tall 1K): grow both sides by the same factor.
  if (width * height < MIN_PIXELS) {
    const grow = Math.sqrt(MIN_PIXELS / (width * height));
    width = up(width * grow);
    height = up(height * grow);
  }

  return { width, height };
}
