import "server-only";

import { estiloOption } from "@/lib/character-sheet/dictionary";
import { positionPhrase } from "@/lib/generation/references";
import type { StylePiece } from "@/lib/styles/compose-video";
import { isPhotographicVisual, STYLE_MENU, type ImageStyleChoice } from "@/lib/styles/menu";
import {
  needsPlainFootwear,
  resolveFrame,
  resolveMirror,
  seenFromBehind,
  type Outfit,
} from "@/lib/styles/outfit";
import { STYLE_RECIPES, type StyleCatalogue } from "@/lib/styles/recipes";

/**
 * The starting frame, composed from a style — docs/plano-estilos-video.md §4.4.
 *
 *   framing → scenario → body → finish   (the scene, before the person's words)
 *   product use → locks                  (after the references they point at)
 *
 * Pure, like the compiler that calls it. It decides *phrases*; where they stand
 * in the request, and the numbers of the references, belong to buildCanvasPrompt.
 *
 * ---------------------------------------------------------------------------
 * Who stands down, and for whom
 * ---------------------------------------------------------------------------
 *
 * The rule the compiler already applies to the camera angle — the more specific
 * instruction replaces the more general one, mechanically, and the fact that it
 * did is recorded — decides four more cases here:
 *
 *   a Pose card is heard      → the style's framing and angle stand down
 *   a Cenário card is heard   → the style's setting stands down
 *   an identity is in the call → the body question stands down: the sheet answers
 *   the Visual is a drawing   → the finish stands down: it describes a photograph
 */

export type ImageRecipeAudit = {
  versao: string;
  captura?: "selfie" | "fixa";
  segundo_espelho?: boolean;
  composicao?: import("./commercial-mode").FittingView;
  origem_composicao?: import("./commercial-mode").CommercialPlan["source"];
  texto_complementar?: boolean;
  estilo: string;
  /** The scene the style directs, in the order it is read. */
  quadro: StylePiece[];
  /** How the products on the wires enter the picture. Null without a product. */
  produto: string | null;
  travas: string[];
  /**
   * The mirror of this picture (E5b): «com» reflects the back of the outfit from
   * its photo. The video reads it — it is the only way the clip knows whether the
   * back can be seen in its first frame. Null: nothing was said about one.
   */
  espelho: "com" | "sem" | null;
  /** Present only when the picture was taken from behind (E5c). */
  vista?: "costas";
  /** What was there and did not enter, by field. */
  em_pausa: string[];
};

export type ComposeImageInput = {
  choice: ImageStyleChoice;
  /** The person wrote a scene: the style's own setting becomes a suggestion. */
  hasSceneText: boolean;
  /** A mention was resolved, or a Character Sheet card is heard. */
  hasIdentity: boolean;
  /** A mention was resolved — the compiler already states «one single photograph». */
  hasCharacter: boolean;
  poseHeard: boolean;
  scenarioHeard: boolean;
  /** The rendering style of rule 11, already resolved. */
  visualKey: string;
  /** One entry per PRODUCT (not per photo), with the positions it occupies. */
  productPositions: readonly (readonly number[])[];
  /** Where the photos of the products' backs are, when there are any. */
  backPositions: readonly number[];
  /** What the products are: a shoe among them, every back photographed. */
  outfit: Outfit;
  /**
   * The front of this same scene is wired in (E5c): it already answers who she
   * is, what she wears on her feet and where she is.
   */
  frontHeard?: boolean;
};


export function composeImageRecipe(
  input: ComposeImageInput,
  catalogue: StyleCatalogue = STYLE_RECIPES,
): ImageRecipeAudit {
  const { choice } = input;
  const menu = STYLE_MENU[choice.key];
  const recipe = catalogue.styles[choice.key].image;
  const quadro: StylePiece[] = [];
  const paused: string[] = [];
  const locks: string[] = [];

  /**
   * What the engine decides by itself gives way to what the person wrote: «na
   * praia», «descalça» or «com um espelho ao lado» must win over a detail nobody
   * chose. What was marked does not.
   */
  const unlessDirected = (frase: string) =>
    input.hasSceneText ? `Unless the direction below says otherwise, ${frase}` : frase;

  const frame = resolveFrame(choice, input.outfit);
  const fromBehind = seenFromBehind(choice, input.poseHeard);
  const frontHeard = input.frontHeard === true;

  if (input.poseHeard) {
    paused.push("enquadramento");
    if (choice.frame) paused.push("corte");
    if (choice.angle) paused.push("angulo");
  } else {
    quadro.push({
      campo: "enquadramento",
      chave: choice.key,
      origem: "pessoa",
      frase: fromBehind ? catalogue.backView.framing : recipe.framing,
    });

    // Without a photo of the back there is nothing to point at — and the server
    // refuses that request before it gets here.
    if (fromBehind && input.backPositions.length > 0) {
      locks.push(
        catalogue.backView.lock.replaceAll("{refs}", positionPhrase(input.backPositions)),
      );
    }

    if (frame) {
      quadro.push({
        campo: "corte",
        chave: frame,
        origem: choice.frame ? "pessoa" : "estilo",
        frase: catalogue.frames[frame].framing,
      });
      locks.push(catalogue.frames[frame].lock);
    }

    // Only when the person chose: the framing already says where the camera is.
    if (choice.angle) {
      quadro.push({
        campo: "angulo",
        chave: choice.angle,
        origem: "pessoa",
        frase: catalogue.angles[choice.angle],
      });
    }
  }

  if (input.scenarioHeard || frontHeard) {
    paused.push("cenario");
  } else if (choice.scenario) {
    quadro.push({
      campo: "cenario",
      chave: choice.scenario,
      origem: "pessoa",
      frase: `The setting is ${catalogue.scenarios[choice.scenario]}`,
    });
  } else {
    quadro.push({
      campo: "cenario",
      chave: null,
      origem: "estilo",
      // "Na praia" written in the field must win over a setting nobody chose.
      frase: input.hasSceneText
        ? `Unless the direction below says otherwise, the setting is ${recipe.scenario}`
        : `The setting is ${recipe.scenario}`,
    });
  }

  const mirror = resolveMirror({
    choice,
    outfit: input.outfit,
    scenarioHeard: input.scenarioHeard,
  });

  // Asked for, and there is no photo of the back to reflect.
  if (choice.mirror === "com" && mirror !== "com") paused.push("espelho");

  if (mirror) {
    const frase = mirror === "com" ? catalogue.mirror.present : catalogue.mirror.absent;
    const chosen = choice.mirror === mirror;

    quadro.push({
      campo: "espelho",
      chave: mirror,
      origem: chosen ? "pessoa" : "estilo",
      frase: chosen ? frase : unlessDirected(frase),
    });

    if (mirror === "com") {
      locks.push(
        catalogue.mirror.reflection.replaceAll("{refs}", positionPhrase(input.backPositions)),
      );
    }
  }

  // Feet in the picture and no shoe among the products: something plain, said out
  // loud, instead of whatever the model would invent.
  if (!input.poseHeard && !frontHeard && needsPlainFootwear(choice, input.outfit)) {
    quadro.push({
      campo: "calcado",
      chave: null,
      origem: "estilo",
      frase: unlessDirected(catalogue.plainFootwear),
    });
  }

  if (menu.showsBody) {
    if (input.hasIdentity || frontHeard) {
      if (choice.body) paused.push("corpo");
      // The sheet answers the body, never the age (18/12/2026). The adult sentence
      // lived inside the body one, so wiring a character took it out of the
      // request — measured on the baby doll refusal of that day.
      quadro.push({ campo: "adulto", chave: null, origem: "estilo", frase: catalogue.adult });
    } else {
      quadro.push({
        campo: "corpo",
        chave: choice.body,
        origem: choice.body ? "pessoa" : "estilo",
        frase: choice.body ? catalogue.bodies[choice.body] : catalogue.bodyDefault,
      });
    }
  }

  const finish = choice.finish ?? menu.finish;

  if (isPhotographicVisual(estiloOption(input.visualKey).key)) {
    quadro.push({
      campo: "acabamento",
      chave: finish,
      origem: choice.finish ? "pessoa" : "estilo",
      frase: catalogue.finishes[finish].image,
    });
  } else {
    paused.push("acabamento");
  }

  const use = catalogue.productUse[recipe.productUse];
  const products = input.productPositions;

  return {
    versao: catalogue.version,
    estilo: choice.key,
    quadro,
    produto:
      products.length === 0
        ? null
        : (products.length === 1 ? use.one : use.many).replaceAll(
            "{refs}",
            positionPhrase(products.flat()),
          ),
    travas: [
      ...(products.length === 0
        ? []
        : [catalogue.productOnly.replaceAll("{refs}", positionPhrase(products.flat()))]),
      ...locks,
      recipe.lock,
      ...(input.hasCharacter ? [] : [catalogue.imageLocks.single]),
      catalogue.imageLocks.clean,
    ],
    espelho: mirror,
    ...(fromBehind ? { vista: "costas" as const } : {}),
    em_pausa: paused,
  };
}

/**
 * What the attached character sheet is for when the face is out of frame.
 *
 * The usual anchor orders the model to match the FACE, twice. In a picture whose
 * last lock says "no face anywhere", that is two orders pulling in opposite
 * directions — and the one about the face is the one models obey.
 */
export function hiddenFaceAnchor(catalogue: StyleCatalogue = STYLE_RECIPES): string {
  return catalogue.hiddenFaceAnchor;
}
