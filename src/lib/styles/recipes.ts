import "server-only";

import { z } from "zod";

import recipesFile from "@/config/style-recipes.json";
import {
  ANGLE_KEYS,
  BODY_KEYS,
  CAMERA_KEYS,
  FINISH_KEYS,
  MOVEMENT_KEYS,
  SCENARIO_KEYS,
  STYLE_KEYS,
} from "@/lib/styles/menu";

/**
 * The engine's half of the style catalogue — docs/plano-estilos-video.md §4.
 *
 * Data, never code (decision 1): improving a recipe is editing
 * `config/style-recipes.json` and raising its `version`, and every generation
 * records the version it used — which is what lets two versions be compared in
 * the collection later (decision 2).
 *
 * Server-only, so no phrase of it can reach the browser bundle (decision 6).
 *
 * Validated at import, like the format presets: a style missing a timeline breaks
 * the boot, where someone is looking, rather than a paid video. The records are
 * keyed by the menu's own lists, so a style added there and forgotten here does
 * not start.
 */

/** A phrase is stored without its final full stop: the composer closes sentences. */
const phrase = z
  .string()
  .min(1)
  .refine((text) => text === text.trim() && !text.endsWith("."), {
    message: "a phrase has no surrounding space and no final full stop",
  });

const beatSchema = z.object({
  text: phrase,
  /** Shows the back: only enters when the first frame already shows it (E5b). */
  back: z.boolean().default(false),
  /** 1 is the last one to be dropped when the clip is short. */
  rank: z.int().positive(),
});

const beatsSchema = z
  .array(beatSchema)
  .min(4)
  .refine(
    (beats) =>
      beats
        .map((beat) => beat.rank)
        .sort((a, b) => a - b)
        .every((rank, index) => rank === index + 1),
    { message: "the ranks of a timeline are 1..N, each once" },
  );

const productPhrase = z.object({
  one: phrase.includes("{refs}"),
  many: phrase.includes("{refs}"),
});

const styleSchema = z.object({
  image: z.object({
    framing: phrase,
    scenario: phrase,
    productUse: z.enum(["worn", "natural", "hands", "table"]),
    lock: phrase,
  }),
  video: z.object({
    opening: phrase,
    cameraLock: phrase,
    movement: z.enum(MOVEMENT_KEYS),
    faceLock: phrase.nullable(),
    /** True when the clip could turn the person around: the back is then spoken for. */
    guardsBack: z.boolean().default(false),
    beats: beatsSchema,
    /** The timeline that turns the person around, for a clip given a back view (E5c). */
    backBeats: beatsSchema.nullable().default(null),
  }),
});

/**
 * A template the Diretor fills (phase E3): text with `{name}` slots, which may
 * hold several lines and end in a full stop — it is an instruction, not a phrase
 * of the request.
 */
const template = z.string().min(1);

/**
 * The Diretor's instructions — docs/plano-estilos-video.md §3.4. Data like the
 * rest of the catalogue: improving the Diretor is editing these lines and raising
 * the version, which every video records.
 */
const directorSchema = z.object({
  system: template
    .includes("{count}")
    .includes("{houseTimeline}")
    .includes("{faceRule}")
    .includes("{backRule}"),
  faceRule: template,
  faceShownRule: template,
  backRule: template,
  backShownRule: template,
  backViewRule: template,
  user: template.includes("{product}").includes("{extra}"),
  noProduct: template,
  noExtra: template,
  /** The lock the Diretor's details become in the video request — a phrase. */
  detailLock: phrase.includes("{details}"),
});

const catalogueSchema = z.object({
  version: z.string().min(1),
  finishes: z.record(z.enum(FINISH_KEYS), z.object({ image: phrase, video: phrase })),
  angles: z.record(z.enum(ANGLE_KEYS), phrase),
  /** The picture taken from behind (E5c): it replaces the style's own framing. */
  backView: z.object({ framing: phrase, lock: phrase.includes("{refs}") }),
  scenarios: z.record(z.enum(SCENARIO_KEYS), phrase),
  bodies: z.record(z.enum(BODY_KEYS), phrase),
  bodyDefault: phrase,
  /** Said when a sheet answers the body (18/12/2026): the age never stands down. */
  adult: phrase,
  movements: z.record(z.enum(MOVEMENT_KEYS), phrase),
  cameras: z.record(z.enum(CAMERA_KEYS), phrase),
  productUse: z.object({
    worn: productPhrase,
    natural: productPhrase,
    hands: productPhrase,
    table: productPhrase,
  }),
  imageLocks: z.object({ single: phrase, clean: phrase }),
  /** How much of the body is in the picture, for the styles that ask (E5b). */
  frames: z.record(
    z.enum(["corpo_inteiro", "ate_a_barra", "joelho", "cintura"]),
    z.object({ framing: phrase, lock: phrase }),
  ),
  plainFootwear: phrase,
  mirror: z.object({
    present: phrase,
    reflection: phrase.includes("{refs}"),
    absent: phrase,
  }),
  /** With a product: its photo lends the product and nothing else. */
  productOnly: phrase.includes("{refs}"),
  hiddenFaceAnchor: phrase,
  videoLocks: z.object({
    product: phrase,
    person: phrase,
    ambience: phrase,
    take: phrase,
    silentFace: phrase,
    silentNoFace: phrase,
    sound: phrase,
    noBack: phrase,
    /** The back arrives in a second image; `{subject}` is how the model names it (E5c). */
    secondView: phrase.includes("{subject}"),
    mirror: phrase,
  }),
  styles: z.record(z.enum(STYLE_KEYS), styleSchema),
  director: directorSchema,
});

export type StyleCatalogue = z.infer<typeof catalogueSchema>;

/** Exported for the proof that breaks the file on purpose. */
export function parseCatalogue(input: unknown): StyleCatalogue {
  return catalogueSchema.parse(input);
}

export const STYLE_RECIPES: StyleCatalogue = parseCatalogue(recipesFile);
