/**
 * Which photo of a product shows its front, its back and its side — E5b,
 * docs/plano-estilos-video.md.
 *
 * Always optional. A card with no side marked is the card of before, photo by
 * photo and word by word: the side is only ever an extra fact about a photo that
 * was already there.
 *
 * Kept by SIDE and not by photo, so the shape itself guarantees one photo per
 * side: there is no state in which two pictures are both «the back».
 */

export const PRODUCT_SIDES = ["frente", "costas", "lado"] as const;

export type ProductSide = (typeof PRODUCT_SIDES)[number];

/** What the card stores: the asset marked for each side. */
export type ProductSides = Partial<Record<ProductSide, string>>;

export type ProductPhotos = { assetIds: string[]; sides: ProductSides };

/** A saved card is never trusted: a side pointing at a photo that left is no side. */
export function readProductPhotos(data: { assetIds?: unknown; sides?: unknown }): ProductPhotos {
  const assetIds = Array.isArray(data.assetIds)
    ? data.assetIds.filter((id): id is string => typeof id === "string")
    : [];
  const stored =
    typeof data.sides === "object" && data.sides !== null
      ? (data.sides as Record<string, unknown>)
      : {};
  const sides: ProductSides = {};
  const taken = new Set<string>();

  for (const side of PRODUCT_SIDES) {
    const assetId = stored[side];

    if (typeof assetId !== "string" || !assetIds.includes(assetId) || taken.has(assetId)) continue;

    taken.add(assetId);
    sides[side] = assetId;
  }

  return { assetIds, sides };
}

/** A product card's own ceiling: each photo takes one of the model's reference places. */
export const MAX_PHOTOS = 5;

/** How many more photos a card takes: its own ceiling, and the tightest block it feeds. */
export function cardRoom(count: number, freeInBlocks: number | null): number {
  return Math.max(0, Math.min(MAX_PHOTOS - count, freeInBlocks ?? MAX_PHOTOS));
}

export function sideOfPhoto(sides: ProductSides, assetId: string): ProductSide | null {
  return PRODUCT_SIDES.find((side) => sides[side] === assetId) ?? null;
}

/** The photos nobody gave a side to, in the order they arrived. */
export function unmarkedPhotos({ assetIds, sides }: ProductPhotos): string[] {
  return assetIds.filter((assetId) => sideOfPhoto(sides, assetId) === null);
}

/**
 * The front first, the back and the side last, everything else in between and in
 * its own order. «Ler a foto» reads the first photo, so the first photo is never
 * the back of the product while there is anything else to read.
 */
function ordered({ assetIds, sides }: ProductPhotos): ProductPhotos {
  const front = sides.frente ? [sides.frente] : [];
  const tail = [sides.costas, sides.lado].filter((id): id is string => id !== undefined);

  return { assetIds: [...front, ...unmarkedPhotos({ assetIds, sides }), ...tail], sides };
}

/**
 * Puts a photo in a side. One that is already in the card is only marked; a new
 * one enters, and the photo it replaces in that side leaves the card.
 */
export function placePhoto(photos: ProductPhotos, side: ProductSide, assetId: string): ProductPhotos {
  const previous = photos.sides[side];
  const isNew = !photos.assetIds.includes(assetId);
  const sides: ProductSides = {};

  for (const other of PRODUCT_SIDES) {
    const kept = photos.sides[other];

    if (other !== side && kept !== undefined && kept !== assetId) sides[other] = kept;
  }

  sides[side] = assetId;

  const kept = photos.assetIds.filter((id) => !(isNew && id === previous));

  return ordered({ assetIds: isNew ? [...kept, assetId] : kept, sides });
}

export function removePhoto(photos: ProductPhotos, assetId: string): ProductPhotos {
  const sides: ProductSides = {};

  for (const side of PRODUCT_SIDES) {
    const kept = photos.sides[side];

    if (kept !== undefined && kept !== assetId) sides[side] = kept;
  }

  return ordered({ assetIds: photos.assetIds.filter((id) => id !== assetId), sides });
}

/** New photos without a side, up to the card's ceiling. */
export function addPhotos(photos: ProductPhotos, added: readonly string[], max: number): ProductPhotos {
  const fresh = added.filter((id) => !photos.assetIds.includes(id));

  return ordered({
    assetIds: [...photos.assetIds, ...fresh.slice(0, Math.max(0, max - photos.assetIds.length))],
    sides: photos.sides,
  });
}
