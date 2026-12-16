import type { GenerationThumb, VideoJobRow } from "@/lib/generation/history";
import type { TimedGeneration } from "@/lib/generation/timing";
import type { SignedAssetUrls } from "@/lib/assets/actions";

/**
 * What the canvas is about to ask, answered along with the page.
 *
 * ---------------------------------------------------------------------------
 * The wait this removes (15/12/2026)
 * ---------------------------------------------------------------------------
 *
 * Every card asked for its picture AFTER the page had loaded, through a Server
 * Action — and the browser sends Server Actions **one at a time**. Measured in
 * production on a canvas of 29 nodes: the first question left at 20:01:03 and
 * the batch that carried most of the pictures left at 20:01:26, last in a queue
 * of some twenty questions from the other blocks.
 *
 * `sign-batch.ts` had already turned 53 signing calls into one. What was left
 * was that one call's place in the line. So the server, which is already
 * reading the graph to draw the page, asks these questions itself, all at once,
 * and hands the answers over as promises: the canvas is drawn without waiting
 * for them, and they never enter the queue.
 *
 * ---------------------------------------------------------------------------
 * A first answer, never a cache
 * ---------------------------------------------------------------------------
 *
 * The rule of `sign-batch.ts` stands: the cache of links lives on the server,
 * because only the server knows when a file is gone. This is the first answer
 * to a question, valid for the moment the canvas opens (`OPENING_MS`) and for
 * nothing after it. Expired, refused, late or missing, the card asks the server
 * the way it always did — **the worst case is yesterday's behaviour.**
 */
export type CanvasOpening = {
  urls: Promise<SignedAssetUrls | null>;
  /** By node id — the result column of each Gerar Imagem. */
  generations: Record<string, Promise<GenerationThumb[] | null>>;
  /** By node id — the jobs of each Gerar Vídeo. */
  videos: Record<string, Promise<VideoJobRow[] | null>>;
  /** How long this account's latest generations took. */
  times: Promise<TimedGeneration[] | null>;
};

/** How long after arriving an opening still answers. */
export const OPENING_MS = 30_000;

/** How long a card waits for an answer already on its way before asking itself. */
export const OPENING_WAIT_MS = 4_000;

let current: CanvasOpening | null = null;

/**
 * When each opening was first seen, by the object itself.
 *
 * The browser's Back button can hand the SAME props to a canvas mounted again
 * an hour later. Timing from the mount would call that answer fresh; timing
 * from the first sight of the object does not.
 */
const firstSeen = new WeakMap<CanvasOpening, number>();

/** Called once per page, before any card asks — see `Studio`. */
export function receiveOpening(opening: CanvasOpening): void {
  if (!firstSeen.has(opening)) firstSeen.set(opening, Date.now());

  current = opening;
}

function live(): CanvasOpening | null {
  if (!current) return null;

  const seen = firstSeen.get(current);

  return seen !== undefined && Date.now() - seen < OPENING_MS ? current : null;
}

/**
 * The answer, or null when it failed or is taking too long.
 *
 * Never rejects. And it wraps rather than chains: the promise React hands to
 * the browser has a `then` that returns nothing.
 */
function settle<T>(promise: PromiseLike<T | null>): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), OPENING_WAIT_MS);
    const finish = (value: T | null) => {
      clearTimeout(timer);
      resolve(value);
    };

    promise.then(finish, () => finish(null));
  });
}

/** The links that came with the page. Null when there are none to count on. */
export function openingUrls(): Promise<SignedAssetUrls | null> {
  const opening = live();

  return opening ? settle(opening.urls) : Promise.resolve(null);
}

/**
 * A node's first list, or null — and null means "ask the server".
 *
 * Only for the read at mount. A node told by the database that something
 * changed must re-read, so the caller never passes through here again.
 */
export function openingGenerations(nodeId: string): Promise<GenerationThumb[] | null> {
  const promise = live()?.generations[nodeId];

  return promise ? settle(promise) : Promise.resolve(null);
}

export function openingVideos(nodeId: string): Promise<VideoJobRow[] | null> {
  const promise = live()?.videos[nodeId];

  return promise ? settle(promise) : Promise.resolve(null);
}

export function openingTimes(): Promise<TimedGeneration[] | null> {
  const opening = live();

  return opening ? settle(opening.times) : Promise.resolve(null);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Every stored file a graph points at.
 *
 * By the NAME of the field and not by node type: `assetId` in a result or an
 * input, `assetIds` in a product, `references[].assetId` and `lastAssetIds` in
 * a block. A new card that follows the naming is covered the day it is born,
 * and one that does not simply asks for its picture as before.
 */
export function assetIdsInGraph(nodes: readonly { data?: unknown }[]): string[] {
  const found = new Set<string>();

  function walk(value: unknown, isAsset: boolean): void {
    if (typeof value === "string") {
      if (isAsset && UUID.test(value)) found.add(value);
    } else if (Array.isArray(value)) {
      for (const item of value) walk(item, isAsset);
    } else if (value !== null && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) walk(child, /assetids?$/i.test(key));
    }
  }

  for (const node of nodes) walk(node.data, false);

  return [...found];
}
