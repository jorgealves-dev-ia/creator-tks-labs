/**
 * What an attached reference *is* — the optional chip of §3 of
 * docs/nodes-geracao.md.
 *
 * A closed list with a fixed English phrase, exactly like the character sheet's
 * own lists and for the same reason: the sentence the model reads must be the
 * same sentence every time, so that "produto" behaves identically in the
 * hundredth generation and in the first.
 *
 * `{n}` is where the image is in the call — "image 2", or "images 2, 3 and 4"
 * when several photos are the same object. It is filled in by the compiler,
 * which is also what decides the order the images travel in: the number in the
 * sentence and the image it points at are produced by one piece of code, so they
 * cannot drift apart.
 */

import type { ProductSide } from "@/lib/canvas/product-sides";

export type ReferenceKind =
  | "produto"
  | "roupa"
  | "cenario"
  | "pose"
  | "estilo_visual"
  | "outro";

/** Where an attached image came from. Audit only; it changes no behaviour. */
export type ReferenceOrigin =
  | "personagem"
  | "upload"
  | "galeria"
  | "resultado"
  | "produto"
  /** Handed in by an input node on the canvas (§7 of the Canvas 4 briefing). */
  | "input";

export const REFERENCE_POSITION_PLACEHOLDER = "{n}";

export type ReferenceKindOption = {
  readonly key: ReferenceKind;
  readonly pt: string;
  readonly en: string;
  /**
   * The fidelity clause — what "use this image" must not be allowed to mean.
   *
   * Added on 2026-08-09 from a real generation: a bikini attached as a product
   * came back with one red strap and one blue one. The model had not ignored the
   * reference; it had treated it as inspiration. Naming the properties that may
   * not change is the difference between showing a model a picture and telling
   * it what about the picture is the point.
   *
   * Honest expectation, written here so nobody has to rediscover it: this raises
   * the hit rate, it does not guarantee it. No prompt makes an image model
   * deterministic, and the same clause will occasionally still produce a wrong
   * strap. What it does is make the wrong strap rarer, and make the instruction
   * that was violated visible in the stored prompt afterwards.
   *
   * Null for `outro`: an image nobody labelled has no property we can honestly
   * insist on.
   */
  readonly fidelidade: string | null;
};

export const REFERENCE_KINDS = [
  {
    key: "produto",
    pt: "Produto",
    en: "the product shown in reference {n}",
    fidelidade:
      "Reproduce the exact product shown in reference {n} — same colors, " +
      "pattern, materials and details, without alteration",
  },
  {
    key: "roupa",
    pt: "Roupa",
    en: "the outfit shown in reference {n}",
    fidelidade:
      "The clothing must be worn exactly as shown in reference {n} — same " +
      "colors, pattern, cut, fabric and details, without alteration",
  },
  {
    key: "cenario",
    pt: "Cenário",
    en: "the setting shown in reference {n}",
    fidelidade:
      "Keep the setting of reference {n} — same place, architecture, " +
      "materials and colors",
  },
  {
    key: "pose",
    pt: "Pose",
    en: "the pose shown in reference {n}",
    fidelidade:
      "Match the body position and limb placement of reference {n} exactly",
  },
  {
    // The first kind about the *how* rather than the *what*. The clause names
    // what to match (style, mood, grading, light) and forbids what to copy
    // (subject, content) — without the prohibition, "use the style" degenerates
    // into "copy the image".
    key: "estilo_visual",
    pt: "Estilo visual",
    en: "the visual style of reference {n}",
    fidelidade:
      "Match the visual style, mood, color grading and lighting of " +
      "reference {n} — do not copy its subject or content",
  },
  { key: "outro", pt: "Outro", en: "reference {n}", fidelidade: null },
] as const satisfies readonly ReferenceKindOption[];

export function findReferenceKind(key: string | null): ReferenceKindOption | null {
  return REFERENCE_KINDS.find((kind) => kind.key === key) ?? null;
}

/**
 * "image 2" · "images 2 and 3" · "images 2, 3 and 4".
 *
 * The word `image` lives here rather than in the phrases above so a directive
 * can name one picture or five with the same sentence — and so that a single
 * image still produces exactly the text it always produced.
 */
export function positionPhrase(positions: readonly number[]): string {
  if (positions.length <= 1) return `image ${positions[0] ?? 1}`;
  if (positions.length === 2) return `images ${positions[0]} and ${positions[1]}`;

  return `images ${positions.slice(0, -1).join(", ")} and ${positions[positions.length - 1]}`;
}

function atPositions(phrase: string, positions: readonly number[]): string {
  return phrase.replaceAll(REFERENCE_POSITION_PLACEHOLDER, positionPhrase(positions));
}

/**
 * The noun phrase for one attached image, or for several that are the same
 * object. An unknown or absent kind falls back to naming the image itself, which
 * says less but can never say something wrong.
 */
export function referenceSubject(kind: string | null, positions: readonly number[]): string {
  const option = findReferenceKind(kind) ?? findReferenceKind("outro")!;

  return atPositions(option.en, positions);
}

/**
 * Frente 1 · F2 — the product card's words, as a label: "Product in reference
 * image 2: a short-sleeve blouse in …".
 *
 * A label with a colon and not an apposition, because the words arrive by three
 * doors. A reading begins with what the product is, but a page pasted from a
 * marketplace may begin with "Perfect for summer!" — and "Use the product …,
 * Perfect for summer!" is a broken sentence, while "Product in reference image
 * 2: Perfect for summer! …" is still a label followed by its content. Decided
 * 10/12/2026 (docs/decisoes.md).
 */
export function referenceDescription(positions: readonly number[], text: string): string {
  return `Product in reference ${positionPhrase(positions)}: ${text}`;
}

/** The fidelity clause for the attached image(s), or null when there is none. */
export function referenceFidelity(
  kind: string | null,
  positions: readonly number[],
): string | null {
  const option = findReferenceKind(kind);

  return option?.fidelidade ? atPositions(option.fidelidade, positions) : null;
}

/**
 * What an input card *was*, when being that card adds a sentence.
 *
 * Distinct from `kind`, which says what the picture shows, and from `origem`,
 * which says where it came from and deliberately changes no behaviour. This says
 * which specialised input handed it over — and therefore which extra clause it
 * earns beyond the chip's own.
 *
 * Null for everything else, which is most things: an image, a product photo and
 * a wired Resultado all say what they are with the chip alone.
 */
export type ReferenceRole = "pose" | "folha" | "cenario" | "frente";

/**
 * The clause each role adds, on top of the chip's subject and fidelity.
 *
 * **pose** — the reason the Pose input exists at all. The `pose` chip already
 * says "match the body position and limb placement"; what it cannot say is where
 * the *camera* is, and a photograph of a viewpoint carries that information
 * exactly. The prohibition matters as much as the instruction: without "use it
 * for viewpoint only", a picture handed over for its angle comes back with its
 * clothes and its background too.
 *
 * **folha** — an identity reference that has to *add* to the `@` rather than
 * compete with it. The second sentence is the whole trick: it states as a fact
 * that the identity references are one person, which is what a model needs in
 * order to combine them instead of averaging two strangers. It is written to be
 * true both when a mention brought its own sheet and when this card is the only
 * identity in the call.
 *
 * **cenario** (E5b) — the Input de Cenário. The chip already says to keep the
 * place; what it does not say is what to leave behind. A photo of a shop has
 * people and products in it, and none of them was asked for.
 *
 * **frente** (E5c) — the finished front picture, wired into the block that makes
 * the back one. It lends everything but the side the camera sees. The browser
 * never names this role: the compiler reads it from the wire and the angle.
 */
export const REFERENCE_ROLES: Record<ReferenceRole, string> = {
  pose:
    "Match the camera position and framing of reference {n} — its point of view, " +
    "camera height and distance to the subject. Use reference {n} for viewpoint " +
    "only: do not copy its subject, clothing, background or lighting",
  folha:
    "Reference {n} is a character reference sheet: match the face, hair, body " +
    "proportions and skin tone to it precisely. Where more than one identity " +
    "reference is given, they are the same person",
  cenario:
    "Use reference {n} for the place only: do not copy any person, product, " +
    "clothing or text that appears in it",
  frente:
    "Reference {n} is the same person, in the same clothes and the same place, " +
    "photographed from the front a moment earlier: keep the same body, skin tone, " +
    "hair, clothes, shoes, place and light. Only the side the camera sees changes: " +
    "do not copy its pose",
};

/**
 * The folha clause when the picture keeps the face out of the frame (18/12/2026).
 *
 * The `@` anchor already had this half (`hiddenFaceAnchor`); a Character Sheet card
 * did not, and asked for the face a faceless style had just hidden. Measured on the
 * baby doll of 18/12: with the same request otherwise, the product alone passed and
 * the product plus a sheet asking for "the face … precisely" was refused.
 */
const FOLHA_HIDDEN_FACE =
  "Reference {n} is a character reference sheet: match the hair, body proportions " +
  "and skin tone to it precisely, for the parts of the person that are in frame. " +
  "Where more than one identity reference is given, they are the same person";

const ROLE_KEYS: ReadonlySet<string> = new Set(Object.keys(REFERENCE_ROLES));

function isRole(papel: string | null): papel is ReferenceRole {
  return papel !== null && ROLE_KEYS.has(papel);
}

/** The role's clause, positioned — or null when the reference has no role. */
export function referenceRoleClause(
  papel: string | null,
  positions: readonly number[],
  faceHidden = false,
): string | null {
  const clause = !isRole(papel)
    ? null
    : papel === "folha" && faceHidden
      ? FOLHA_HIDDEN_FACE
      : REFERENCE_ROLES[papel];

  return clause ? atPositions(clause, positions) : null;
}

const SIDE_WORDS: Record<ProductSide, string> = {
  frente: "front",
  costas: "back",
  lado: "side",
};

/**
 * Which photo shows which side of the product (E5b) — null when nobody marked
 * any, which is every card made before 15/12/2026.
 *
 * Without it, «photographed from different angles» leaves the model to guess
 * which picture is the back, and a back guessed wrong is worn on the front.
 */
export function referenceSides(
  photos: readonly { position: number; lado: ProductSide | null }[],
): string | null {
  const parts = photos.flatMap((photo) =>
    photo.lado ? [`reference image ${photo.position} shows its ${SIDE_WORDS[photo.lado]}`] : [],
  );

  if (parts.length === 0) return null;

  const last = parts[parts.length - 1];

  return `Of this product, ${parts.length === 1 ? last : `${parts.slice(0, -1).join(", ")} and ${last}`}`;
}

/**
 * The clause that turns several photos into one object.
 *
 * Without it, three photos of a bikini carrying three independent "reproduce the
 * exact product shown in reference image N" clauses tell the model there are
 * three products — and it will happily put three of them in the frame, or blend
 * them into a fourth. Naming the images as one subject *before* insisting on
 * fidelity is what makes the insistence mean what it should.
 *
 * Null for a single image: there is nothing there to unify, and a sentence that
 * explains an absent problem is a sentence that invents one.
 */
export function referenceUnity(positions: readonly number[]): string | null {
  if (positions.length < 2) return null;

  return (
    `Reference ${positionPhrase(positions)} are the same single object ` +
    `photographed from different angles — show it once, not several times`
  );
}
