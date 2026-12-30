import { create } from "zustand";

import {
  failureMessage,
  isRetryable,
  uploadPreparedImage,
  type PreparedImage,
  type UploadOutcome,
} from "@/lib/assets/upload-client";
import { useShop } from "@/lib/affiliate/window-store";
import { uploadLabel, type UploadOrigin } from "@/lib/assets/upload-label";
import { useLocalPreviews } from "@/lib/canvas/local-previews";
import { addPhotos, cardRoom, MAX_PHOTOS, placePhoto, readProductPhotos, type ProductPhotos, type ProductSide } from "@/lib/canvas/product-sides";
import { imageInputSlots, useCanvasStore } from "@/lib/canvas/store";
import { t } from "@/lib/i18n/pt-BR";
import { isWaiting, useProductReadings } from "@/lib/product-reading/read-card";

/**
 * What a paste or a drop of images DOES, once the files were checked — the part
 * of the gesture that is not about events.
 *
 * Pulled out of the hook on 01/10/2026 so it can be proved without a browser:
 * it takes prepared images and a point, and reports what is on screen through a
 * callback. `use-image-gestures.ts` keeps the listening — clipboard, pointer,
 * drag — and calls this.
 *
 * ---------------------------------------------------------------------------
 * The picture first, the upload after
 * ---------------------------------------------------------------------------
 *
 * Until now the canvas answered a paste with a line of text — «Enviando 1
 * imagem…» — and the card appeared when everything had finished: the upload,
 * the thumbnail, the registration, the signed link, the download of the
 * thumbnail. The file was already in the browser's hands the whole time.
 *
 * So a PREVIEW goes up at once, drawn from the file itself, standing where the
 * card will be born. It is not a card: it is not in the canvas store, the
 * autosave never sees it, it cannot be wired, moved or saved. A card exists when
 * its asset exists — and a gesture that fails leaves the graph exactly as it was.
 *
 * When the upload ends, the card takes over on the same spot and is lent the
 * same object URL (`local-previews.ts`), so the frame does not blink while the
 * real link is made. When it fails, the preview leaves — and the files it stood
 * for have already left Storage (`discard-upload.ts`).
 */

const copy = t.generation.upload;

export type GestureStatus = {
  tone: "busy" | "done" | "refused";
  text: string;
  /**
   * Sends again what failed for a reason trying again can fix. When it is
   * there, the message waits for an answer instead of clearing itself.
   */
  retry?: () => void;
};

/** A picture shown from the person's own machine while its file travels. */
export type UploadPreview = {
  key: string;
  /** An object URL of the file. Lives in this tab's memory; never saved. */
  url: string;
  /** Where the card will be born, in canvas coordinates. */
  position: { x: number; y: number };
};

export type UploadFailure = Extract<UploadOutcome, { ok: false }>["reason"];

/** Where a picture goes when it is not a new card: a product card, and maybe one of its three places. */
export type PhotoTarget = {
  nodeId: string;
  side: ProductSide | null;
  /** Who was in that place at the gesture: a place that changed since is not written over. */
  held?: string;
  /** Chosen for being the marked card, not for being under the pointer — so the canvas says which. */
  marked: boolean;
};

/** The side the photo may still take — none, once someone else is there. */
function freeSide({ side, held }: PhotoTarget, photos: ProductPhotos): ProductSide | null {
  return side && photos.sides[side] === held ? side : null;
}

/** Who is in the place a gesture is aimed at, right now. */
export function occupant({ nodeId, side }: PhotoTarget): string | undefined {
  const node = useCanvasStore.getState().nodes.find((entry) => entry.id === nodeId);

  return side && node ? readProductPhotos(node.data).sides[side] : undefined;
}

/** The card a picture is on its way to, and the one just pasted with no place yet. Screen state, never saved. */
export const usePhotoArrivals = create<{
  /**
   * The canvas' road for files pasted in a card's window, set while the canvas is on screen. It ends the
   * window, confirming what was picked or just closing; or answers false, and changes nothing.
   */
  intake: ((files: File[], target: PhotoTarget, window: { confirm: () => void; close: () => void }) => boolean) | null;
  travelling: string | null;
  pasted: { nodeId: string; assetId: string } | null;
}>(() => ({ intake: null, travelling: null, pasted: null }));

/** How many pictures the card takes now, or why it takes none. */
export function cardTakes(target: PhotoTarget): { take: number } | { refuse: string } {
  const { nodeId } = target;
  const state = useCanvasStore.getState();
  const node = state.nodes.find((entry) => entry.id === nodeId);

  // Gone: nothing to cut for. What is sent stays in the gallery, and the canvas says so.
  if (!node) return { take: MAX_PHOTOS };
  if (isWaiting(useProductReadings.getState().byCard[nodeId])) return { refuse: t.inputs.product.photosLocked };
  // The product on its way takes the whole card: a picture let in now would be thrown away with it.
  const travel = useShop.getState().travels[nodeId];
  if (travel && !travel.failure) return { refuse: t.inputs.product.shop.bringing };

  const photos = readProductPhotos(node.data);
  const side = freeSide(target, photos);
  // A photo that only takes another's place needs no room.
  const take = cardRoom(photos.assetIds.length, state.freeForInput(nodeId)) + (side && photos.sides[side] ? 1 : 0);

  if (take > 0) return { take };

  return { refuse: photos.assetIds.length >= MAX_PHOTOS ? t.inputs.product.full : t.inputs.product.blockFull };
}

/** Puts the sent photos in the card, asking again: it may have changed while the files travelled. */
function deliverToCard(target: PhotoTarget, assetIds: readonly string[]): string[] {
  const takes = cardTakes(target);
  const state = useCanvasStore.getState();
  const node = state.nodes.find((entry) => entry.id === target.nodeId);
  const fits = "take" in takes ? assetIds.slice(0, takes.take) : [];

  if (!node || fits.length === 0) return [];

  const [first, ...rest] = fits;
  const photos = readProductPhotos(node.data);
  const side = freeSide(target, photos);
  const sided = side ? placePhoto(photos, side, first) : photos;

  state.updateNodeData(target.nodeId, addPhotos(sided, side ? rest : fits, MAX_PHOTOS));
  if (!side) usePhotoArrivals.setState({ pasted: { nodeId: target.nodeId, assetId: first } });

  return fits;
}

export type ImageGesture = {
  images: readonly PreparedImage[];
  origin: UploadOrigin;
  /** The moment of the gesture — it names a pasted image, and every image of one gesture shares it. */
  moment: Date;
  /** The flow on screen at the gesture: the photos never become cards of another one. */
  workflowId: string | null;
  /** The point of the gesture, already in canvas coordinates. */
  position: { x: number; y: number };
  /** A product card instead of new cards on the canvas. */
  target?: PhotoTarget | null;
  /** How many files were cut before the upload because the card had no room for them. */
  leftOut?: number;
};

export type GestureOutcome = {
  /** The cards that were born — or the photos that entered the product card — in the order of the files. */
  placed: string[];
  /** What did not get in, and why — in the order of the files. */
  failed: { image: PreparedImage; reason: UploadFailure }[];
};

/**
 * The same gesture again, with only what a second try can fix — or null when
 * there is nothing of the kind.
 *
 * It starts beside the cards the first try already made, so a retry never lands
 * on top of them. The moment is the ORIGINAL one: a pasted image is named for
 * when it was pasted, not for when the network came back.
 */
export function retryOf(gesture: ImageGesture, outcome: GestureOutcome): ImageGesture | null {
  const images = outcome.failed.filter((entry) => isRetryable(entry.reason)).map((entry) => entry.image);

  if (images.length === 0) return null;

  const beside = imageInputSlots([], gesture.position, outcome.placed.length + 1)[outcome.placed.length];

  // The place is the first file's: once it is in, the retry of the others takes no one's place.
  const target =
    gesture.target && !images.includes(gesture.images[0]) ? { ...gesture.target, side: null } : gesture.target;

  return { ...gesture, images, position: beside, target };
}

/**
 * Shows the previews, sends the files one after the other, and turns each one
 * that arrives into a card.
 *
 * One after the other: five files of up to 10 MB in parallel would race for the
 * same connection, and the order of the cards should be the order of the files.
 *
 * Never throws — `uploadPreparedImage` does not, and nothing else here talks to
 * the network.
 */
export async function sendImagesToCanvas(
  gesture: ImageGesture,
  showPreviews: (previews: UploadPreview[]) => void,
): Promise<GestureOutcome> {
  const canvas = useCanvasStore.getState();
  const slots = imageInputSlots(canvas.nodes, gesture.position, gesture.images.length);

  let previews: UploadPreview[] = gesture.images.map((image, index) => ({
    key: crypto.randomUUID(),
    url: URL.createObjectURL(image.file),
    position: slots[index],
  }));

  const mine = [...previews];

  // A photo going into a card draws nothing on the canvas: a frame there would cover the card.
  const show = gesture.target ? () => {} : showPreviews;

  if (gesture.target) usePhotoArrivals.setState({ travelling: gesture.target.nodeId });
  show(previews);

  const sent: { assetId: string; url: string }[] = [];
  const failed: GestureOutcome["failed"] = [];

  for (const [index, image] of gesture.images.entries()) {
    const preview = mine[index];
    const result = await uploadPreparedImage(image, uploadLabel(image.file, gesture.origin, gesture.moment));

    if (result.ok) {
      sent.push({ assetId: result.item.assetId, url: preview.url });
      continue;
    }

    // The upload failed, and what it had put in Storage is already gone. The
    // picture goes with it: a preview left standing would promise a card.
    failed.push({ image, reason: result.reason });
    URL.revokeObjectURL(preview.url);
    previews = previews.filter((entry) => entry.key !== preview.key);
    show(previews);
  }

  if (gesture.target) usePhotoArrivals.setState({ travelling: null });

  // Another canvas is on screen now: the flow (or the client) was switched while
  // the files travelled. The store holds THAT flow's graph, and a card added here
  // would land in it. The images are in the gallery — that part succeeded — and
  // the canvas they were pasted on is no longer the one on screen. By the flow,
  // not the client (C2): two flows of one client share the `projectId`.
  if (useCanvasStore.getState().workflowId !== gesture.workflowId) {
    for (const entry of sent) URL.revokeObjectURL(entry.url);
    show([]);

    return { placed: [], failed };
  }

  // The cards first, the previews after: for an instant both are on the same
  // spot showing the same picture, which looks like nothing happening. The other
  // order would be a frame with no picture at all.
  for (const entry of sent) useLocalPreviews.getState().offer(entry.assetId, entry.url);

  const assetIds = sent.map((entry) => entry.assetId);
  // The place is the first file's: without it, the others take no one's.
  const lost = failed.some((entry) => entry.image === gesture.images[0]);
  const placed = gesture.target
    ? deliverToCard(lost ? { ...gesture.target, side: null } : gesture.target, assetIds)
    : useCanvasStore.getState().addImageInputs({ assetIds, position: gesture.position });

  show([]);

  return { placed, failed };
}

/**
 * What the canvas says when a gesture ends.
 *
 * Never truncated in silence: when only some of the images got in, the sentence
 * says how many did and that the rest did not.
 */
export function gestureVerdict(total: number, outcome: GestureOutcome): GestureStatus {
  const placed = outcome.placed.length;

  if (placed === total) return { tone: "done", text: copy.done(placed) };

  if (placed > 0) return { tone: "refused", text: copy.partial(placed, total) };

  const last = outcome.failed.at(-1);

  return { tone: "refused", text: last ? failureMessage(last.reason) : copy.failed };
}

/** The same, for photos that went to a product card: silent when the card under the pointer got them all. */
function cardVerdict(gesture: ImageGesture, target: PhotoTarget, outcome: GestureOutcome): GestureStatus | null {
  const sent = gesture.images.length - outcome.failed.length;
  const placed = outcome.placed.length;

  if (sent === 0) return gestureVerdict(gesture.images.length, outcome);
  if (placed === 0) return { tone: "refused", text: copy.keptInGallery };

  const node = useCanvasStore.getState().nodes.find((entry) => entry.id === target.nodeId);
  const name = String(node?.data.nome ?? "").trim() || t.inputs.product.title;
  const out = (gesture.leftOut ?? 0) + sent - placed;
  const text = [
    target.marked && copy.inCard(name),
    out > 0 && copy.leftOut(out),
    outcome.failed.length > 0 && copy.partialCard(placed, gesture.images.length),
  ]
    .filter(Boolean)
    .join(" ");

  return text ? { tone: out > 0 || outcome.failed.length > 0 ? "refused" : "done", text } : null;
}

/** Where a gesture speaks: the canvas' message, its previews, and the flag that keeps gestures one at a time. */
export type GestureScreen = {
  /** Raised while a gesture is sending. A ref, because it must be read at the instant of the next gesture. */
  busy: { current: boolean };
  showStatus: (status: GestureStatus | null) => void;
  showPreviews: (previews: UploadPreview[]) => void;
};

/**
 * One gesture at a time.
 *
 * A second one while the first is still sending is refused in words. The flag
 * goes up before the first `await` of `work`, so two gestures in the same
 * instant cannot both get through; and it comes down in a `finally` — a flag
 * left up after an error answered every paste with «Ainda enviando…» until the
 * page was reloaded.
 */
export async function oneAtATime(screen: GestureScreen, work: () => Promise<void>): Promise<void> {
  if (screen.busy.current) {
    screen.showStatus({ tone: "refused", text: copy.stillSending });
    return;
  }

  screen.busy.current = true;

  try {
    await work();
  } finally {
    screen.busy.current = false;
  }
}

/**
 * Sends a gesture and says how it ended — with a «Tentar de novo» when what
 * failed is something a second try can fix.
 *
 * The retry is the same gesture with only the images that failed, and it goes
 * through `oneAtATime` like any other: it is a click, never an effect.
 */
export async function runGesture(gesture: ImageGesture, screen: GestureScreen): Promise<void> {
  // A retry is a new send: the card may have filled up since the first one.
  if (gesture.target) {
    const takes = cardTakes(gesture.target);

    if ("refuse" in takes) return screen.showStatus({ tone: "refused", text: takes.refuse });

    const images = gesture.images.slice(0, takes.take);
    gesture = { ...gesture, images, leftOut: (gesture.leftOut ?? 0) + gesture.images.length - images.length };
  }

  screen.showStatus({ tone: "busy", text: copy.sending(gesture.images.length) });

  const outcome = await sendImagesToCanvas(gesture, screen.showPreviews);
  const verdict = gesture.target
    ? cardVerdict(gesture, gesture.target, outcome)
    : gestureVerdict(gesture.images.length, outcome);
  const again = retryOf(gesture, outcome);

  screen.showStatus(
    again && verdict ? { ...verdict, retry: () => void oneAtATime(screen, () => runGesture(again, screen)) } : verdict,
  );
}
