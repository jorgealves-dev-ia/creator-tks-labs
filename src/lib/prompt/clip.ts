import "server-only";

import phrases from "@/config/clip-phrases.json";
import { FIRST_FRAME_EN, type ClipPicture, type ClipProduct } from "@/lib/generation/clip-pictures";
import type { ClipDirections, ClipReference, ClipSpeech } from "@/lib/generation/video-contract";
import { QUOTED_AS_WRITTEN_EN } from "@/lib/prompt/quoted";

/**
 * The English request of «Criar um clipe»: what each picture consulted is, the scene, the line to
 * be spoken, the music, then the «Ajustes». The screen sends keys and the sentences live in `config/clip-phrases.json`; changing one
 * means raising its `version`, which every generation records. With none, the scene goes as it is.
 *
 * Pure: no network, no clock.
 */

const PAIRS = [
  ['"', '"'],
  ["“", "”"],
  ["«", "»"],
] as const;

/** The line inside a pair of marks it does not use itself — or `null` when it uses all three. */
export function quoteSpeech(text: string): string | null {
  const pair = PAIRS.find((marks) => !marks.some((mark) => text.includes(mark)));

  return pair ? `${pair[0]}${text}${pair[1]}` : null;
}

/** One sentence, closed once. */
export function closed(sentence: string): string {
  const text = sentence.trim();

  return /[.!?]$/.test(text) ? text : `${text}.`;
}

/** One sentence per kind of picture, whatever the count: a sentence for each of thirty would not fit. */
function groupPictures(references: readonly ClipPicture["role"][]) {
  const kinds = new Map<NonNullable<ClipReference["role"]> | "plain", string[]>();

  references.forEach((role, index) => {
    if (role === "owned") return;
    const kind = role ?? "plain";
    kinds.set(kind, [...(kinds.get(kind) ?? []), `@Image${index + 1}`]);
  });

  let unclear = false;
  const groups = [...kinds].map(([kind, images]) => {
    if (kind === "plain") return phrases.references_plain.replace("{images}", images.join(", "));
    if (images.length === 1 || kind === "storyboard") return phrases.references[kind].replace("{image}", images[0]);

    unclear = true;
    return phrases.references_many[kind].replace("{images}", images.join(", "));
  });

  return { groups, unclear };
}

/** What a product card says: which pictures are its views, then its words, tied to the first one consulted. */
function describeProduct({ photos }: Pick<ClipProduct, "photos">, data: string): string[] {
  const { product_card: card, product_first_frame: framed } = phrases;
  const first = photos.find((photo) => photo.place === FIRST_FRAME_EN);
  const seen = photos.filter((photo) => photo !== first);
  const sideOf = ({ side }: { side?: keyof typeof card.sides }) => (side ? card.sides[side] : "");
  const names = seen.map((photo) => (photo.side ? `${photo.place} (${sideOf(photo)})` : photo.place));
  const images = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? "");
  const [only] = seen;
  const views = first
    ? [
        (first.side ? framed.first_side : framed.first).replace("{side}", sideOf(first)),
        ...(seen.length > 1
          ? [framed.many.replace("{images}", images)]
          : only
            ? [(only.side ? framed.one_side : framed.one).replace("{image}", only.place).replace("{side}", sideOf(only))]
            : []),
        framed.keep,
      ]
    : [seen.length > 1 ? card.many.replace("{images}", images) : card.one.replace("{image}", images)];

  return data === ""
    ? views
    : [...views, (first ? framed : card).data.replace("{image}", only?.place ?? FIRST_FRAME_EN).replace("{data}", () => data)];
}

export function composeClip(input: {
  /** Already in English, quoted passages back in place. `null` when the person wrote nothing. */
  sceneEn: string | null;
  /** What an image alone is sent with. It asks for stillness, so it leaves when there is a direction. */
  defaultEn: string;
  hasQuoted: boolean;
  directions: ClipDirections | undefined;
  speech: ClipSpeech | undefined;
  /** What each picture consulted was marked as, in the order they are sent: the first is @Image1. */
  references?: readonly ClipPicture["role"][];
  /** The product cards, each with its own words already in English, or empty. */
  products?: readonly (Pick<ClipProduct, "photos"> & { data: string })[];
  /** A picture the clip starts from, beside the ones consulted. */
  firstFrame?: boolean;
  /** What the person wrote on a card, already in English, with the place of its picture. */
  notes?: readonly { place: string; en: string }[];
  /** Already in English. */
  musicEn?: string;
}) {
  const { camera, pace, look } = input.directions ?? {};
  const line = input.speech ? quoteSpeech(input.speech.text) : null;
  const { groups, unclear } = groupPictures(input.references ?? []);
  const ofProducts = (input.products ?? []).flatMap((product) => describeProduct(product, product.data));
  const consults = groups.length + ofProducts.length > 0 || input.firstFrame === true;
  const pictures = [
    ...(input.firstFrame ? [phrases.first_frame] : []),
    ...groups,
    ...ofProducts,
    ...(unclear ? [phrases.references_unclear] : []),
    ...((input.references ?? []).includes("storyboard") ? [phrases.sheet] : []),
    ...(input.notes ?? []).map(({ place, en }) => phrases.note.replace("{image}", place).replace("{note}", () => en)),
  ];
  const { musicEn } = input;
  const added = [
    // A function, so a `$` in the person's line is only a `$`.
    input.speech && line && phrases.speaker[input.speech.speaker].replace("{speech}", () => line),
    musicEn ? phrases.music.replace("{music}", () => musicEn) : consults && phrases.no_music,
    // The person's scene wins: a direction that contradicts it gives way. Last, so the line is not one of «the following».
    (look || camera || pace) && phrases.directions,
    look && phrases.look[look],
    camera && phrases.camera[camera],
    pace && phrases.pace[pace],
  ].filter((sentence) => typeof sentence === "string");
  // The sheet tells the story by itself: with pictures consulted, no scene is made up.
  const scene = input.sceneEn ?? (consults ? "" : added.length + pictures.length > 0 ? closed(phrases.scene) : input.defaultEn);
  const kept = input.hasQuoted || line ? [QUOTED_AS_WRITTEN_EN] : [];

  return {
    scene,
    text:
      pictures.length + kept.length + added.length > 0
        ? [...pictures, ...(scene ? [scene] : []), ...kept, ...added].map(closed).join(" ")
        : scene,
    audit:
      pictures.length + added.length > 0
        ? { frases_versao: phrases.version, ajustes: input.directions ?? null, fala: input.speech ?? null, frases: [...pictures, ...added] }
        : null,
  };
}
