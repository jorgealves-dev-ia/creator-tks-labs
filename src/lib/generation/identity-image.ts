/**
 * The right image of the character for each shot — P5b, docs/plano-provador-virtual.md §8.3.
 *
 * A character keeps a few images with a role (the full sheet, a body from the
 * front, the back) and her looks («visuais»). One generation sends **one** of
 * them, chosen by what the picture shows: the face when the face is in frame,
 * the body when it is not, the back when the camera is behind her. Never a pile:
 * the guide that came with the owner's sheets says to start from one picture so
 * the model neither copies a grid nor puts two people in the scene, and the
 * refusals of 18/12 came from asking for a face the picture did not show.
 *
 * Pure, and the **only** place the choice is made: the server builds the
 * request with it and the block draws image 1 with it, so the strip and the
 * bill can never disagree about which picture went.
 *
 * With no look chosen and the face in frame, the answer is the full sheet —
 * exactly what every generation sent before this file existed.
 */
import type { CharacterSheet } from "@/lib/character-sheet/schema";
import { findMentions, sceneWithoutMentions } from "@/lib/generation/mentions";
import { fittingDirection, readCommercialMode, readFittingView, type FittingView, type CommercialMode } from "@/lib/styles/commercial-mode";
import { readImageStyle, STYLE_MENU, type ImageStyleChoice } from "@/lib/styles/menu";
import { seenFromBehind } from "@/lib/styles/outfit";

/** What the picture shows of the person. */
export type IdentityShot = "rosto" | "sem_rosto" | "costas";

/** Which of the character's images went — recorded as `structure.identidade_imagem`. */
export type IdentitySource =
  | "folha_completa"
  | "turnaround_frente"
  | "turnaround_costas"
  | "visual.rosto"
  | "visual.corpo";

export type IdentityImage = {
  assetId: string | null;
  source: IdentitySource | null;
  /** The key of the look asked for, even when its body fell back to the base. */
  visual: string | null;
  /** A look was asked for a faceless shot and it has no body picture: the base body went. */
  bodyFromBase: boolean;
};

/**
 * The same question the compiler's `hidesFace` answers, over the same inputs:
 * `identityShot(...) !== "rosto"` exactly when the request keeps the face out.
 */
export function identityShot(input: {
  commercial: CommercialMode | null;
  fittingView?: FittingView | null;
  scene?: string;
  style: ImageStyleChoice | null;
  poseHeard: boolean;
}): IdentityShot {
  if (input.commercial === "provador_virtual") {
    const { view } = fittingDirection(input.fittingView ?? null, input.scene ?? "");
    if (view === "costas") return "costas";
    if (view === "frente_fixa") return "rosto";
  }
  if (input.commercial) return "sem_rosto";
  if (!input.style) return "rosto";
  if (seenFromBehind(input.style, input.poseHeard)) return "costas";
  return STYLE_MENU[input.style.key].showsFace ? "rosto" : "sem_rosto";
}

/** A generator block's own data, read the way the block itself reads it. */
export function blockIdentity(data: Record<string, unknown>, prompt = ""): { shot: IdentityShot; visual: string | null } {
  const commercial = readCommercialMode(data.commercial);
  const style = commercial ? null : readImageStyle(data.style);
  const references = Array.isArray(data.references) ? data.references : [];
  const poseHeard = data.referencesEnabled === true && references.some(
    (reference: unknown) =>
      typeof reference === "object" && reference !== null && (reference as { papel?: unknown }).papel === "pose",
  );
  return {
    shot: identityShot({
      commercial, style, poseHeard,
      fittingView: readFittingView(data.fittingView),
      scene: sceneWithoutMentions(prompt, findMentions(prompt)),
    }),
    visual: typeof data.visual === "string" && data.visual !== "" ? data.visual : null,
  };
}

const none: IdentityImage = { assetId: null, source: null, visual: null, bodyFromBase: false };

/**
 * The image for this shot, or `null` when the look asked for does not exist in
 * this version — the server refuses that before the balance is read.
 *
 * | shot      | no look                      | with a look                                   |
 * |-----------|------------------------------|-----------------------------------------------|
 * | rosto     | folha completa               | the look's face                               |
 * | sem_rosto | Frente → folha               | the look's body → Frente → folha              |
 * | costas    | Costas → Frente → folha      | Costas → the look's body → Frente → folha     |
 */
export function identityImageFor(
  sheet: Pick<CharacterSheet, "imagens_canonicas" | "visuais">,
  shot: IdentityShot,
  visualKey: string | null,
): IdentityImage | null {
  const look = visualKey ? sheet.visuais.find((entry) => entry.chave === visualKey) : null;
  if (visualKey && !look) return null;

  const slots = sheet.imagens_canonicas;
  const visual = look?.chave ?? null;
  const pick = (assetId: string, source: IdentitySource, bodyFromBase = false): IdentityImage =>
    ({ assetId, source, visual, bodyFromBase });

  if (shot === "rosto") {
    if (look) return pick(look.rosto, "visual.rosto");
    return slots.folha_completa ? pick(slots.folha_completa, "folha_completa") : { ...none, visual };
  }

  if (shot === "costas" && slots.turnaround_costas) {
    return pick(slots.turnaround_costas, "turnaround_costas");
  }
  if (look?.corpo) return pick(look.corpo, "visual.corpo");
  const fromBase = Boolean(look);
  if (slots.turnaround_frente) return pick(slots.turnaround_frente, "turnaround_frente", fromBase);
  if (slots.folha_completa) return pick(slots.folha_completa, "folha_completa", fromBase);
  return { ...none, visual };
}
