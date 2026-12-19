/** Image direction only. No implicit change to a saved video style. */
export const COMMERCIAL_MODES = ["provador_virtual", "catalogo_produto"] as const;
export type CommercialMode = (typeof COMMERCIAL_MODES)[number];

export function readCommercialMode(value: unknown): CommercialMode | null {
  return COMMERCIAL_MODES.find((mode) => mode === value) ?? null;
}

export const FIXED_VIEWS = ["frente_fixa", "costas", "lado", "tres_quartos", "detalhe"] as const;
export const FITTING_VIEWS = ["frente", "espelhos", ...FIXED_VIEWS] as const;
export type FittingView = (typeof FITTING_VIEWS)[number];

export function readFittingView(value: unknown): FittingView | null {
  return FITTING_VIEWS.find((view) => view === value) ?? null;
}

export function fittingCapture(view: FittingView) {
  return view === "frente" || view === "espelhos" ? "selfie" : "fixa";
}

// P6.2: photos supply evidence only. An extra mirror requires an explicit
// selection. Never infer it from "frente e costas" in a product description.
export function fittingDirection(view: FittingView | null, scene: string) {
  const text = scene.trim().toLowerCase().replace(/[.!?]+$/, "").trim();
  const requested: FittingView | null =
    /^(?:de costas|vista traseira)$/.test(text) ? "costas"
    : /^(?:de frente|selfie frontal)$/.test(text) ? "frente"
    : /^(?:câmera fixa|camera fixa)(?: de frente)?$/.test(text) ? "frente_fixa"
    : /^(?:de lado|de perfil|vista lateral)$/.test(text) ? "lado"
    : /^(?:mostrando (?:os? )?)?(?:detalhes?|close)\b/.test(text) ? "detalhe" : null;
  const selected = view ?? requested ?? "frente";
  const source = view ? "ajuste" : requested ? "texto" : "auto";
  const noMirror = /\bsem (?:um |o )?(?:segundo espelho|espelho (?:atrás|atras|secundário))\b/.test(text);
  const wantsMirror = !noMirror && /\bespelho (?:atrás|atras|secundário)|segundo espelho/.test(text);
  const incompatible = requested && view && requested !== view &&
    !(requested === "frente" && (view === "espelhos" || (view === "frente_fixa" && text === "de frente")));
  const issue = incompatible || (noMirror && selected === "espelhos") ? "direction"
    : wantsMirror && selected !== "espelhos" ? "mirror"
    : selected !== "espelhos" && /^(?:de )?frente e (?:de )?costas$/.test(text) ? "views"
    : null;
  return { view: selected, source, issue } as const;
}

type Photo = {
  origem?: string;
  expectedProduct?: readonly {assetId: string; side: string | null}[];
  lado?: string | null;
  groupId?: string | null;
  grupoId?: string | null;
  assetId: string;
  kind: string | null;
  papel?: string | null;
  inputType?: string | null;
};

export type CommercialPlan = {
  view: FittingView | null;
  source: "auto" | "texto" | "ajuste" | null;
  issue: "changedProduct" | "mirror" | "views" | "back" | "pair" | "side" | "front" | "direction" | "product" | "identity" | "catalog" | "conflict" | null;
  continuity: number[];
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
  mode, references, hasMention, anchorId, view = null, scene = "",
}: {
  mode: CommercialMode;
  view?: FittingView | null;
  scene?: string;
  references: readonly Photo[];
  hasMention: boolean;
  anchorId: string | null;
}): CommercialPlan {
  const catalog = mode === "catalogo_produto";
  const plan: CommercialPlan = {
    view: null, source: null, issue: null, continuity: [], products: [], identities: anchorId ? [1] : [], scenes: [], poses: [],
  };
  const photos: Photo[] = [];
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
    if (ref.inputType === "fitting-front") {
      if (catalog || view !== "costas" || ref.origem !== "resultado" || ref.kind || ref.papel ||
          plan.continuity.length || ref.lado) conflict = true;
      plan.continuity.push(index);
    } else if (product) {
      photos.push(ref);
      plan.products.push(index);
    }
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
  if (!plan.issue && !catalog && !hasMention && !plan.identities.length && !plan.continuity.length) plan.issue = "identity";
  if (catalog || plan.issue) return plan;

  const frozen = references.find(r => r.inputType === "fitting-front")?.expectedProduct;
  if (plan.continuity.length && (!Array.isArray(frozen) || frozen.length !== photos.length ||
      !frozen.every(p => photos.some(r => r.assetId === p.assetId && (r.lado ?? null) === p.side)))) {
    plan.issue = "changedProduct";
    return plan;
  }

  // Never combine different products into a front/back pair.
  const groups = new Map<string, Set<string>>();
  const sides = new Set<string>();
  for (const photo of photos) {
    if (!photo.lado) continue;
    const key = photo.groupId ?? photo.grupoId ?? photo.assetId;
    const group = groups.get(key) ?? new Set<string>();
    group.add(photo.lado);
    groups.set(key, group);
    sides.add(photo.lado);
  }
  const pair = [...groups.values()].some((group) => group.has("frente") && group.has("costas"));
  const front = sides.has("frente");
  const back = sides.has("costas");
  const side = sides.has("lado");
  const direction = fittingDirection(view, scene);
  plan.view = direction.view;
  plan.source = direction.source;
  if (direction.issue) plan.issue = direction.issue;
  else if (plan.view === "espelhos" && !pair) plan.issue = "pair";
  else if (plan.view === "costas" && !back) plan.issue = "back";
  else if (plan.view === "lado" && !side) plan.issue = "side";
  else if ((plan.view === "frente" || plan.view === "frente_fixa" || plan.view === "tres_quartos") && sides.size && !front) plan.issue = "front";
  return plan;
}
