import {
  ANGULO_CAMERA,
  estiloOption,
  EXPRESSAO,
  findOption,
  ILUMINACAO,
  PRONOUN_BY_GENERO,
  type GeneroApresentacao,
  type SheetOption,
} from "@/lib/character-sheet/dictionary";
import type { CharacterSheet } from "@/lib/character-sheet/schema";
import {
  positionPhrase,
  referenceDescription,
  referenceFidelity,
  referenceRoleClause,
  referenceSides,
  referenceSubject,
  referenceUnity,
  type ReferenceKind,
  type ReferenceOrigin,
  type ReferenceRole,
} from "@/lib/generation/references";
import { compilePrompt, type CenaPadraoKey, type CompiledPrompt } from "@/lib/prompt/compile";
import {
  composeImageRecipe,
  hiddenFaceAnchor,
  type ImageRecipeAudit,
} from "@/lib/styles/compose-image";
import type { ProductSide } from "@/lib/canvas/product-sides";
import { commercialPlan, type FittingView, type CommercialMode } from "@/lib/styles/commercial-mode";
import { productContext } from "@/lib/product-reading/product-context";
import { commercialRecipe } from "@/lib/styles/compose-commercial";
import { STYLE_MENU, type ImageStyleChoice } from "@/lib/styles/menu";
import { isFrontView, outfitOf, seenFromBehind } from "@/lib/styles/outfit";

/**
 * The canvas compilation — §6 of docs/nodes-geracao.md.
 *
 * This is where the `@` is finally spent. The identity block comes from the same
 * pure compiler the editor previews and the canonical sheet uses; what this file
 * adds is everything a *scene* needs and a character sheet has no opinion about:
 * the user's own direction, the images attached to the node, and the order the
 * whole thing is read in.
 *
 * Still pure — no network, no clock. The Portuguese arrives already translated
 * (the action does that before calling here), for the same reason the sheet's
 * free text arrives already translated: a compiler that could go and fetch words
 * is a compiler whose output depends on the day it ran.
 *
 * ---------------------------------------------------------------------------
 * The director rule, and the reason it matters more than it looks
 * ---------------------------------------------------------------------------
 *
 * When the user writes a prompt, the sheet's layer-2 defaults stand down: pose,
 * expression, background, light, framing — and the canonical outfit.
 *
 * That last one is not a detail. The canonical outfit is swimwear, and it exists
 * for exactly one purpose: letting a reference sheet show silhouette and
 * proportion honestly. Letting it survive into "@luna serving coffee in a café"
 * would put a bikini in a café, having been asked for by nobody. So the rule is
 * mechanical rather than clever: text in the prompt means the user is directing,
 * and a director's scene replaces the sheet's, whole.
 *
 * The mirror case is just as deliberate. An empty prompt with a mention means
 * "show me her, as she is" — so the outfit and the default scene do come in, and
 * the interface says so before the click, because a canonical outfit nobody
 * expected is a surprise that costs Sparks.
 *
 * **And a chosen style is a director too** (decision of 15/12/2026, invariant 13).
 * «Provador», marked with no text at all, says where the camera is, where she is
 * and what she is doing — so the sheet's scene and the canonical outfit stand down
 * exactly as they do for a written scene. What makes a scene directed is that
 * somebody directed it, by a sentence or by a choice.
 *
 * Style never stands down either way (compilation rule 11). The node chooses
 * *which* style; nothing may leave a generation without one.
 */

// ---------------------------------------------------------------------------
// What comes in
// ---------------------------------------------------------------------------

export type CanvasReferenceInput = {
  assetId: string;
  kind: ReferenceKind | null;
  /** What the user typed about this image, in Portuguese. */
  instrucaoPt: string;
  /** The same sentence in English, translated at generation time. */
  instrucaoEn: string;
  origem: ReferenceOrigin;
  inputType?: string | null;
  expectedProduct?: {assetId: string; side: ProductSide | null}[];
  /**
   * Set when this image arrived with others that count as one thing. Every
   * member carries the same id, and that is what turns them into one
   * instruction instead of N.
   */
  grupoId?: string | null;
  /** What to call the group in the audit trail. Never shown to the model. */
  grupoRotulo?: string | null;
  /** Which specialised input handed it over, when one did. */
  papel?: ReferenceRole | null;
  /** Which side of the product this photo shows, when the card says so (E5b). */
  lado?: ProductSide | null;
  /**
   * Frente 1 · F2 — a product card's own words, already in English. Set by the
   * route on the first photo of a product card, and only there: the compiler
   * glues text, it never decides which text (decisão 3 do dono, 21/09).
   */
  tituloProduto?: { pt: string; en: string } | null;
  descricao?: { pt: string; en: string; origem: ProductTextOrigin } | null;
};

/**
 * Where a product card's English came from: the reading's own (`leitura`), the
 * field translated at generation time (`traducao`), or — with the Descrição
 * empty — the Nome translated (`nome`, resposta 9.2).
 */
export type ProductTextOrigin = "leitura" | "traducao" | "nome";

export type CanvasCharacterInput = {
  handle: string;
  versionNumber: number;
  entityVersionId: string;
  /** The frozen snapshot — never the draft (decision D2). */
  sheet: CharacterSheet;
  /** The complete sheet of that version, when it has one. */
  folhaAssetId: string | null;
};

export type BuildCanvasPromptOptions = {
  personagem: CanvasCharacterInput | null;
  /**
   * The scene as it went to the translator: the user's sentence with the
   * mention replaced by a subject (item 3d), never with a hole where it was.
   */
  cenaPt: string;
  /** The scene in English. Empty only when there was nothing to translate. */
  cenaEn: string;
  /**
   * What the `@` became in that sentence — "@luna" → "ela".
   *
   * Recorded rather than inferred: the compiled Portuguese no longer contains
   * the mention, so without this line nothing downstream can say which words in
   * the scene *were* the character. Null when no mention was spent on a scene
   * (an empty prompt, or no mention at all).
   */
  mencaoSujeito?: { handle: string; sujeito: string; possessivos?: number } | null;
  /** The node's style override; null inherits from the character, then default. */
  estiloKey: string | null;
  /**
   * The node's scene adjustments — rule 4 of §6, exercised with a value for the
   * first time. Null (or an unknown key) means Auto: the prompt and the
   * character decide, exactly as before these existed.
   */
  anguloKey: string | null;
  iluminacaoKey: string | null;
  expressaoKey: string | null;
  referencias: readonly CanvasReferenceInput[];
  /**
   * The asset ids of references that were attached and muted (§5).
   *
   * They contribute nothing to the prompt — that is the point — and they are
   * carried here so the compiled record can say so. `referencias: []` with this
   * list empty means nobody attached anything; `referencias: []` with four ids
   * here means somebody attached four images and deliberately silenced them.
   * The image that comes out is the same in both cases; the reason it came out
   * that way is not, and only one of these two records can explain it.
   */
  referenciasSilenciadas?: readonly string[];
  /**
   * The content style and its adjustments — keys, already validated. Absent or
   * null is the request of always, byte for byte.
   */
  estiloDeConteudo?: ImageStyleChoice | null;
  commercial?: CommercialMode | null;
  fittingView?: FittingView | null;
  sceneWithoutHandle?: string;
};

// ---------------------------------------------------------------------------
// What comes out
// ---------------------------------------------------------------------------

export type CanvasStyleBlock = {
  chave: string;
  frase: string;
  reforco: string;
  /** Which of the three levels of the hierarchy actually answered. */
  origem: "node" | "personagem" | "padrao";
};

/**
 * One scene adjustment the node made, recorded per field — which control was
 * touched, which option it named and the fixed phrase that entered the prompt.
 */
export type CanvasSceneAdjustment = {
  campo: "angulo_camera" | "iluminacao" | "expressao";
  chave: string;
  frase: string;
};

export type CanvasReferenceDirective = {
  /** Its position in the call — the `N` of "reference image N". */
  ordem: number;
  asset_id: string;
  tipo: ReferenceKind | null;
  origem: ReferenceOrigin;
  instrucao_pt: string;
  instrucao_en: string;
  /**
   * The sentence that actually went to the model.
   *
   * Empty on every photo of a product except the first: a product speaks once,
   * naming all of its positions at once. One directive per image is kept so the
   * audit can still answer "what was image 3?", which the group sentence alone
   * could not.
   */
  diretiva_en: string;
  /**
   * The fixed clause that says what may not change about this image. Null for a
   * reference nobody labelled — see references.ts for why, and for the honest
   * expectation this sets — and for the photos of a product that are not the
   * first, whose group already carries it.
   */
  fidelidade_en: string | null;
  /**
   * Set on every member of a group, null otherwise. The `ordens` are all the
   * positions that group occupies, which is what makes "3 fotos, 3 vagas"
   * checkable in the history rather than merely promised.
   *
   * Written as `produto_id` / `produto_nome` until 10/08/2026. Rows already in
   * the database keep those names and are still read — see history.ts, which
   * accepts either and hands one shape to the screen.
   */
  grupo: { grupo_id: string; rotulo: string; ordens: number[] } | null;
  /**
   * The clause that makes several photos one object — only on the first photo of
   * a product with more than one, and null everywhere else.
   */
  unidade_en: string | null;
  /** Which specialised input handed it over, when one did. */
  papel: ReferenceRole | null;
  /** The clause that role earns, on top of the chip's own. Null without a role. */
  papel_en: string | null;
  /**
   * Frente 1 · F2 — the product card's words, by field (invariant 13). Set on
   * the first photo of a product card that had words, null everywhere else —
   * and null on every generation from before 10/12/2026.
   */
  nome_produto_pt?: string;
  nome_produto_en?: string;
  descricao_pt: string | null;
  descricao_en: string | null;
  descricao_origem: ProductTextOrigin | null;
  /** The sentence that went to the model: "Product in reference image 2: …". */
  descricao_frase_en: string | null;
  /**
   * Which side of the product this photo shows, and the sentence that says it —
   * once, on the photo that speaks. Absent when the card marks no side (E5b).
   */
  lado?: ProductSide;
  lados_en?: string;
};

/**
 * §6 rule 3 — the debt this cycle pays off. "With what style and from which
 * references was this image born?" is answerable by field, not by reading prose.
 */
export type CanvasPromptStructure = {
  estilo: CanvasStyleBlock;
  personagem: {
    handle: string;
    versao: number;
    entity_version_id: string;
    folha_asset_id: string | null;
  } | null;
  /** One photograph of one person — stated only when a character is mentioned. */
  foto_unica: string | null;
  identidade: string[];
  /** The sentences that tie the identity text to the attached sheet image. */
  ancora: string[];
  traje_canonico: string | null;
  cena_padrao: string[];
  cena_usuario: { pt: string; en: string } | null;
  /**
   * The subject the mention was replaced by, before translation (item 3d), and
   * how many possessives were rewritten with it (item 3b).
   */
  mencao_sujeito: { handle: string; sujeito: string; possessivos?: number } | null;
  ajustes_cena: CanvasSceneAdjustment[];
  /**
   * De qual ficha esta geração veio — e o que a pessoa dirigiu por cima dela.
   *
   * **Opcional, e o compilador NUNCA o preenche.** Quem o anexa é a rota, depois
   * de compilar, porque esta é procedência e não texto: o compilador é função
   * pura do que vai ao modelo, e uma ficha de cena não muda um caractere do que
   * o modelo lê. Misturar as duas coisas daria ao compilador uma dependência do
   * storyboard que ele não tem e não deve ter.
   *
   * Os dois pedaços viajam separados por causa da D3: `diretiva_pt` é o que a
   * ficha compila e é a **única** metade que a comparação de "desatualizada" lê.
   * Coladas, um ↻ com instrução acenderia o selo sem a ficha ter mudado.
   */
  storyboard?: { ordem: number; diretiva_pt: string; instrucao_pt: string | null } | null;
  referencias: CanvasReferenceDirective[];
  /**
   * What was attached and silenced. Null when the switch was on, which is also
   * what every generation before the switch existed reads as.
   */
  referencias_mudas: { quantidade: number; asset_ids: string[] } | null;
  /**
   * What arrived twice and went once (T1j, 18/12/2026): a card carrying the very
   * sheet the mention already leads with. Null when nothing repeated.
   */
  referencias_repetidas: { quantidade: number; asset_ids: string[] } | null;
  restricoes: string[];
  /**
   * Which half of the director rule ran. Recorded, never inferred later.
   * `estilo_dirige` is a chosen style with no sentence; a sentence beside a style
   * reads as `prompt_dirige`, and `receita` says what the style contributed.
   */
  regra_diretor: "prompt_dirige" | "estilo_dirige" | "padroes_da_personagem";
  /** What the content style said, piece by piece. Absent without a style. */
  receita?: ImageRecipeAudit;
  /**
   * The camera-angle option that was chosen and did **not** enter, because a
   * Pose input was attached and an image of a viewpoint outranks a word for one.
   * Null whenever nothing stood down — which is almost always.
   */
  angulo_em_pausa: string | null;
};

export type CanvasPrompt = {
  /** What goes to the API. */
  text: string;
  structure: CanvasPromptStructure;
  /**
   * The images to send, in exactly this order.
   *
   * Returned rather than assembled by the caller on purpose: the numbers written
   * into the directives above are positions in *this* list, and two pieces of
   * code deciding the same order is how "reference image 2" ends up pointing at
   * image three.
   */
  referenceAssetIds: string[];
  /** Passed through from the identity block, for the honesty scoreboard. */
  compiled: CompiledPrompt | null;
};

// ---------------------------------------------------------------------------
// The compiler
// ---------------------------------------------------------------------------

/** Every layer-2 field. Style is handled by this file, so it is always omitted. */
const ALL_SCENE_KEYS: readonly CenaPadraoKey[] = [
  "estilo_renderizacao",
  "pose",
  "expressao",
  "fundo_canonico",
  "iluminacao",
  "enquadramento",
];

/**
 * What the attached sheet is *for*, said out loud, and then said again as a
 * prohibition.
 *
 * The first sentence names the image; without it the sheet is just another
 * reference. The second exists because naming is not insisting: a model given a
 * face will happily produce a *similar* face, and similar is precisely what this
 * whole product exists to refuse. Same reasoning as the fidelity clauses of
 * references.ts, applied to the one reference that matters most — and with the
 * same honest expectation: this raises the hit rate, it does not guarantee it.
 */
const ANCHOR_INSTRUCTIONS = [
  "Reference image 1 is the character reference sheet of this exact person: " +
    "match the face, hair, body proportions and skin tone to it precisely",
  "Keep the exact same face and features as the character reference sheet",
] as const;

/**
 * One photograph, one person — the clause that answers the grids.
 *
 * Evidence, accumulated rather than assumed: the same configuration produced a
 * *pair* of photos by the pool and a *single* photo on the beach. Nothing in our
 * prompt asked for one picture, so the model was free to fill a tall frame with
 * a collage — and a reference sheet among the inputs is an active invitation to
 * do exactly that, because a sheet is itself a grid of the same person.
 *
 * Only stated when a character is mentioned, which is where the evidence is.
 * `{pronoun}` comes from the sheet's own gender field, through the same table the
 * compiler uses — the neutral "their" when nobody has said.
 */
const SINGLE_PHOTO_INSTRUCTION =
  "This is a single photograph of {pronoun} alone: one person, once, in one " +
  "frame — not a grid, not a collage, not a sheet of variations, no repeated " +
  "or duplicated figures";

/**
 * The adjustment a node key names, when it resolves to a phrase — else Auto.
 *
 * All or nothing on purpose: a key this dictionary no longer recognises must not
 * half-apply, silencing the sheet's default while putting nothing in its place.
 */
function sceneAdjustment(
  campo: CanvasSceneAdjustment["campo"],
  options: readonly SheetOption[],
  key: string | null,
): CanvasSceneAdjustment | null {
  const option = findOption(options, key);

  return option?.en ? { campo, chave: option.key, frase: option.en } : null;
}

export function buildCanvasPrompt({
  personagem,
  cenaPt,
  cenaEn,
  mencaoSujeito,
  estiloKey,
  anguloKey,
  iluminacaoKey,
  expressaoKey,
  referencias: referenciasRecebidas,
  referenciasSilenciadas,
  estiloDeConteudo = null,
  commercial = null,
  fittingView = null,
  sceneWithoutHandle = cenaPt,
}: BuildCanvasPromptOptions): CanvasPrompt {
  /**
   * The sheet goes once (T1j, 18/12/2026). With «@luna» in the prompt and a
   * Character Sheet card wired to the block, the same picture arrived twice —
   * as image 1, the anchor, and again as image 4 with its own «match the face»
   * line. Two copies of one image teach the model nothing and cost a slot; the
   * mention's copy leads, the card's copy is dropped and recorded, never hidden.
   */
  const anchorId = personagem?.folhaAssetId ?? null;
  const repetidas: string[] = [];
  const referencias = referenciasRecebidas.filter((reference) => {
    if (anchorId === null || reference.assetId !== anchorId) return true;

    repetidas.push(reference.assetId);
    return false;
  });
  const hasSceneText = cenaPt.trim() !== "";
  const directed = hasSceneText || estiloDeConteudo !== null || commercial !== null;
  const plan = commercial ? commercialPlan({
    mode: commercial,
    scene: sceneWithoutHandle,
    view: fittingView,
    references: referenciasRecebidas,
    hasMention: personagem !== null,
    anchorId,
  }) : null;
  // The server and the node check this before translation. Never silently
  // mix two different directions or build a request with unassigned photos.
  if (plan && (plan.issue || estiloDeConteudo)) throw new Error("Invalid commercial references");
  const poseInput = referencias.some((reference) => reference.papel === "pose");
  const fromBehind = seenFromBehind(estiloDeConteudo, poseInput);
  /** The face is out of the frame — by the style, or seen from behind: nothing may ask for one. */
  const hidesFace =
    (commercial !== null && plan?.view !== "frente_fixa") ||
    (estiloDeConteudo !== null && (!STYLE_MENU[estiloDeConteudo.key].showsFace || fromBehind));

  // Rule 11's hierarchy, resolved once and recorded: the node decides which
  // style, the character supplies the default, and the dictionary guarantees
  // there is always one.
  const inherited = personagem?.sheet.padroes_variaveis.estilo_renderizacao.valor ?? null;
  const chosen = estiloKey ?? (typeof inherited === "string" ? inherited : null);
  const option = estiloOption(chosen);

  const estilo: CanvasStyleBlock = {
    chave: option.key,
    frase: option.en,
    reforco: option.reforco,
    origem: estiloKey ? "node" : personagem ? "personagem" : "padrao",
  };

  // Rule 4 of §6, now with a replacement and not only a silence. In "padrões"
  // mode a field the node answered leaves the sheet's default out and puts the
  // node's phrase in; in a directed scene the defaults are already out and the
  // adjustments simply add. The camera angle stands down pose *and* framing —
  // the three are one axis (where the camera is, how much of the body it sees),
  // and the sheet's pose carries a facing that would contradict "profile".
  /**
   * A Pose input and the camera-angle selector are the same axis, and only one
   * of them may speak.
   *
   * This was the objection that kept the Pose input out of the last cycle, and
   * it was a good one: the angle list and the `pose` chip already cover the two
   * ways of saying where the camera is, and a third would be a third chance to
   * contradict the other two. "Perfil" plus a photograph taken head-on is not a
   * compromise the model can make — it picks one, silently, and the interface
   * has no idea which.
   *
   * So the image wins and the word stands down. A photograph of a viewpoint is
   * unambiguous where a word is a category, and the same reasoning already
   * governs the sheet's own defaults: the more specific instruction replaces the
   * more general one, mechanically, and the fact that it did is recorded rather
   * than left to be inferred. The block says so on screen before the click.
   *
   * (`poseInput` is read at the top: the angle «De costas» stands down for it too.)
   */

  // A content style is on the same axis: its framing says where the camera is, so
  // the old angle selector stands down for it too, and for the same reason.
  const angulo =
    poseInput || estiloDeConteudo
      ? null
      : sceneAdjustment("angulo_camera", ANGULO_CAMERA, anguloKey);
  const iluminacao = sceneAdjustment("iluminacao", ILUMINACAO, iluminacaoKey);
  const expressao = hidesFace ? null : sceneAdjustment("expressao", EXPRESSAO, expressaoKey);

  // Fixed order — camera, then light, then face: the order a scene is read in.
  const ajustes = [angulo, iluminacao, expressao].filter(
    (adjustment): adjustment is CanvasSceneAdjustment => adjustment !== null,
  );

  const omitted: readonly CenaPadraoKey[] = directed
    ? ALL_SCENE_KEYS
    : [
        "estilo_renderizacao",
        ...(angulo ? (["pose", "enquadramento"] as const) : []),
        ...(iluminacao ? (["iluminacao"] as const) : []),
        ...(expressao ? (["expressao"] as const) : []),
      ];

  // One compilation, then a selection. Compiling twice — once with defaults and
  // once without — would be two chances to disagree about the same sheet.
  const compiled = personagem
    ? compilePrompt(personagem.sheet, { omitirCenaPadrao: omitted })
    : null;

  const hasAnchorImage = personagem !== null && personagem.folhaAssetId !== null;

  // The sheet leads, because it is the identity every later number counts from.
  const referenceAssetIds = [
    ...(hasAnchorImage ? [personagem.folhaAssetId as string] : []),
    ...referencias.map((reference) => reference.assetId),
  ];

  const firstAttached = hasAnchorImage ? 2 : 1;

  /**
   * Every position a given product occupies, and which of its photos speaks for
   * it. Collected by product id rather than by adjacency: the photos arrive
   * together and leave together, but a list that only worked while they stayed
   * next to each other would be a list waiting for its first exception.
   */
  const positionsByGroup = new Map<string, number[]>();
  const leaderByGroup = new Map<string, number>();

  referencias.forEach((reference, index) => {
    const grupoId = reference.grupoId ?? null;

    if (!grupoId) return;

    const positions = positionsByGroup.get(grupoId) ?? [];

    positions.push(firstAttached + index);
    positionsByGroup.set(grupoId, positions);

    if (!leaderByGroup.has(grupoId)) leaderByGroup.set(grupoId, index);
  });

  const directives: CanvasReferenceDirective[] = referencias.map((reference, index) => {
    const ordem = firstAttached + index;
    const grupoId = reference.grupoId ?? null;
    const positions = grupoId ? (positionsByGroup.get(grupoId) ?? [ordem]) : [ordem];

    // A product says its piece once, from its first photo. The rest are numbered,
    // sent and recorded — they simply do not repeat the instruction, because
    // three copies of "reproduce the exact product" describe three products.
    const speaks = !grupoId || leaderByGroup.get(grupoId) === index;

    const papel: ReferenceRole | null = isFrontView(reference, fromBehind || !!plan?.continuity.includes(ordem))
      ? "frente"
      : (reference.papel ?? null);
    const subject = referenceSubject(reference.kind, positions);
    const instruction = reference.instrucaoEn.trim();
    // A product speaks once, and its words go with the photo that speaks. One
    // line, whatever the field held: a pasted page keeps its words, not its breaks.
    const descricao = speaks ? (reference.descricao ?? null) : null;
    const descricaoEn = descricao ? descricao.en.replace(/\s+/g, " ").trim() : "";
    const sides = speaks
      ? referenceSides(
          positions.map((position) => ({
            position,
            lado: referencias[position - firstAttached]?.lado ?? null,
          })),
        )
      : null;

    return {
      ordem,
      asset_id: reference.assetId,
      tipo: reference.kind,
      origem: reference.origem,
      instrucao_pt: reference.instrucaoPt.trim(),
      instrucao_en: instruction,
      diretiva_en: !speaks
        ? ""
        : instruction
          ? `Use ${subject}, ${instruction}`
          : papel === "frente"
            ? ""
            : `Use ${subject}, faithfully`,
      fidelidade_en: speaks ? referenceFidelity(reference.kind, positions) : null,
      grupo: grupoId
        ? {
            grupo_id: grupoId,
            rotulo: reference.grupoRotulo ?? "",
            ordens: positions,
          }
        : null,
      unidade_en: speaks ? referenceUnity(positions) : null,
      papel,
      papel_en: speaks ? referenceRoleClause(papel, positions, hidesFace) : null,
      ...(plan?.view && speaks && reference.tituloProduto && plan.products.includes(ordem) ? {
        nome_produto_pt: reference.tituloProduto.pt,
        nome_produto_en: reference.tituloProduto.en.replace(/\s+/g, " ").trim(),
      } : {}),
      descricao_pt: descricaoEn ? (descricao?.pt.trim() ?? null) : null,
      descricao_en: descricaoEn || null,
      descricao_origem: descricaoEn ? (descricao?.origem ?? null) : null,
      descricao_frase_en: descricaoEn ? referenceDescription(positions, descricaoEn) : null,
      ...(reference.lado ? { lado: reference.lado } : {}),
      ...(sides ? { lados_en: sides } : {}),
    };
  });

  // The content style, composed once the positions exist: its product sentence
  // points at them. One entry per product — three photos of a dress are one dress.
  const productPositions: number[][] = [];
  const seenProducts = new Set<string>();

  referencias.forEach((reference, index) => {
    if (reference.kind !== "produto" && reference.kind !== "roupa") return;

    const grupoId = reference.grupoId ?? null;

    if (grupoId) {
      if (seenProducts.has(grupoId)) return;
      seenProducts.add(grupoId);
    }

    productPositions.push(
      grupoId ? (positionsByGroup.get(grupoId) ?? []) : [firstAttached + index],
    );
  });

  // Commercial roles are expressed once, in the recipe. Keep the original
  // card instructions, side labels, grouping and descriptions for the audit.
  if (plan) {
    for (const ref of directives) {
      ref.diretiva_en = ref.instrucao_en ? `Image ${ref.ordem}: ${ref.instrucao_en}` : "";
      if (plan.view && ref.descricao_en && plan.products.includes(ref.ordem)) {
        const label = ref.nome_produto_en;
        const detail = ref.descricao_en;
        const text = label && !productContext(label, detail).repeated
          ? `${label}. Visible details: ${detail}`
          : detail;
        ref.descricao_frase_en = `Garment in reference ${positionPhrase(ref.grupo?.ordens ?? [ref.ordem])}: ${text}`;
      }
      ref.papel_en = null;
      ref.fidelidade_en = null;
      if (ref.unidade_en && ref.grupo) {
        ref.unidade_en = `Images ${ref.grupo.ordens.join(", ")} show the same item`;
      }
    }
  }

  const receita = commercial && plan
    ? commercialRecipe(commercial, plan, hasSceneText)
    : estiloDeConteudo
    ? composeImageRecipe({
        choice: estiloDeConteudo,
        hasSceneText,
        hasIdentity:
          personagem !== null || referencias.some((reference) => reference.papel === "folha"),
        hasCharacter: personagem !== null,
        poseHeard: poseInput,
        frontHeard: directives.some((directive) => directive.papel === "frente"),
        scenarioHeard: referencias.some((reference) => reference.kind === "cenario"),
        visualKey: estilo.chave,
        productPositions,
        backPositions: referencias.flatMap((reference, index) =>
          reference.lado === "costas" ? [firstAttached + index] : [],
        ),
        // The same question the block asks on screen, over the same words: the
        // card's Nome and Descrição, in Portuguese.
        outfit: outfitOf(
          referencias.map((reference) => ({
            kind: reference.kind,
            groupId: reference.grupoId,
            groupLabel: reference.grupoRotulo,
            instrucao: reference.descricao?.pt ?? reference.instrucaoPt,
            lado: reference.lado,
          })),
        ),
      })
    : null;

  // Recorded beside the other pauses: chosen, and deliberately not sent.
  if (receita && hidesFace && findOption(EXPRESSAO, expressaoKey)) {
    receita.em_pausa.push("expressao");
  }

  // The pronoun the sheet itself settles on, read exactly as the compiler reads
  // it — "their" when the gender is not decided, which is the honest neutral.
  const generoKey = personagem?.sheet.dna_visual.genero_apresentacao.valor ?? null;
  const pronoun =
    typeof generoKey === "string" && generoKey in PRONOUN_BY_GENERO
      ? PRONOUN_BY_GENERO[generoKey as GeneroApresentacao]
      : PRONOUN_BY_GENERO.androgino;

  const structure: CanvasPromptStructure = {
    estilo,
    foto_unica: personagem && !commercial
      ? SINGLE_PHOTO_INSTRUCTION.replaceAll("{pronoun}", pronoun)
      : null,
    personagem: personagem
      ? {
          handle: personagem.handle,
          versao: personagem.versionNumber,
          entity_version_id: personagem.entityVersionId,
          folha_asset_id: personagem.folhaAssetId,
        }
      : null,
    identidade: compiled?.structure.identidade ?? [],
    ancora: !hasAnchorImage || commercial ? [] : hidesFace ? [hiddenFaceAnchor()] : [...ANCHOR_INSTRUCTIONS],
    // The director rule, in the only two lines that enforce it.
    traje_canonico: directed ? null : (compiled?.structure.traje_canonico ?? null),
    cena_padrao: directed ? [] : (compiled?.structure.cena_padrao ?? []),
    cena_usuario: hasSceneText ? { pt: cenaPt.trim(), en: cenaEn.trim() } : null,
    // Only meaningful beside a scene — an empty prompt spends the mention on
    // the character's own defaults, where no subject was ever substituted.
    mencao_sujeito: hasSceneText ? (mencaoSujeito ?? null) : null,
    ajustes_cena: ajustes,
    referencias: directives,
    referencias_mudas:
      referenciasSilenciadas && referenciasSilenciadas.length > 0
        ? {
            quantidade: referenciasSilenciadas.length,
            asset_ids: [...referenciasSilenciadas],
          }
        : null,
    referencias_repetidas:
      repetidas.length > 0 ? { quantidade: repetidas.length, asset_ids: repetidas } : null,
    restricoes: compiled?.structure.restricoes ?? [],
    regra_diretor: hasSceneText
      ? "prompt_dirige"
      : estiloDeConteudo || commercial
        ? "estilo_dirige"
        : "padroes_da_personagem",
    angulo_em_pausa:
      poseInput || estiloDeConteudo ? (findOption(ANGULO_CAMERA, anguloKey)?.key ?? null) : null,
    ...(receita ? { receita } : {}),
  };

  return {
    text: renderText(structure),
    structure,
    referenceAssetIds,
    compiled,
  };
}

/**
 * The order of §6, rendered.
 *
 * Style first (rule 11: naming the medium before anything that could imply one),
 * identity next, then the scene — the user's, or the character's own when there
 * is no user's — then the node's scene adjustments, then what to do with each
 * attached image, and restrictions last, always (rule 5).
 *
 * A content style frames the picture right before the person's own words — so the
 * words, coming after, win — and speaks about the products right after the
 * references that introduce them, its locks closing just before the restrictions.
 *
 * Every part is normalised without a full stop and the sentence is closed once at
 * the end, so a missing block can never leave ".." behind.
 */
function renderText(structure: CanvasPromptStructure): string {
  const sentences = [
    structure.estilo.frase,
    structure.estilo.reforco,
    // Composition before identity: what kind of picture this is has to be
    // settled before the model starts deciding how many people are in it.
    structure.foto_unica ?? "",
    structure.identidade.join(", "),
    ...structure.ancora,
    structure.traje_canonico ?? "",
    structure.cena_padrao.join(", "),
    ...(structure.receita?.quadro.map((piece) => piece.frase) ?? []),
    structure.cena_usuario?.en ?? "",
    // The node's adjustments, right after the scene they adjust.
    ...structure.ajustes_cena.map((adjustment) => adjustment.frase),
    // Each attached image says what to use it for and, immediately after, what
    // about it may not change — adjacent so the pair reads as one instruction.
    // A product's photos put the unifying clause first: "these are one object"
    // has to be settled before "reproduce it exactly" can mean anything. Then
    // the product block in the order it is read (F2): identify, describe, use,
    // do not alter.
    ...structure.referencias.flatMap((reference) =>
      [
        reference.unidade_en ?? "",
        reference.lados_en ?? "",
        reference.descricao_frase_en ?? "",
        reference.diretiva_en,
        reference.papel_en ?? "",
        reference.fidelidade_en ?? "",
      ].filter(
        Boolean,
      ),
    ),
    structure.receita?.produto ?? "",
    ...(structure.receita?.travas ?? []),
    ...structure.restricoes,
  ]
    .map((sentence) => sentence.trim().replace(/\.$/, ""))
    .filter((sentence) => sentence !== "")
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1));

  return sentences.length === 0 ? "" : `${sentences.join(". ")}.`;
}
