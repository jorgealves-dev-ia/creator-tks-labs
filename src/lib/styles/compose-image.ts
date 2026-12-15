import "server-only";

import { estiloOption } from "@/lib/character-sheet/dictionary";
import { positionPhrase } from "@/lib/generation/references";
import type { StylePiece } from "@/lib/styles/compose-video";
import { isPhotographicVisual, STYLE_MENU, type ImageStyleChoice } from "@/lib/styles/menu";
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
  estilo: string;
  /** The scene the style directs, in the order it is read. */
  quadro: StylePiece[];
  /** How the products on the wires enter the picture. Null without a product. */
  produto: string | null;
  travas: string[];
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

  if (input.poseHeard) {
    paused.push("enquadramento");
    if (choice.angle) paused.push("angulo");
  } else {
    quadro.push({
      campo: "enquadramento",
      chave: choice.key,
      origem: "pessoa",
      frase: recipe.framing,
    });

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

  if (input.scenarioHeard) {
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

  if (menu.showsBody) {
    if (input.hasIdentity) {
      if (choice.body) paused.push("corpo");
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
      recipe.lock,
      ...(input.hasCharacter ? [] : [catalogue.imageLocks.single]),
      catalogue.imageLocks.clean,
    ],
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
