import type { ClipReference } from "@/lib/generation/video-contract";
import type { ProductSide } from "@/lib/canvas/product-sides";

/**
 * The pictures of «Criar um vídeo», as the request names them. Each card has a fixed number, the one
 * the person sees and writes («imagem 3»); each different photo has one place, @Image1 onwards. The
 * same photo on two cards travels once, and both numbers lead to it; marked twice, it is what the
 * lowest number says. A product card brings several photos and its number leads to the first; each
 * photo belongs to the product of the lowest number, whatever another card marks it as.
 *
 * Pure: no network, no clock.
 */
/** `owned`: a photo of a product card, which speaks of it. */
export type ClipPicture = { assetId: string; numbers: number[]; role: ClipReference["role"] | "owned" };

/** What a product says of itself: the photos that are its own, each where the request has it. */
export type ClipProduct = Omit<NonNullable<ClipReference["product"]>, "photos"> & {
  number: number;
  photos: { assetId: string; side?: ProductSide; place: string }[];
};

export const FIRST_FRAME_EN = "the first frame";

export function gatherPictures(cards: readonly ClipReference[], first: { assetId: string; number?: number; notes?: readonly string[] } | null) {
  const pictures: ClipPicture[] = [];
  const places = new Map<number, string>();
  const notes = [...new Set(first?.notes)].filter(Boolean).map((pt) => ({ place: FIRST_FRAME_EN, pt }));
  let repeated = false;

  const seat = (number: number, place: string) => {
    repeated ||= places.has(number);
    places.set(number, place);
  };

  if (first?.number !== undefined) seat(first.number, FIRST_FRAME_EN);

  const numbered = cards.map((card, index) => ({ ...card, number: card.number ?? index + 1 }));
  const byNumber = [...numbered].sort((one, other) => one.number - other.number);

  const photosOf = ({ assetId, product }: ClipReference) => [{ assetId, side: product?.side }, ...(product?.photos ?? [])];
  const owners = new Map<string, { number: number; side?: ProductSide }>();
  for (const card of byNumber) {
    if (!card.product) continue;
    for (const { assetId, side } of photosOf(card)) {
      if (!owners.has(assetId)) owners.set(assetId, { number: card.number, side });
    }
  }

  const placeOf = (assetId: string) =>
    assetId === first?.assetId ? FIRST_FRAME_EN : `@Image${pictures.findIndex((item) => item.assetId === assetId) + 1}`;

  for (const { number, note: pt = "", ...card } of numbered) {
    for (const assetId of new Set(photosOf(card).map((photo) => photo.assetId))) {
      if (assetId === first?.assetId) continue;

      let picture = pictures.find((item) => item.assetId === assetId);
      if (!picture) {
        const { role } = byNumber.find((item) => item.assetId === assetId && item.role) ?? {};
        pictures.push((picture = { assetId, numbers: [], role: owners.has(assetId) ? "owned" : role }));
      }

      picture.numbers.push(number);
    }

    const place = placeOf(card.assetId);
    seat(number, place);

    if (pt !== "" && !notes.some((note) => note.place === place && note.pt === pt)) notes.push({ place, pt });
  }

  // The product whose photos are all of a lower number has nothing of its own to say.
  const products = byNumber.flatMap(({ number, product }): ClipProduct[] => {
    const photos = [...owners].flatMap(([assetId, owner]) => (owner.number === number ? [{ assetId, side: owner.side, place: placeOf(assetId) }] : []));

    return product && photos.length > 0 ? [{ ...product, number, photos }] : [];
  });

  return { pictures, places, notes, products, repeated };
}
