/**
 * «Criar um clipe» — the two rules that are not the screen's to improvise: the
 * number of a click, and which model the block is born with.
 *
 * ---------------------------------------------------------------------------
 * The number of a click (contract of 28/12)
 * ---------------------------------------------------------------------------
 *
 * One click, one video. The number is written down BEFORE the request leaves; the
 * server spends it once and, asked again with it, hands back what it already made
 * or says `maybe_sent`. So the screen keeps a number for as long as it cannot
 * tell what happened to it — an `error` (which is also a lost answer) or a
 * `maybe_sent` — and the next tap reuses it. It never sends by itself.
 */

import { type ClipReference } from "@/lib/generation/video-contract";

/** The type of the block in the graph. Its own, never `video-generator`. */
export const CLIP_TARGET = "clip-generator";

/** A second `maybe_sent`, from a tap this long after the first, ends the number: whoever spent it is long gone. */
// It holds because the video route's `maxDuration` is 60 s: if one goes up, so does the other.
const RELEASE_AFTER_MS = 120_000;

/** Where a number lives: the flow and the block, and nothing else is written (the armour's condition 4). */
export const clickSlot = (flowId: string | null, nodeId: string) => `${flowId}.${nodeId}`;
const key = (slot: string) => `tks.clip.${slot}`;

/**
 * When each number heard the `maybe_sent` that no later tap has taken yet. The
 * tap that takes it carries it away: an error, a lost answer or a tap on top of
 * another leaves no wait behind, and the two minutes start again. In memory, as
 * after a reload, and on a clock that the computer's cannot move.
 */
const firstMaybe = new Map<string, number>();

/** How many requests took each number. One this page never saw was taken at least once before it. */
const uses = new Map<string, number>();

/** Who shows whether a number is pending hears when one ends. */
const watchers = new Set<() => void>();

export function watchClicks(watcher: () => void): () => void {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
}

export type ClipClick = { clickId: string; at: number; use: number; since: number | undefined };

export function hasPendingClick(slot: string): boolean {
  try {
    return window.sessionStorage.getItem(key(slot)) !== null;
  } catch {
    return false;
  }
}

/** The number this tap sends with — or `null` when it cannot be written down, and then nothing is sent. */
export function takeClick(slot: string): ClipClick | null {
  try {
    const kept = window.sessionStorage.getItem(key(slot));
    const clickId = kept || crypto.randomUUID();
    if (!kept) window.sessionStorage.setItem(key(slot), clickId);

    const use = kept ? (uses.get(clickId) ?? 1) + 1 : 1;
    uses.set(clickId, use);
    const since = firstMaybe.get(clickId);
    firstMaybe.delete(clickId);
    return { clickId, at: performance.now(), use, since };
  } catch {
    return null;
  }
}

/** What the answer does to the number. `reason` is `null` for a generation in hand. */
export function settleClick(slot: string, click: ClipClick, reason: string | null, now = performance.now()): void {
  if (reason === "error") return;

  if (reason === "maybe_sent") {
    // Only the newest tap, made two minutes after the wait it took, ends the number.
    // Up to the tap, not the answer: only a tap made later is sure to find the generation written.
    if (click.since === undefined || click.at - click.since < RELEASE_AFTER_MS || uses.get(click.clickId) !== click.use) {
      // Still the newest tap: its wait goes on, so tapping every minute cannot put the end off for ever.
      firstMaybe.set(click.clickId, uses.get(click.clickId) === click.use ? (click.since ?? now) : now);
      return;
    }
  } else if (reason !== null && (uses.get(click.clickId) ?? 1) > 1) {
    // A refusal says nothing about another request that carried the number and may be out there.
    return;
  }

  firstMaybe.delete(click.clickId);
  uses.delete(click.clickId);

  try {
    // A late answer never takes away the number of a newer click.
    if (window.sessionStorage.getItem(key(slot)) === click.clickId) window.sessionStorage.removeItem(key(slot));
  } catch {
    // Kept: the next tap asks about the same number, which is the safe side.
  }

  watchers.forEach((tell) => tell());
}

/**
 * What a block nobody has touched is born with (owner, 28/12): Veo 3.1 Lite,
 * six seconds, sound on — at 720p, the engine's own default. Duration and sound
 * hold until the person picks, so what the button showed follows a model change.
 */
export const BORN_CLIP = { slug: "fal-ai/veo3.1/lite/image-to-video", seconds: 6, withAudio: true };

/** That route; if the catalogue has it off, the first that can start from words alone. */
export function bornClipModel<T extends { slug: string; textAspectRatios: readonly string[] | null }>(
  models: readonly T[],
): T | null {
  const fromWords = models.filter((model) => model.textAspectRatios !== null);

  return fromWords.find((model) => model.slug === BORN_CLIP.slug) ?? fromWords[0] ?? models[0] ?? null;
}

/** «Storyboard» opens on this route; if the catalogue has it off, on the first that serves. */
export const BOARD_SLUG = "kling/v4/flash/image-to-video";

/** What a wired picture is, kept by the card that sends it. None written down = «Primeira cena». */
export type ClipRole = { source: string; role: ClipReference["role"] };

/** The card whose wire brings the picture of `clipPicture`. */
export function clipSource(
  nodes: readonly { id: string; type?: string; data: Record<string, unknown> }[],
  edges: readonly { source: string; target: string }[],
  blockId: string,
): string | undefined {
  return [...edges].reverse().find((edge) => edge.target === blockId && feedsClip(nodes.find((node) => node.id === edge.source)))?.source;
}

/**
 * Two things the catalogue has no column for (partes/motor.md, read in each
 * model's page on 28/12). Here and nowhere else, so a new route is one line.
 */
/** Native audio with no switch in the API: there is one price and nothing to turn off. */
export const ownsItsSound = (slug: string) => slug.startsWith("kling/v4");
/** Turns Portuguese speech into English by itself. */
export const translatesSpeech = (slug: string) => slug.startsWith("fal-ai/kling-video/v3/");

export type SpeechWarning = "owns" | "off" | "none" | "translated" | "long";

/**
 * The one thing worth saying about words between quotation marks before the
 * click — or nothing. Two words a second is what fits.
 */
export function speechWarning(input: {
  quoted: readonly string[];
  slug: string;
  seconds: number;
  withAudio: boolean;
  canHaveAudio: boolean;
}): SpeechWarning | null {
  if (input.quoted.length === 0) return null;
  if (ownsItsSound(input.slug)) return "owns";
  if (!input.canHaveAudio) return "none";
  if (!input.withAudio) return "off";
  if (translatesSpeech(input.slug)) return "translated";

  const words = input.quoted.join(" ").split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));

  return words.length > input.seconds * 2 ? "long" : null;
}

/** The two cards whose wire brings a picture (partes/imagem.md): an Input de Imagem, or an image result. */
export const CLIP_PICTURE_CARDS = ["input-image", "result"];

export function feedsClip(node: { type?: string; data: Record<string, unknown> } | undefined): boolean {
  return node !== undefined && CLIP_PICTURE_CARDS.includes(node.type ?? "") && node.data.kind !== "video";
}
