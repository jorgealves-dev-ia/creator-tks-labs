import { z } from "zod";

import { ESTILO_KEYS, FORMATO_KEYS } from "@/lib/storyboard/contract";

/**
 * The public half of the style catalogue — docs/plano-estilos-video.md §3 and §4.
 *
 * The catalogue has two halves on purpose:
 *
 *   this file   — what a person CHOOSES: keys, Portuguese names, which questions
 *                 each style asks. The browser reads it.
 *   the recipes — what the engine SAYS: the English phrases, the movement
 *                 timelines, the locks. `src/config/style-recipes.json`, read by
 *                 recipes.ts, which is server-only.
 *
 * Splitting them is what makes decision 6 of the plan true rather than cosmetic:
 * a phrase that ships in the JavaScript bundle is a phrase anyone can read, no
 * matter how many buttons were removed from the screen.
 *
 * And it is what makes decision 3 enforceable: the browser has no phrase to send.
 * It sends keys, the schemas below refuse any key that is not here, and the
 * refusal happens before the balance is read and long before a provider is called.
 */

// ---------------------------------------------------------------------------
// The closed lists
// ---------------------------------------------------------------------------

/**
 * The eleven styles of the house.
 *
 * The first eight are the Roteiro's own `FORMATO_KEYS`, spelled the same, so a
 * style chosen there (phase E7) names the same thing here. The three new ones are
 * NOT added to `FORMATO_KEYS` yet: that list is written into the Roteiro's
 * measured recipe, and growing it would change what the script model is told in a
 * phase that does not touch the Roteiro.
 */
export const STYLE_KEYS = [...FORMATO_KEYS, "unboxing", "faceless", "faceless_top_down"] as const;

/** The finish — the list the Roteiro already calls `estilo`. */
export const FINISH_KEYS = ESTILO_KEYS;

export const ANGLE_KEYS = ["de_frente", "de_lado", "de_costas"] as const;

export const SCENARIO_KEYS = [
  "neutro",
  "quarto",
  "banheiro",
  "cozinha",
  "sala",
  "loja",
  "rua",
  "piscina",
  "praia",
] as const;

export const BODY_KEYS = ["tradicional", "curvilinea", "plus_size"] as const;

export const MOVEMENT_KEYS = ["delicados", "dinamicos", "elegantes"] as const;

export const CAMERA_KEYS = [
  "parada",
  "na_mao",
  "aproxima",
  "afasta",
  "orbita",
  "acompanha",
] as const;

/**
 * How much of the body is in the picture (E5b) — asked by «Provador». Showing the
 * feet is a choice and never a rule: with no shoe among the products, the model
 * would invent one.
 */
export const FRAME_KEYS = ["corpo_inteiro", "ate_a_barra", "joelho", "cintura"] as const;

/** A mirror behind the person, reflecting the back of the outfit (E5b). */
export const MIRROR_KEYS = ["com", "sem"] as const;

export type StyleKey = (typeof STYLE_KEYS)[number];
export type FrameKey = (typeof FRAME_KEYS)[number];
export type MirrorKey = (typeof MIRROR_KEYS)[number];
export type FinishKey = (typeof FINISH_KEYS)[number];
export type AngleKey = (typeof ANGLE_KEYS)[number];
export type ScenarioKey = (typeof SCENARIO_KEYS)[number];
export type BodyKey = (typeof BODY_KEYS)[number];
export type MovementKey = (typeof MOVEMENT_KEYS)[number];
export type CameraKey = (typeof CAMERA_KEYS)[number];

// ---------------------------------------------------------------------------
// What each style is, and what it asks
// ---------------------------------------------------------------------------

export type StyleMenuEntry = {
  /** The name on screen. */
  pt: string;
  /** One line, in plain words: what comes out. */
  hint: string;
  /** The finish it is born with; the person may swap it. */
  finish: FinishKey;
  /** Asked only when there is more than one. */
  angles: readonly AngleKey[];
  /** What the style accepts; the first is the style's own. */
  cameras: readonly [CameraKey, ...CameraKey[]];
  /** False when the face stays out of frame — the expression question disappears. */
  showsFace: boolean;
  /** False when only hands are seen — the body question disappears. */
  showsBody: boolean;
  /** The style makes no sense without a product; the block warns before the click. */
  needsProduct: boolean;
};

export const STYLE_MENU: Readonly<Record<StyleKey, StyleMenuEntry>> = {
  pov: {
    pt: "POV",
    hint: "A cena pelos olhos de quem segura: só as mãos e o produto.",
    finish: "ugc",
    angles: ["de_frente"],
    cameras: ["na_mao", "parada", "aproxima"],
    showsFace: false,
    showsBody: false,
    needsProduct: true,
  },
  faceless: {
    pt: "Sem rosto",
    hint: "Do pescoço para baixo: a roupa é a estrela.",
    finish: "ugc",
    angles: ["de_frente", "de_lado"],
    cameras: ["parada", "na_mao", "aproxima", "acompanha"],
    showsFace: false,
    showsBody: true,
    needsProduct: true,
  },
  faceless_top_down: {
    pt: "Sem rosto, de cima",
    hint: "A câmera olha de cima para baixo, e o rosto fica fora do quadro.",
    finish: "ugc",
    angles: ["de_frente", "de_lado"],
    cameras: ["parada", "na_mao"],
    showsFace: false,
    showsBody: true,
    needsProduct: true,
  },
  provador: {
    pt: "Provador",
    hint: "A personagem vestindo o produto, como num provador.",
    finish: "ugc",
    angles: ["de_frente", "de_lado", "de_costas"],
    cameras: ["parada", "aproxima", "afasta", "orbita"],
    showsFace: true,
    showsBody: true,
    needsProduct: true,
  },
  selfie: {
    pt: "Selfie",
    hint: "Braço estendido, câmera frontal, olhando para quem assiste.",
    finish: "ugc",
    angles: ["de_frente"],
    cameras: ["na_mao", "parada"],
    showsFace: true,
    showsBody: true,
    needsProduct: false,
  },
  unboxing: {
    pt: "Unboxing",
    hint: "Mãos abrindo a caixa em cima da mesa e tirando o produto.",
    finish: "ugc",
    angles: ["de_frente"],
    cameras: ["parada", "na_mao", "aproxima"],
    showsFace: false,
    showsBody: false,
    needsProduct: true,
  },
  demonstracao: {
    pt: "Demonstração",
    hint: "O produto em uso, com o gesto bem visível.",
    finish: "ugc",
    angles: ["de_frente", "de_lado"],
    cameras: ["parada", "na_mao", "aproxima", "acompanha"],
    showsFace: true,
    showsBody: true,
    needsProduct: true,
  },
  review: {
    pt: "Review",
    hint: "Ela mostra o produto para a câmera e avalia com o gesto e o olhar.",
    finish: "ugc",
    angles: ["de_frente"],
    cameras: ["parada", "na_mao", "aproxima"],
    showsFace: true,
    showsBody: true,
    needsProduct: true,
  },
  react: {
    pt: "React",
    hint: "A reação dela ao ver o produto.",
    finish: "ugc",
    angles: ["de_frente"],
    cameras: ["parada", "na_mao", "aproxima"],
    showsFace: true,
    showsBody: true,
    needsProduct: false,
  },
  rotina_grwm: {
    pt: "Rotina",
    hint: "Um passo da rotina dela, com o produto no meio do dia.",
    finish: "ugc",
    angles: ["de_frente", "de_lado"],
    cameras: ["parada", "na_mao", "acompanha"],
    showsFace: true,
    showsBody: true,
    needsProduct: false,
  },
  comercial: {
    pt: "Comercial",
    hint: "A peça de anúncio: luz pensada e o produto em destaque.",
    finish: "publicitario",
    angles: ["de_frente", "de_lado"],
    cameras: ["aproxima", "parada", "afasta", "orbita", "acompanha"],
    showsFace: true,
    showsBody: true,
    needsProduct: true,
  },
};

/**
 * The renderings (rule 11) that are photographs — the only ones a finish can
 * describe. «UGC» over an anime drawing is an instruction about a camera that
 * is not there, so the finish stands down, and the block says so.
 */
const PHOTOGRAPHIC_VISUALS: ReadonlySet<string> = new Set([
  "fotorrealista",
  "ultra_realista",
  "cinematografico",
  "editorial_moda",
]);

export function isPhotographicVisual(visualKey: string): boolean {
  return PHOTOGRAPHIC_VISUALS.has(visualKey);
}

/** The order the list is shown in: what sells clothes first, the ad last. */
export const STYLE_ORDER: readonly StyleKey[] = [
  "faceless",
  "faceless_top_down",
  "provador",
  "pov",
  "unboxing",
  "selfie",
  "review",
  "react",
  "demonstracao",
  "rotina_grwm",
  "comercial",
];

export const FINISH_LABELS: Readonly<Record<FinishKey, string>> = {
  ugc: "UGC",
  editorial: "Editorial",
  cinematografico: "Cinematográfico",
  publicitario: "Publicitário",
};

export const ANGLE_LABELS: Readonly<Record<AngleKey, string>> = {
  de_frente: "De frente",
  de_lado: "De lado, em diagonal",
  de_costas: "De costas",
};

export const SCENARIO_LABELS: Readonly<Record<ScenarioKey, string>> = {
  neutro: "Fundo neutro",
  quarto: "Quarto ou closet",
  banheiro: "Banheiro",
  cozinha: "Cozinha",
  sala: "Sala",
  loja: "Loja",
  rua: "Rua",
  piscina: "Piscina",
  praia: "Praia",
};

export const BODY_LABELS: Readonly<Record<BodyKey, string>> = {
  tradicional: "Tradicional",
  curvilinea: "Curvilínea",
  plus_size: "Plus size",
};

export const FRAME_LABELS: Readonly<Record<FrameKey, string>> = {
  corpo_inteiro: "Corpo inteiro",
  ate_a_barra: "Roupa inteira, sem os pés",
  joelho: "Do joelho para cima",
  cintura: "Da cintura para cima",
};

export const MIRROR_LABELS: Readonly<Record<MirrorKey, string>> = {
  com: "Com espelho",
  sem: "Sem espelho",
};

export const MOVEMENT_LABELS: Readonly<Record<MovementKey, string>> = {
  delicados: "Delicados e fluidos",
  dinamicos: "Dinâmicos",
  elegantes: "Elegantes e confiantes",
};

export const CAMERA_LABELS: Readonly<Record<CameraKey, string>> = {
  parada: "Parada",
  na_mao: "Na mão",
  aproxima: "Aproxima",
  afasta: "Afasta",
  orbita: "Gira em volta",
  acompanha: "Acompanha",
};

// ---------------------------------------------------------------------------
// What the browser sends — keys, never phrases
// ---------------------------------------------------------------------------

/**
 * Null in any adjustment means «o motor escolhe» — the resting state of every one.
 *
 * Strict objects: a field nobody declared is refused rather than dropped, because
 * a silently dropped choice is a paid image that ignored what the person marked.
 */
export const imageStyleSchema = z
  .strictObject({
    key: z.enum(STYLE_KEYS),
    angle: z.enum(ANGLE_KEYS).nullable().default(null),
    scenario: z.enum(SCENARIO_KEYS).nullable().default(null),
    body: z.enum(BODY_KEYS).nullable().default(null),
    finish: z.enum(FINISH_KEYS).nullable().default(null),
    frame: z.enum(FRAME_KEYS).nullable().default(null),
    mirror: z.enum(MIRROR_KEYS).nullable().default(null),
  })
  .refine((choice) => choice.angle === null || STYLE_MENU[choice.key].angles.includes(choice.angle))
  .refine((choice) => choice.body === null || STYLE_MENU[choice.key].showsBody);

export const videoStyleSchema = z
  .strictObject({
    key: z.enum(STYLE_KEYS),
    movement: z.enum(MOVEMENT_KEYS).nullable().default(null),
    camera: z.enum(CAMERA_KEYS).nullable().default(null),
    /** Not asked in the video block: it arrives with the image, or is the style's own. */
    finish: z.enum(FINISH_KEYS).nullable().default(null),
  })
  .refine(
    (choice) => choice.camera === null || STYLE_MENU[choice.key].cameras.includes(choice.camera),
  );

export type ImageStyleChoice = z.infer<typeof imageStyleSchema>;
export type VideoStyleChoice = z.infer<typeof videoStyleSchema>;

/**
 * How much «Dizer algo a mais» holds while a style directs.
 *
 * Measured, not guessed: the longest request of the house is about 1 600 characters and
 * the tightest provider stops at 2 500, so 600 always fits with every gesture in
 * place. The server still checks — a text typed before the style was chosen may
 * be longer.
 */
export const EXTRA_TEXT_MAX = 600;

/** What an image carries down the wire: the style and the finish it was made with. */
export type CarriedStyle = {
  key: StyleKey;
  finish: FinishKey | null;
  /** Present only on a picture taken from behind (E5c): it never starts a clip. */
  angle?: "de_costas";
};

// ---------------------------------------------------------------------------
// Reading what a saved graph holds
// ---------------------------------------------------------------------------

function memberOf<T extends string>(keys: readonly T[], value: unknown): T | null {
  return typeof value === "string" && (keys as readonly string[]).includes(value)
    ? (value as T)
    : null;
}

function field(value: unknown, name: string): unknown {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)[name]
    : undefined;
}

/**
 * A saved graph is `jsonb` written by some version of this code — never trusted.
 *
 * An unknown style reads as no style. An adjustment the style does not accept
 * reads as «o motor escolhe», and that is also how swapping styles keeps every
 * answer that still makes sense and quietly lets go of the ones that do not.
 */
/**
 * O que a biblioteca entrega a um bloco ou ao fluxo pronto (E4): o estilo de base
 * e, de um estilo salvo, os ajustes e o texto a mais de cada bloco.
 */
export type StylePick = {
  key: StyleKey;
  imageChoice: ImageStyleChoice | null;
  videoChoice: VideoStyleChoice | null;
  imageExtraPt: string | null;
  videoExtraPt: string | null;
};

export function imageChoiceOf(pick: StylePick): ImageStyleChoice {
  return pick.imageChoice?.key === pick.key
    ? pick.imageChoice
    : {
        key: pick.key,
        angle: null,
        scenario: null,
        body: null,
        finish: null,
        frame: null,
        mirror: null,
      };
}

export function videoChoiceOf(pick: StylePick): VideoStyleChoice {
  return pick.videoChoice?.key === pick.key
    ? pick.videoChoice
    : { key: pick.key, movement: null, camera: null, finish: null };
}

export function readImageStyle(value: unknown): ImageStyleChoice | null {
  const key = memberOf(STYLE_KEYS, field(value, "key"));

  if (!key) return null;

  const entry = STYLE_MENU[key];

  return {
    key,
    angle: memberOf(entry.angles, field(value, "angle")),
    scenario: memberOf(SCENARIO_KEYS, field(value, "scenario")),
    body: entry.showsBody ? memberOf(BODY_KEYS, field(value, "body")) : null,
    finish: memberOf(FINISH_KEYS, field(value, "finish")),
    frame: memberOf(FRAME_KEYS, field(value, "frame")),
    mirror: memberOf(MIRROR_KEYS, field(value, "mirror")),
  };
}

export function readVideoStyle(value: unknown): VideoStyleChoice | null {
  const key = memberOf(STYLE_KEYS, field(value, "key"));

  if (!key) return null;

  return {
    key,
    movement: memberOf(MOVEMENT_KEYS, field(value, "movement")),
    camera: memberOf(STYLE_MENU[key].cameras, field(value, "camera")),
    finish: memberOf(FINISH_KEYS, field(value, "finish")),
  };
}

export function readCarriedStyle(value: unknown): CarriedStyle | null {
  const key = memberOf(STYLE_KEYS, field(value, "key"));

  if (!key) return null;

  return {
    key,
    finish: memberOf(FINISH_KEYS, field(value, "finish")),
    ...(field(value, "angle") === "de_costas" ? { angle: "de_costas" as const } : {}),
  };
}

// ---------------------------------------------------------------------------
// The summary line — the only description of the request a person ever reads
// ---------------------------------------------------------------------------

/** «Sem rosto, de cima · de lado, em diagonal · praia» — only what was chosen. */
export function imageStyleSummary(
  choice: ImageStyleChoice,
  shows: { finish: boolean } = { finish: true },
): string {
  return [
    STYLE_MENU[choice.key].pt,
    choice.frame ? FRAME_LABELS[choice.frame].toLowerCase() : null,
    choice.angle ? ANGLE_LABELS[choice.angle].toLowerCase() : null,
    choice.mirror ? MIRROR_LABELS[choice.mirror].toLowerCase() : null,
    choice.scenario ? SCENARIO_LABELS[choice.scenario].toLowerCase() : null,
    choice.body ? BODY_LABELS[choice.body].toLowerCase() : null,
    shows.finish ? FINISH_LABELS[choice.finish ?? STYLE_MENU[choice.key].finish] : null,
  ]
    .filter((part) => part !== null)
    .join(" · ");
}

export function videoStyleSummary(choice: VideoStyleChoice): string {
  return [
    STYLE_MENU[choice.key].pt,
    choice.movement ? `movimentos ${MOVEMENT_LABELS[choice.movement].toLowerCase()}` : null,
    choice.camera ? `câmera: ${CAMERA_LABELS[choice.camera].toLowerCase()}` : null,
    FINISH_LABELS[choice.finish ?? STYLE_MENU[choice.key].finish],
  ]
    .filter((part) => part !== null)
    .join(" · ");
}
