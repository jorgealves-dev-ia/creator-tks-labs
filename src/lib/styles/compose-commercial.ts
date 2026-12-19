import "server-only";

import { positionPhrase } from "@/lib/generation/references";
import type { ImageRecipeAudit } from "@/lib/styles/compose-image";
import { fittingCapture, type CommercialMode, type CommercialPlan, type FittingView } from "@/lib/styles/commercial-mode";

const directions: Record<FittingView, string> = {
  frente: "Front-facing selfie in a single fitting-room mirror. One phone fully covers the face. Frame the entire garment from the front. Keep the background free of mirrors and show only the front view",
  frente_fixa: "Front view with the face visible, hands free and the full garment in frame",
  espelhos: "Front-facing fitting-room mirror selfie. One phone fully covers the face. Show the entire garment from the front. An angled second mirror behind the model shows the back of the same garment. Match the same instant, stance, hair, arm and phone positions in perspective, respecting occlusion",
  costas: "Photograph the full garment directly from behind. The model faces away from the camera, face out of sight",
  lado: "Show the garment in profile from the referenced side. Keep the face outside the frame",
  tres_quartos: "Show the garment from a front three-quarter angle to reveal its drape. Keep the face outside the frame",
  detalhe: "Close-up of the requested garment detail or a clearly visible construction detail as worn. Keep the face outside the frame",
};

/**
 * Image-only recipe. A mirror selfie is not a rear-view mirror: the old video
 * continuation must never treat this as photographic evidence of the back.
 * The role map is computed from the same ordered assets as the provider call.
 *
 * «Presented in a neutral, professional way» is the owner's own words (18/12/2026):
 * the prompt that passed with the baby doll ended with «apresentação neutra e
 * profissional da roupa». Taken from the request that worked, not invented.
 */
export function commercialRecipe(mode: CommercialMode, plan: CommercialPlan, hasText = false): ImageRecipeAudit {
  const catalog = mode === "catalogo_produto";
  const { products, identities, scenes, poses } = plan;
  const view = plan.view;
  const capture = view ? fittingCapture(view) : null;
  const framing = catalog
    ? "One clean catalog photo of the complete product alone, without people, hands or mannequins"
    : `Commercial apparel photograph of one adult virtual model in a natural pose, presented in a neutral, professional way. ${directions[view ?? "frente"]}`;
  const clauses = [
    framing,
    plan.continuity.length
      ? `Use ${positionPhrase(plan.continuity)} as the original front photograph. Keep the same adult avatar, hairstyle, proportions, garment length, room, lighting, camera position, scale and crop. Turn only the person 180 degrees in place with feet grounded. Reconstruct the back from the rear product reference. If holding a phone, keep it in front of the torso, occluded from this angle. Show only the rear view`
      : "",
    capture === "fixa" && !plan.continuity.length ? "Stationary camera on a tripod, hands free, no phone or mirror in the shot" : "",
    view === "frente" ? "Use any rear or side product references for construction details only, outside the picture" : "",
    identities.length
      ? `Use ${positionPhrase(identities)} for the same avatar's ${view === "frente_fixa" ? "face, " : ""}build, proportions, skin tone and hair only`
      : "",
    plan.continuity.length ? "" : scenes.length ? `Use ${positionPhrase(scenes)} only for the setting` : !catalog && hasText ? "" : "Simple neutral background",
    poses.length ? `Use ${positionPhrase(poses)} for stance only` : "",
    plan.continuity.length ? "Realistic textures and natural proportions" : "Soft even light, realistic surface textures and natural proportions",
  ];
  const item = catalog ? "Present the product" : "Dress the model in the referenced clothing";
  return {
    versao: catalog ? "commercial-1" : "commercial-3",
    ...(capture ? { captura: capture, segundo_espelho: view === "espelhos" } : {}),
    ...(view ? { composicao: view, origem_composicao: plan.source, texto_complementar: hasText } : {}),
    estilo: mode,
    quadro: clauses.filter(Boolean).map((frase, index) => ({
      campo: index === 0 ? "enquadramento" : "direcao",
      chave: index === 0 ? mode : null,
      origem: "estilo",
      frase,
    })),
    produto: `${item} shown in ${positionPhrase(products)}. Copy only the product, never the seller's model or layout. Preserve color, cut, fabric, trims and visible details`,
    travas: view === "espelhos"
      ? ["One photograph with one model and her rear reflection only. No collage, captions or additional people"]
      : catalog ? ["One photo, no collage, captions or extra reflections"]
      : ["One photograph, one view of one person only. No collage, captions or additional reflections"],
    espelho: null,
    em_pausa: [],
  };
}
