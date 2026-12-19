import "server-only";

import { positionPhrase } from "@/lib/generation/references";
import type { ImageRecipeAudit } from "@/lib/styles/compose-image";
import type { CommercialMode, CommercialPlan } from "@/lib/styles/commercial-mode";

/**
 * Image-only recipe. A mirror selfie is not a rear-view mirror: the old video
 * continuation must never treat this as photographic evidence of the back.
 * The role map is computed from the same ordered assets as the provider call.
 *
 * «Presented in a neutral, professional way» is the owner's own words (18/12/2026):
 * the prompt that passed with the baby doll ended with «apresentação neutra e
 * profissional da roupa». Taken from the request that worked, not invented.
 */
export function commercialRecipe(mode: CommercialMode, plan: CommercialPlan): ImageRecipeAudit {
  const catalog = mode === "catalogo_produto";
  const { products, identities, scenes, poses } = plan;
  const framing = catalog
    ? "One clean catalog photo of the complete product alone, without people, hands or mannequins"
    : "One adult virtual model taking a front-facing fitting-room mirror selfie. A single phone fully covers the face. Show the whole garment in a natural standing pose, presented in a neutral, professional way";
  const clauses = [
    framing,
    identities.length
      ? `Use ${positionPhrase(identities)} for the same avatar's build, proportions, skin tone and hair only`
      : "",
    scenes.length ? `Use ${positionPhrase(scenes)} only for the setting` : "Simple neutral background",
    poses.length ? `Use ${positionPhrase(poses)} for stance only` : "",
    "Soft even light, realistic surface textures and natural proportions",
  ];
  const subject = catalog ? "Present" : "Dress the avatar in";
  return {
    versao: "commercial-1",
    estilo: mode,
    quadro: clauses.filter(Boolean).map((frase, index) => ({
      campo: index === 0 ? "enquadramento" : "direcao",
      chave: index === 0 ? mode : null,
      origem: "estilo",
      frase,
    })),
    produto: `${subject} the product shown in ${positionPhrase(products)}. Copy only the product, never the seller's model or layout. Preserve color, cut, fabric, trims and visible details`,
    travas: ["One photo, no collage, captions or extra reflections"],
    espelho: null,
    em_pausa: [],
  };
}
