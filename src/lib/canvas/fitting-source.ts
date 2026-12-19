import { z } from "zod";
import { FITTING_VIEWS } from "@/lib/styles/commercial-mode";

// Only the generation's public choices and photo identifiers leave the server.
const snapshot = z.object({
  result_asset_id: z.uuid(),
  model_id: z.uuid(),
  params: z.object({ commercial: z.literal("provador_virtual"), preset_id: z.string(), image_size: z.string() }),
  prompt_compiled: z.object({ structure: z.object({
    receita: z.object({ composicao: z.enum(FITTING_VIEWS) }),
    visual: z.string().nullish(),
    personagem: z.object({ handle: z.string(), versao: z.number().int().positive() }).nullable(),
    referencias: z.array(z.object({ asset_id: z.uuid(), tipo: z.string().nullable(), papel: z.string().nullish(), origem: z.string().optional(), lado: z.string().nullish() })),
  }) }),
});

export function fittingSource(row: unknown) {
  const parsed = snapshot.safeParse(row);
  if (!parsed.success) return null;
  const { result_asset_id, model_id, params, prompt_compiled } = parsed.data;
  const { receita, visual, personagem, referencias } = prompt_compiled.structure;
  return {
    assetId: result_asset_id,
    view: receita.composicao,
    frontAssetId: receita.composicao === "costas"
      ? referencias.find(r => r.papel === "frente" && r.origem === "resultado")?.asset_id ?? null
      : null,
    visual: visual ?? null,
    prompt: personagem ? `@${personagem.handle}@v${personagem.versao}` : "",
    modelId: model_id,
    presetId: params.preset_id,
    imageSize: params.image_size,
    products: referencias.filter(r => r.tipo === "produto" || r.tipo === "roupa")
      .map(r => ({ assetId: r.asset_id, side: r.lado ?? null })),
  };
}

export type FittingSource = NonNullable<ReturnType<typeof fittingSource>>;
