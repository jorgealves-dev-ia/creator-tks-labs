import type { ImageStyleChoice, ScenarioKey, StyleKey } from "@/lib/styles/menu";

/**
 * What the products on the wires are, as far as the picture needs to know — E5b,
 * docs/plano-estilos-video.md.
 *
 * Two questions, and both exist because an image model invents what nobody
 * showed it: is there a shoe among the products (or the feet would bring an
 * invented one), and was the back of every garment photographed (or a mirror
 * would reflect an invented one)?
 *
 * Pure, and read by both sides: the block says before the click what the
 * compiler will do after it, from the same functions.
 */

export type OutfitReference = {
  kind: string | null;
  groupId?: string | null;
  /** The card's Nome. */
  groupLabel?: string | null;
  /** The card's Descrição. */
  instrucao?: string | null;
  lado?: string | null;
};

export type Outfit = {
  /** How many products there are — pieces, not photos. */
  pieces: number;
  /** One of them goes on the feet. */
  footwear: boolean;
  /** Every garment has a photo of its back. False with no garment at all. */
  backs: boolean;
  /** The garments still without one, by the name on their card. */
  missingBack: string[];
};

const FOOTWEAR =
  "sapato|sapatos|sapatilha|sapatilhas|sandalia|sandalias|tenis|bota|botas|botinha|coturno|coturnos|" +
  "chinelo|chinelos|rasteirinha|rasteirinhas|rasteira|tamanco|tamancos|mocassim|mule|mules|scarpin|" +
  "papete|papetes|alpargata|alpargatas|sneaker|sneakers|chuteira|pantufa|pantufas|calcado|calcados|" +
  "sandal|sandals|shoe|shoes|boots|heels";

const ACCESSORY =
  "bolsa|bolsas|mochila|brinco|brincos|colar|colares|anel|aneis|pulseira|pulseiras|relogio|relogios|" +
  "oculos|chapeu|chapeus|bone|bones|cinto|cintos|lenco|lencos|carteira|tiara|presilha|luva|luvas|meia|meias";

const GARMENT =
  "vestido|vestidos|saia|saias|blusa|blusas|blusinha|camisa|camisas|camiseta|camisetas|calca|calcas|" +
  "short|shorts|bermuda|macaquinho|macaquinhos|macacao|macacoes|conjunto|conjuntos|jaqueta|jaquetas|" +
  "casaco|casacos|casaquinho|cropped|body|biquini|biquinis|maio|top|regata|cardigan|blazer|colete|" +
  "pijama|pijamas|legging|leggings|jeans|moletom|sueter|tricot|trico|kimono|saida|camisola|robe|look";

const WORDS = new RegExp(`\\b(?:(${FOOTWEAR})|(${ACCESSORY})|(${GARMENT}))\\b`);

/**
 * The FIRST of these words decides: a «vestido para usar com tênis» is a dress.
 * The name is read before the description, and only its first sentence counts —
 * further on, a description talks about what to wear the piece with.
 */
export function pieceKind(text: string): "footwear" | "accessory" | "garment" {
  const plain = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  const match = WORDS.exec(plain);

  if (match?.[1]) return "footwear";
  if (match?.[2]) return "accessory";

  return "garment";
}

function firstSentence(text: string): string {
  return text.split(/[.\n;!?]/)[0] ?? "";
}

export function outfitOf(references: readonly OutfitReference[]): Outfit {
  const groups = new Map<string, { name: string; text: string; back: boolean }>();

  references.forEach((reference, index) => {
    if (reference.kind !== "produto" && reference.kind !== "roupa") return;

    const key = reference.groupId ?? `solta-${index}`;
    const known = groups.get(key);

    if (known) {
      known.back ||= reference.lado === "costas";
      return;
    }

    const name = (reference.groupLabel ?? "").trim();

    groups.set(key, {
      name,
      text: `${name}. ${firstSentence((reference.instrucao ?? "").trim())}`,
      back: reference.lado === "costas",
    });
  });

  const pieces = [...groups.values()].map((piece) => ({ ...piece, kind: pieceKind(piece.text) }));
  const garments = pieces.filter((piece) => piece.kind === "garment");

  return {
    pieces: pieces.length,
    footwear: pieces.some((piece) => piece.kind === "footwear"),
    backs: garments.length > 0 && garments.every((piece) => piece.back),
    missingBack: garments.filter((piece) => !piece.back).map((piece) => piece.name),
  };
}

// ---------------------------------------------------------------------------
// The decisions
// ---------------------------------------------------------------------------

/**
 * The picture is taken from behind (E5c). A Pose card that is heard answers the
 * angle, so the choice stands down with the rest of the framing.
 */
export function seenFromBehind(
  choice: { angle: ImageStyleChoice["angle"] } | null,
  poseHeard: boolean,
): boolean {
  return choice?.angle === "de_costas" && !poseHeard;
}

/**
 * Which heard references are the FRONT of this back view: a finished picture
 * wired in, with no label of its own. It lends the person, the clothes and the
 * place — and the picture being made is the same scene from the other side.
 */
export function isFrontView(
  reference: { origem: string; kind: string | null; papel?: string | null },
  fromBehind: boolean,
): boolean {
  return fromBehind && reference.origem === "resultado" && !reference.kind && !reference.papel;
}

/** The styles that ask how much of the body is in the picture. */
const FRAMED_STYLES: ReadonlySet<StyleKey> = new Set<StyleKey>(["provador"]);

/** The styles whose place may have a mirror showing the back of the outfit. */
const MIRROR_STYLES: ReadonlySet<StyleKey> = new Set<StyleKey>(["provador"]);

export function asksFrame(key: StyleKey): boolean {
  return FRAMED_STYLES.has(key);
}

export function asksMirror(key: StyleKey): boolean {
  return MIRROR_STYLES.has(key);
}

/** `ate_a_barra` reaches down to the hem of whatever is worn, the feet left out. */
export type ResolvedFrame = "corpo_inteiro" | "ate_a_barra" | "joelho" | "cintura";

/** Null when the style has a framing of its own and asks nothing. */
export function resolveFrame(choice: ImageStyleChoice, outfit: Outfit): ResolvedFrame | null {
  if (!asksFrame(choice.key)) return null;
  if (choice.frame) return choice.frame;

  // The feet only enter when there is something to put on them.
  return outfit.footwear ? "corpo_inteiro" : "ate_a_barra";
}

/** True when the picture shows feet and no product goes on them. */
export function needsPlainFootwear(choice: ImageStyleChoice, outfit: Outfit): boolean {
  if (outfit.pieces === 0 || outfit.footwear) return false;

  return choice.key === "faceless_top_down" || resolveFrame(choice, outfit) === "corpo_inteiro";
}

/** Places where a mirror would be natural. Null is the style's own: a fitting room. */
const INDOORS: ReadonlySet<ScenarioKey | null> = new Set<ScenarioKey | null>([
  null,
  "quarto",
  "banheiro",
  "loja",
  "sala",
]);

/**
 * «com»: a mirror reflects the back, copied from its photo. «sem»: the picture is
 * told to have none, because an invented reflection shows an invented back. Null:
 * nothing is said — the style does not ask, or the place was given by a photo.
 */
export function resolveMirror(input: {
  choice: ImageStyleChoice;
  outfit: Outfit;
  scenarioHeard: boolean;
}): "com" | "sem" | null {
  const { choice, outfit, scenarioHeard } = input;

  if (!asksMirror(choice.key)) return null;
  // Seen from behind, the back is the picture itself — its lock says «no mirror».
  if (choice.angle === "de_costas") return null;
  if (choice.mirror === "sem") return "sem";
  if (choice.mirror === "com" && outfit.backs) return "com";
  if (scenarioHeard || !INDOORS.has(choice.scenario)) return null;

  return outfit.backs ? "com" : "sem";
}
