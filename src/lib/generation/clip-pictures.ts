import type { ClipReference } from "@/lib/generation/video-contract";

/**
 * The pictures of «Criar um vídeo», as the request names them. Each card has a fixed number, the one
 * the person sees and writes («imagem 3»); each different photo has one place, @Image1 onwards. The
 * same photo on two cards travels once, and both numbers lead to it; marked twice, it is what the
 * lowest number says.
 *
 * Pure: no network, no clock.
 */
export type ClipPicture = { assetId: string; numbers: number[]; role: ClipReference["role"] };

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

  for (const { number, note: pt = "", ...card } of numbered) {
    let place = FIRST_FRAME_EN;

    if (card.assetId !== first?.assetId) {
      let picture = pictures.find((item) => item.assetId === card.assetId);
      if (!picture) {
        const { role } = byNumber.find((item) => item.assetId === card.assetId && item.role) ?? {};
        pictures.push((picture = { assetId: card.assetId, numbers: [], role }));
      }

      picture.numbers.push(number);
      place = `@Image${pictures.indexOf(picture) + 1}`;
    }

    seat(number, place);

    if (pt !== "" && !notes.some((note) => note.place === place && note.pt === pt)) notes.push({ place, pt });
  }

  return { pictures, places, notes, repeated };
}
