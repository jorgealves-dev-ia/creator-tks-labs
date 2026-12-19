/** Image direction only. No implicit change to a saved video style. */
export const COMMERCIAL_MODES = ["provador_virtual", "catalogo_produto"] as const;
export type CommercialMode = (typeof COMMERCIAL_MODES)[number];

export function readCommercialMode(value: unknown): CommercialMode | null {
  return COMMERCIAL_MODES.find((mode) => mode === value) ?? null;
}

type Photo = {
  assetId: string;
  kind: string | null;
  papel?: string | null;
  inputType?: string | null;
};

export type CommercialPlan = {
  issue: "product" | "identity" | "catalog" | "conflict" | null;
  products: number[];
  identities: number[];
  scenes: number[];
  poses: number[];
};

/**
 * Plan from explicit wires only, without looking at anyone's appearance.
 * Numbers follow buildCanvasPrompt, including deduplication of the @ anchor.
 * A Product card's untagged views are still product photos.
 */
export function commercialPlan({
  mode, references, hasMention, anchorId,
}: {
  mode: CommercialMode;
  references: readonly Photo[];
  hasMention: boolean;
  anchorId: string | null;
}): CommercialPlan {
  const catalog = mode === "catalogo_produto";
  const plan: CommercialPlan = {
    issue: null, products: [], identities: anchorId ? [1] : [], scenes: [], poses: [],
  };
  const loose: number[] = [];
  const seen = new Set<string>();
  let index = anchorId ? 1 : 0;
  let conflict = false;
  for (const ref of references) {
    const product = ref.kind === "produto" || ref.kind === "roupa" || ref.inputType === "input-product";
    const scene = ref.papel === "cenario" || ref.kind === "cenario";
    const pose = ref.papel === "pose" || ref.kind === "pose";
    const sheet = ref.papel === "folha";
    if ([product, scene, pose, sheet].filter(Boolean).length > 1 || ref.kind === "estilo_visual") {
      conflict = true;
    }
    if (ref.assetId === anchorId) {
      if (product || scene || pose) conflict = true;
      continue;
    }
    if (seen.has(ref.assetId)) conflict = true;
    seen.add(ref.assetId);
    index++;
    if (product) plan.products.push(index);
    else if (scene) plan.scenes.push(index);
    else if (pose) plan.poses.push(index);
    else if (sheet) plan.identities.push(index);
    else loose.push(index);
  }

  if (catalog) {
    if (hasMention || plan.identities.length || plan.poses.length || (plan.products.length && loose.length)) {
      plan.issue = "catalog";
    } else {
      plan.products.push(...loose);
    }
  } else {
    if (loose.length && (hasMention || plan.identities.length)) conflict = true;
    if (hasMention && plan.identities.length > (anchorId ? 1 : 0)) conflict = true;
    plan.identities.push(...loose);
  }
  if (!plan.issue && conflict) plan.issue = "conflict";
  if (!plan.issue && !plan.products.length) plan.issue = "product";
  if (!plan.issue && !catalog && !hasMention && !plan.identities.length) plan.issue = "identity";
  return plan;
}
