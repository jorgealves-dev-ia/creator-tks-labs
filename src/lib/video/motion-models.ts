/**
 * The models that copy the movement of a clip — what each one takes, in one place.
 *
 * Pure: read by the screen (which models the Movimento port offers, whether the
 * text will be read), by the server (what to refuse before the balance) and by
 * the fal adapter (how to write the request). Name, price and duration are NOT
 * here: those are catalogue rows.
 *
 * Read on 2026-12-22 from each route's own page (`fal.ai/models/<route>/llms.txt`).
 * See docs/plano-modelos-movimento.md.
 */
export type MotionModel = {
  slug: string;
  /** Which request the adapter writes. */
  shape: "kling" | "dreamactor" | "wan";
  /** DreamActor has no prompt field: text sent to it would be silently lost. */
  readsText: boolean;
  /** Shortest side of the starting image, in pixels. */
  minImageSide: number;
  /** Largest image the route takes. Absent = no limit we could reach. */
  maxImageBytes?: number;
};

const kling = (route: string): MotionModel => ({
  slug: `fal-ai/kling-video/${route}/motion-control`,
  shape: "kling",
  readsText: true,
  minImageSide: 340,
});

export const MOTION_MODELS: readonly MotionModel[] = [
  kling("v2.6/standard"),
  kling("v2.6/pro"),
  kling("v3/standard"),
  kling("v3/pro"),
  {
    slug: "fal-ai/bytedance/dreamactor/v2",
    shape: "dreamactor",
    readsText: false,
    minImageSide: 480,
    // 4.7 MB in the docs; the margin is ours.
    maxImageBytes: 4_500_000,
  },
  { slug: "fal-ai/wan-motion", shape: "wan", readsText: true, minImageSide: 340 },
];

/** The entry of a route, or `null` for a model that does not copy movement. */
export function motionModel(slug: string | null | undefined): MotionModel | null {
  return MOTION_MODELS.find((entry) => entry.slug === slug) ?? null;
}
