"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { StatusPill } from "@/components/nodes/block-parts";
import { ChoiceRow, Collapsible } from "@/components/nodes/choice-controls";
import { CommercialPreview, FittingControls } from "@/components/nodes/commercial-image-preview";
import { BlockPorts, PortRefusalLine } from "@/components/nodes/block-ports";
import { ImageConfig } from "@/components/nodes/image-config";
import { NodeHeader } from "@/components/nodes/node-header";
import { BlockDialog } from "@/components/nodes/pop-menu";
import { PromptField } from "@/components/nodes/prompt-field";
import { ReferenceStrip, ReferenceSwitch, type ReferenceEntry } from "@/components/nodes/reference-strip";
import { useNow } from "@/components/nodes/generating-frame";
import { ResultFrame, type FrameImage } from "@/components/nodes/result-frame";
import { TimeEstimate } from "@/components/nodes/time-estimate";
import { useResultColumn } from "@/components/nodes/use-result-column";
import { WiredPromptNote } from "@/components/nodes/wired-prompt-note";
import {
  RESULT_GRID_SIZE,
  ResultGrid,
  type ResultBoxState,
} from "@/components/nodes/result-grid";
import {
  CharacterSelect,
  ImageStyleAdjustments,
  StyleSelect,
  withImageStyleKey,
} from "@/components/nodes/style-picker";
import { useImageCatalog } from "@/components/nodes/use-image-catalog";
import { useCommercialAnchor } from "@/components/nodes/use-commercial-anchor";
import { defaultModelId, findModel } from "@/components/ui/model-select";
import {
  ANGULO_CAMERA,
  ESTILO_RENDERIZACAO,
  estiloOption,
  EXPRESSAO,
  ILUMINACAO,
} from "@/lib/character-sheet/dictionary";
import { openingGenerations } from "@/lib/canvas/opening";
import { joinPrompt, wiredPrompt } from "@/lib/canvas/prompt-cards";
import { useReferencePicker } from "@/lib/canvas/reference-picker-store";
import { findGoverningScene, useCanvasStore } from "@/lib/canvas/store";
import { useStyleLibrary } from "@/lib/styles/library-store";
import { useEntitiesStore } from "@/lib/entities/store";
import type { CanvasGenerationRequest, CanvasGenerationResult } from "@/lib/generation/canvas-contract";
import {
  COMMERCIAL_MODES,
  readFittingView,
  type FittingView,
  commercialPlan,
  readCommercialMode,
  type CommercialMode,
} from "@/lib/styles/commercial-mode";
import {
  generatorCapacity,
  mentionedCharacter,
  PROMPT_MAX_LENGTH,
  sheetAnchorSlots,
} from "@/lib/generation/capacity";
import { useGenerationTick } from "@/lib/generation/generation-feed";
import { identityImageFor, identityShot } from "@/lib/generation/identity-image";
import {
  listNodeGenerations,
  type GenerationThumb,
} from "@/lib/generation/history";
import { findMentions, sceneWithoutMentions } from "@/lib/generation/mentions";
import {
  DEFAULT_IMAGE_SIZE,
  DEFAULT_PRESET_ID,
  findPreset,
} from "@/lib/generation/presets";
import { imageFrameState } from "@/lib/generation/progress";
import { estimateFor, imageTimeKey } from "@/lib/generation/timing";
import { refreshGenerationTimes, useGenerationTimes } from "@/lib/generation/timing-store";
import { useBusyNodes } from "@/lib/canvas/busy-nodes";
import {
  asksFrame,
  asksMirror,
  isFrontView,
  outfitOf,
  resolveMirror,
  seenFromBehind,
} from "@/lib/styles/outfit";
import {
  freeSlots,
  liveCount,
  useQueue,
  type QueueSlot,
} from "@/lib/generation/queue";
import { t } from "@/lib/i18n/pt-BR";
import { useBalance } from "@/lib/sparks/balance-store";
import {
  imageStyleSummary,
  isPhotographicVisual,
  readImageStyle,
  STYLE_MENU,
} from "@/lib/styles/menu";

/**
 * "Gerar Imagem" — the block where the `@` is finally spent (decision N1).
 *
 * Everything the block knows lives in its own node data and is saved with the
 * graph, so a project reopened tomorrow still has the scene someone was writing,
 * the format they chose and the last image they got.
 *
 * What it deliberately does not do is decide anything the server must decide.
 * The prompt travels as text; which frozen version `@luna` names, what the
 * generation costs and whether it is affordable are all answered on the other
 * side. This component's job is to make the answer legible before the click.
 */

const copy = t.generation;

export type GeneratorNodeData = {
  prompt?: string;
  modelId?: string | null;
  presetId?: string;
  /** "1K" · "2K" · "4K". Absent means the default, which is 2K. */
  imageSize?: string;
  /** null (or absent) means "inherit the character's style" — rule 11. */
  estiloKey?: string | null;
  /**
   * The scene adjustments (§5.27 and §6 rule 4). Null or absent means Auto —
   * the prompt and the character decide, exactly as before these existed.
   */
  anguloKey?: string | null;
  iluminacaoKey?: string | null;
  expressaoKey?: string | null;
  /**
   * The content style and its adjustments (15/12/2026) — keys of the catalogue,
   * never phrases. Always read through `readImageStyle`.
   */
  style?: unknown;
  /** The character's look (P5b): a key of the mentioned version's `visuais`, or none. */
  visual?: string | null;
  /** Optional direction. Standard adjustments stay in the graph while paused. */
  commercial?: CommercialMode | null;
  fittingView?: FittingView | null;
  /** How many images one click asks for, 1 to 4. Absent means one. */
  quantity?: number;
  /** The images attached to this block, in the order they will be numbered. */
  references?: ReferenceEntry[];
  /**
   * Whether the attached images enter the generation.
   *
   * Absent or false means they do not — the resting state, including right after
   * something is wired in. The base case of this block is a generation with no
   * references ("uma imagem de um cachorro"), and a default of `true` would
   * treat the exception as the rule.
   */
  referencesEnabled?: boolean;
  /**
   * O que o bloco produziu, como o grafo guardava — **legado desde 13/08/2026**.
   *
   * Nem escrito nem lido daqui em diante. A coluna de resultados passou a ler do
   * banco, por `project_id + node_id`, que sempre foi a autoridade: o grafo
   * guardava só a última leva, e tudo que veio antes dependia de cartões que
   * quem arruma o canvas apaga. Duas cópias de um mesmo fato, uma delas parcial.
   *
   * Continuam declarados porque grafos salvos os carregam — e `duplicateNode`
   * continua limpando-os do clone, para uma cópia nunca herdar o resultado do
   * original.
   *
   * O efeito colateral é bem-vindo e vale registrar: **gerar deixou de alterar o
   * documento.** Uma imagem nova não marca mais o canvas como sujo, não dispara
   * autosave e não muda o que o projeto guarda. O canvas só muda quando alguém
   * mexe nele — inclusive por "Usar no fluxo", que é a única porta pela qual uma
   * geração entra no grafo agora.
   */
  lastAssetIds?: string[];
  lastGenerationIds?: string[];
  /** Idem, de antes de a quantidade existir: um fato, um campo. */
  lastAssetId?: string | null;
  lastGenerationId?: string | null;
};

/** The stepper's range — §4 of the Canvas 4 briefing. */
const MIN_QUANTITY = 1;
const MAX_QUANTITY = 4;

export type GeneratorNodeType = Node<GeneratorNodeData, "generator">;

export function GeneratorNode({ id, data, selected }: NodeProps<GeneratorNodeType>) {
  const router = useRouter();
  const providers = useImageCatalog();
  const projectId = useCanvasStore((state) => state.projectId);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const placeResult = useResultColumn(id);
  const removeReference = useCanvasStore((state) => state.removeReference);
  const characters = useEntitiesStore((state) => state.characters);
  // A wire the canvas refused, aimed at this block. Ephemeral by construction —
  // it lives outside the saved graph, and the next edit clears it.
  const canvasNotice = useCanvasStore((state) =>
    state.notice?.nodeId === id ? state.notice : null,
  );
  const refusedWire = canvasNotice?.reason === "product_over_limit" ? canvasNotice : null;
  // T1e: a Character Sheet card on the Personagem port is a character too.
  const sheetWired = useCanvasStore((state) =>
    state.edges.some(
      (edge) =>
        edge.target === id &&
        state.nodes.find((node) => node.id === edge.source)?.type === "input-sheet",
    ),
  );
  /**
   * Um fio de ficha esperando resposta — a emenda de 18/08/2026.
   *
   * Enquanto ele está aqui, **a aresta ainda não existe**: é o que faz o
   * *Cancelar* devolver o canvas exatamente como estava.
   */
  const pendingScene = canvasNotice?.reason === "scene_overwrite" ? canvasNotice : null;
  const cutSceneWire = useCanvasStore((state) => state.cutSceneWire);
  const confirmSceneOverwrite = useCanvasStore((state) => state.confirmSceneOverwrite);
  const clearNotice = useCanvasStore((state) => state.clearNotice);
  /**
   * Qual ficha rege este bloco, se alguma.
   *
   * Derivado das arestas em vez de lido do `data`, porque **a corrente é a
   * aresta**: não existe segunda cópia para discordar dela. Fora do seletor do
   * zustand de propósito — um seletor que monta objeto novo a cada leitura
   * devolveria uma referência instável a cada render.
   */
  const edges = useCanvasStore((state) => state.edges);
  const sceneSources = useCanvasStore((state) => state.sceneSources);
  const governing = useMemo(
    () => findGoverningScene(edges, sceneSources, id),
    [edges, sceneSources, id],
  );

  const [message, setMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Seeded by the page, not by this block: the price under the button has to be
  // able to say the balance before anything has been generated.
  const balance = useBalance((state) => state.sparks);
  /**
   * A fila deste bloco — o que está esperando, o que está gerando e o que
   * acabou de sair.
   *
   * Vem de um store de módulo, não de `useState`, e a razão é dura: o estúdio
   * monta o canvas com `key={activeProjectId}`, então **trocar de aba remonta
   * este componente** e mataria a fila da tela enquanto os trabalhos em voo
   * continuassem correndo e cobrando no servidor. Ver `lib/generation/queue.ts`.
   *
   * Estas entradas ocupam o **topo** da grade, porque são as mais novas — é
   * assim que a caixinha reservada vira barra e a barra vira miniatura sem nada
   * saltar de lugar.
   */
  const slots = useQueue((state) => state.byNode[id]);
  const enqueue = useQueue((state) => state.enqueue);
  const markPlaced = useQueue((state) => state.markPlaced);

  /**
   * T1b — o gerando à vista. A moldura anima no formato pedido enquanto nada do
   * clique de agora chegou, o bloco acende e os fios que entram nele correm. O
   * relógio só bate enquanto há trabalho vivo.
   */
  const timed = useGenerationTimes((state) => state.timed);
  const hasLive = (slots ?? []).some(
    (slot) => slot.status === "queued" || slot.status === "running",
  );
  const now = useNow(hasLive);
  const frameState = imageFrameState(slots, now, (modelId, size) =>
    estimateFor(timed, imageTimeKey(modelId, size)),
  );
  const setBusy = useBusyNodes((state) => state.setBusy);

  useEffect(() => {
    setBusy(id, frameState.busy);
  }, [id, frameState.busy, setBusy]);

  // Um bloco apagado no meio da geração não deixa fio correndo para lugar nenhum.
  useEffect(() => () => setBusy(id, false), [id, setBusy]);

  /**
   * O resultado vem para a frente (T1a, 16/12/2026): toda imagem que fica pronta
   * vira um cartão na coluna ao lado do bloco, sozinha.
   *
   * Marca antes de pôr, e não depois: o pôr espera a legenda do servidor, e
   * neste meio-tempo o efeito roda de novo a cada mudança da fila — sem a marca
   * primeiro, a mesma imagem nasceria duas vezes.
   */
  useEffect(() => {
    for (const slot of slots ?? []) {
      if (slot.status !== "ready" || slot.placed || !slot.result?.ok) continue;

      const { assetId, generationId } = slot.result;

      markPlaced(id, slot.id);
      void placeResult({ assetId, generationId, byClick: false });
    }
  }, [slots, id, markPlaced, placeResult]);
  /**
   * O que este bloco já produziu, do banco — §4a.
   *
   * O grafo guardava só a última leva; o histórico das anteriores existia apenas
   * como cartão Resultado no canvas, e quem arruma o canvas apagando cartões
   * perdia o rastro de vista. O banco nunca perdeu, e desde 13/08/2026 é a
   * **única** fonte da coluna de resultados — a moldura inclusive.
   */
  const [recent, setRecent] = useState<GenerationThumb[]>([]);
  /**
   * Muda quando há motivo para reler o banco: a montagem e o fim de uma leva.
   *
   * Era `savedKey` — os ids que o grafo guardava —, o que amarrava a releitura a
   * uma escrita no documento que não existe mais. Um contador diz a mesma coisa
   * sem precisar que a tela grave algo para poder se atualizar.
   */
  const [historyKey, setHistoryKey] = useState(0);
  /**
   * O aviso do banco: nasceu uma geração deste bloco.
   *
   * O contador do canal do projeto (§5.4). Ele muda quando o histórico deste
   * bloco mudou **sem que este bloco tenha feito nada** — que é exatamente o
   * caso de uma página recarregada no meio de uma fila.
   */
  const feedTick = useGenerationTick(id);
  /**
   * A imagem que a grade promoveu para a moldura, de propósito.
   *
   * Transitória por decisão (11/08/2026): promover é **ver**, não gravar. Olhar
   * uma imagem antiga nunca marca o canvas como alterado.
   */
  const [promotedAssetId, setPromotedAssetId] = useState<string | null>(null);
  /**
   * A última imagem que chegou, que toma a moldura ao chegar.
   *
   * Numa leva de quatro disparadas juntas, a ordem de chegada é a do provedor e
   * não a dos slots. Deixar a moldura com "a primeira da lista" a faria trocar de
   * imagem quando a slot 0 finalmente voltasse; deixá-la com a última a chegar
   * faz cada imagem ocupar a moldura no momento em que existe, que é o que a
   * pessoa está esperando para ver.
   */
  /** "Usar no fluxo" está buscando a legenda do cartão. */
  const [attaching, setAttaching] = useState(false);

  /** The box of this block. */
  const ownPrompt = data.prompt ?? "";
  /** The words that arrive by wire, read from the cards and never copied here. */
  const cardPrompt = useCanvasStore((state) => wiredPrompt(state.nodes, state.edges, id));
  /** What is asked: everything below that reasons about the text uses this one. */
  const prompt = joinPrompt(cardPrompt, ownPrompt);
  // T1i (17/12/2026): o texto da cena entra por um card de Prompt, como no Gerar
  // Vídeo. A caixa do bloco só fica à vista para quem já escreveu nela (lido ao
  // abrir, para não sumir no meio da digitação) ou quando uma ficha a rege. A
  // menção que o seletor Personagem grava continua no mesmo campo, por trás.
  const [keepsOwnText] = useState(
    () => sceneWithoutMentions(ownPrompt, findMentions(ownPrompt)).trim() !== "",
  );
  const promptTooLong = prompt.length > PROMPT_MAX_LENGTH;
  const presetId = data.presetId ?? DEFAULT_PRESET_ID;
  const imageSize = data.imageSize ?? DEFAULT_IMAGE_SIZE;
  const quantity = clampQuantity(data.quantity);
  const estiloKey = data.estiloKey ?? null;
  const anguloKey = data.anguloKey ?? null;
  const iluminacaoKey = data.iluminacaoKey ?? null;
  const expressaoKey = data.expressaoKey ?? null;
  const commercial = readCommercialMode(data.commercial);
  const fittingView = commercial === "provador_virtual" ? readFittingView(data.fittingView) : null;
  const style = commercial ? null : readImageStyle(data.style);
  const styleEntry = style ? STYLE_MENU[style.key] : null;
  /** A face kept out of the frame has no expression to ask about. */
  const fromBehind = seenFromBehind(
    style,
    data.referencesEnabled === true &&
      (data.references ?? []).some((reference) => reference.papel === "pose"),
  );
  const asksExpression = (styleEntry?.showsFace ?? true) && !fromBehind;

  const activeAdjustments = [
    ...(style
      ? [
          style.angle,
          style.scenario,
          style.body,
          style.finish,
          asksFrame(style.key) ? style.frame : null,
          asksMirror(style.key) && !fromBehind ? style.mirror : null,
        ]
      : [anguloKey]),
    iluminacaoKey,
    asksExpression ? expressaoKey : null,
  ].filter((key) => key !== null).length;

  // Nasce fechado (T1c): fechado, o botão diz quantos ajustes estão em uso
  // («Ajustes · 3») e as etiquetas mostram estilo e personagem — nada que muda o
  // resultado fica escondido, e o bloco abre do tamanho de quem só quer gerar.
  const [adjustmentsOpen, setAdjustmentsOpen] = useState(false);
  // Ajustes abre numa janela (T1h), como no Gerar Vídeo; a biblioteca de estilos,
  // que é outra janela, passa na frente enquanto está aberta.
  const openAdjustments = () => setAdjustmentsOpen(true);
  const libraryOpen = useStyleLibrary((state) => state.target !== null);

  // Resolved rather than stored: writing a default into the node on mount would
  // mark the canvas dirty just for having been opened.
  const modelId = data.modelId ?? defaultModelId(providers);
  const model = findModel(providers, modelId);
  const preset = findPreset(presetId);

  /**
   * What this resolution costs on this model — and whether the model sells it
   * at all.
   *
   * Both answers come from the catalogue rather than from a table in here, for
   * the same reason the price of a model does: a number the browser knows on its
   * own is a number that can disagree with the bill. When the model does not
   * sell the chosen size, there is deliberately no fallback price: the block
   * says so and refuses to generate, because the alternative is quoting one
   * price and being charged another.
   */
  const sizePrice = model?.sizes.find((entry) => entry.size === imageSize) ?? null;
  const sizeOffered = sizePrice !== null;

  const mentions = findMentions(prompt);
  const scene = sceneWithoutMentions(prompt, mentions);
  const mentioned = mentionedCharacter(prompt, characters);
  // P5b — which of her images this block sends, by what the picture shows. The
  // look is kept only while the mentioned character still has it, so a stale key
  // in the node never reaches the server.
  const shot = identityShot({
    commercial,
    fittingView,
    scene,
    style,
    poseHeard:
      data.referencesEnabled === true &&
      (data.references ?? []).some((reference) => reference.papel === "pose"),
  });
  const visualKey =
    typeof data.visual === "string" &&
    (mentioned?.activeVersion?.sheet.visuais.some((entry) => entry.chave === data.visual) ||
      (commercial && mentions[0]?.versionNumber && data.references?.some(r => r.inputType === "fitting-front")))
      ? data.visual
      : null;
  const commercialAnchor = useCommercialAnchor(commercial, mentions, mentioned, visualKey, shot);
  /** The looks of the mentioned character, and whether the chosen one lends a body (P5c). */
  const looks = mentioned?.activeVersion?.sheet.visuais ?? [];
  const lookImage = mentioned?.activeVersion && visualKey
    ? identityImageFor(mentioned.activeVersion.sheet, shot, visualKey)
    : null;
  const lookName = looks.find((look) => look.chave === visualKey)?.nome ?? null;

  // What "inherit" resolves to right now, shown in the selector itself — a
  // default the user cannot see is a default the user cannot trust.
  const inheritedStyle = estiloOption(
    typeof mentioned?.activeVersion?.sheet.padroes_variaveis.estilo_renderizacao.valor === "string"
      ? mentioned.activeVersion.sheet.padroes_variaveis.estilo_renderizacao.valor
      : null,
  );

  const references = data.references ?? [];
  const referencesEnabled = data.referencesEnabled === true;

  /**
   * Quantas imagens deste bloco estão vivas, e quantas ainda cabem.
   *
   * `free` é o número que o botão comunica **antes** do clique. Um teto que só
   * aparece depois não é teto, é surpresa — a mesma regra que já vale para o
   * produto que não cabe na faixa de referências.
   */
  const live = liveCount(slots);
  const free = freeSlots(slots);
  const queueBlocked = quantity > free;

  /**
   * A Pose input is connected and heard, so the angle selector is standing down.
   *
   * Said here rather than discovered in the compiled prompt afterwards: two
   * controls over the same axis, one silently winning, is the failure the Pose
   * input was argued against for. The one that stands down says so.
   */
  const anglePaused =
    referencesEnabled && references.some((reference) => reference.papel === "pose");

  /**
   * What the style needs to know about the wires — the same questions the
   * compiler asks, over the same data, so the block never offers an adjustment
   * the request is going to leave out.
   */
  const heard = referencesEnabled ? references : [];
  const styleContext = {
    poseHeard: anglePaused,
    scenarioHeard: heard.some((reference) => reference.kind === "cenario"),
    frontHeard: heard.some((reference) => isFrontView(reference, fromBehind)),
    hasIdentity:
      mentions.length > 0 || heard.some((reference) => reference.papel === "folha"),
    visualKey: estiloKey ?? inheritedStyle.key,
    outfit: outfitOf(heard),
  };
  const isProduct = (reference: ReferenceEntry) =>
    reference.kind === "produto" || reference.kind === "roupa";
  const productMuted = !referencesEnabled && references.some(isProduct);
  const productMissing = styleEntry?.needsProduct === true && !references.some(isProduct);
  /** «De costas» with no photo of the back: the model would invent what it is for. */
  const backPhotoMissing = fromBehind && !styleContext.outfit.backs;

  // The ceiling belongs to the model, and the character's own sheet occupies one
  // of its places — so the number the strip shows is the number the server will
  // enforce, said before the click instead of after it. Computed by the same
  // function the wire from a product card consults, so the two can never
  // disagree about how much room is left.
  const capacity = generatorCapacity({
    modelSlug: model?.slug ?? null,
    referenceCount: references.length,
    reserved: commercial
      ? Number(commercialAnchor.assetId !== null)
      : sheetAnchorSlots(mentioned, shot, visualKey),
  });

  /**
   * The image the `@` contributes, for the strip to draw as image 1.
   *
   * The same frozen folha `sheetAnchorSlots` counts — so the thumbnail and the
   * reserved slot can never disagree about whether there is one.
   */
  const anchorFolha = commercial
    ? commercialAnchor.assetId
    : mentioned?.activeVersion
      ? identityImageFor(mentioned.activeVersion.sheet, shot, visualKey)?.assetId ?? null
      : null;
  const anchorSheet = mentioned && anchorFolha
    ? {
        assetId: anchorFolha,
        handle: (commercial && mentions[0]?.versionNumber
          ? `${mentioned.handle}@v${mentions[0].versionNumber}`
          : mentioned.handle) + (lookName ? ` · ${lookName}` : ""),
      }
    : null;

  const plan = commercial
    ? commercialPlan({
        mode: commercial,
        view: fittingView,
        scene,
        references: heard,
        hasMention: mentions.length > 0,
        anchorId: anchorFolha,
      })
    : null;
  const muted = !referencesEnabled && references.length > 0;
  const commercialWarning = plan && muted
    ? t.styles.commercial.muted
    : commercialAnchor.warning ?? (plan?.issue ? t.styles.commercial.issues[plan.issue] : null);

  /**
   * A coluna de resultados, carregada na montagem e ao fim de cada leva.
   *
   * Uma requisição só, e ela traz tudo: os ids, as legendas e os **links já
   * assinados** das dezesseis. Havia uma segunda aqui — o bloco assinava à parte
   * os ids que o grafo guardava, para a moldura ter o que mostrar antes desta
   * responder. Não comprava nada: as duas são idas ao servidor e chegam juntas,
   * e as duas mostravam a mesma imagem. Duas fontes para um fato só é o começo
   * de as duas discordarem.
   */
  useEffect(() => {
    if (!projectId) return;

    let cancelled = false;

    // The first read came with the page (`lib/canvas/opening.ts`); every later
    // one — a batch that ended, a word from the database — goes to the server.
    const first = historyKey === 0 && feedTick === 0 ? openingGenerations(id) : null;

    void (async () => {
      const items = (await first) ?? (await listNodeGenerations({ projectId, nodeId: id }));

      if (!cancelled) setRecent(items);
    })();

    return () => {
      cancelled = true;
    };
    // `feedTick` é o aviso do banco (§5.4), e é ele que fecha o buraco do
    // reload: depois de recarregar, este bloco não sabe que havia uma fila, e
    // por isso não tem o que esperar. Quem sabe é o banco — e é ele que avisa.
  }, [projectId, id, historyKey, feedTick]);

  /**
   * A fila esvaziou: relê o banco e atualiza o saldo do cabeçalho — **uma vez**.
   *
   * Na drenagem e não a cada imagem, e as duas metades têm o mesmo motivo. O
   * `router.refresh()` re-renderiza a página inteira do servidor, e dezesseis
   * deles mostrariam dezesseis vezes o mesmo número final. A releitura do
   * histórico é a mesma economia: as imagens da leva já estão na grade, vindas
   * das próprias respostas; a consulta existe para reconciliar, e reconciliar
   * cedo demais é reconciliar de novo depois.
   *
   * `live` é a dependência porque a transição que importa é ele chegar a zero.
   * O guarda de `live > 0` no fecho evita o disparo da montagem, quando não
   * houve fila nenhuma para drenar.
   */
  const draining = useRef(false);

  useEffect(() => {
    if (live > 0) {
      draining.current = true;
      return;
    }

    if (!draining.current) return;

    draining.current = false;
    refreshGenerationTimes();
    setHistoryKey((current) => current + 1);
    router.refresh();
  }, [live, router]);

  /**
   * "+" — a new input card, wired in, with its picker already open.
   *
   * It used to reach into the gallery and drop the chosen image straight into
   * this block's list. That made the strip a door as well as a mirror, and the
   * references that came through it existed nowhere on the canvas: you could
   * see the thumbnail and not the thing. Now every reference has a card, and
   * the strip has exactly one job — reflecting what is out there.
   *
   * The card is created first and filled second, on purpose. The picker can be
   * cancelled, and an empty input card beside the block is an honest state: it
   * is wired, it has nothing to give yet, and the moment it does the wire
   * carries it (see syncInputInto).
   */
  function openPicker() {
    const inputId = crypto.randomUUID();

    useCanvasStore.getState().addInputNode({
      id: inputId,
      type: "input-image",
      generatorId: id,
    });

    useReferencePicker.getState().open({
      key: inputId,
      scope: "input",
      remaining: 1,
      limit: 1,
      onConfirm: (picked) => {
        const image = picked[0];

        // Straight into the card, never into this block: the wire is what
        // delivers it, and going around the wire is the thing this change
        // exists to stop.
        if (image) {
          useCanvasStore.getState().updateNodeData(inputId, { assetId: image.assetId });
        }
      },
    });
  }

  // Preview and generation must agree. Pausing the regular adjustments only at
  // the request boundary lets the user go back without reconstructing them.
  function generationRequest(): CanvasGenerationRequest | null {
    if (!projectId || !modelId || commercialWarning) return null;

    return {
      projectId,
      workflowId: useCanvasStore.getState().workflowId,
      nodeId: id,
      prompt,
      modelId,
      presetId,
      imageSize,
      estiloKey: commercial ? null : estiloKey,
      anguloKey: commercial ? null : anguloKey,
      iluminacaoKey: commercial ? null : iluminacaoKey,
      expressaoKey: commercial ? null : expressaoKey,
      references,
      referencesEnabled,
      ...(commercial ? { commercial, style: null, ...(fittingView ? { fittingView } : {}) } : style ? { style } : {}),
      ...(visualKey ? { visual: visualKey } : {}),
    };
  }

  /**
   * O clique — que agora **enfileira e volta**.
   *
   * `quantity` imagens são `quantity` requisições independentes, cada uma com a
   * sua linha em `generations`, o seu débito e o seu jeito de falhar. O que
   * mudou em 13/08/2026 é que elas deixaram de sair todas juntas e de segurar o
   * botão até a última voltar: quem decide quando cada uma sai é o escalonador,
   * que respeita o teto de quatro imagens simultâneas.
   *
   * **Enfileirar não custa nada.** A requisição — e com ela a conferência de
   * saldo e o débito — só acontece quando o slot entra em execução. Fila é
   * intenção; ledger é fato.
   *
   * Nada aqui espera: a função devolve, o botão continua clicável, e a pessoa
   * pode reconfigurar o bloco e pedir de novo. O que já foi pedido viaja com o
   * retrato congelado do pedido, então reconfigurar nunca contamina o que está
   * na fila.
   */
  function handleEnqueue() {
    setMessage(null);
    setNotice(null);

    const request = generationRequest();
    if (!request) {
      if (!modelId) setMessage(copy.errors.noModel);
      return;
    }

    // Uma leva nova é o resultado da vez: a olhada no passado acaba aqui.
    setPromotedAssetId(null);

    // Tudo ou nada: a fila recusa o clique inteiro quando ele não cabe, e o
    // botão já disse isso antes — este `false` é o cinto, não o aviso.
    if (!enqueue({ nodeId: id, request, quantity })) {
      setMessage(queueRoomMessage(free, quantity));
    }
  }

  /**
   * "Usar no fluxo": a imagem da moldura vira cartão conectado a este bloco.
   *
   * A legenda e a proporção são buscadas **agora**, no clique, e não guardadas
   * por miniatura: dezesseis miniaturas por bloco pagariam duas consultas cada
   * para responder uma pergunta que quase nenhuma delas recebe (decisão do
   * Jorge, 13/08/2026).
   *
   * Um caminho só, inclusive para a imagem que acabou de sair e cujos dados o
   * navegador ainda tem na mão — o cartão nasce do que está **gravado**, que é a
   * mesma doutrina que faz o nome do produto ser resolvido no servidor.
   */
  async function handleUseInFlow() {
    if (!frameImage) return;

    setMessage(null);
    setNotice(null);
    setAttaching(true);

    const attached = await placeResult({
      assetId: frameImage.assetId,
      generationId: frameImage.generationId,
      byClick: true,
    });

    setAttaching(false);

    // Já existia: ele foi destacado, não duplicado — e a frase existe porque um
    // clique que faz a coisa certa sem criar nada precisa dizer o que fez.
    if (attached && !attached.created) setNotice(copy.node.useInFlowExisting);
  }

  const emptyScene = scene === "";
  // A style over a connected product is a whole picture with nothing typed — the
  // same rule the server applies, said before the click.
  const nothingToDo = !commercial && emptyScene && !mentions.length && !(style && heard.length > 0);
  const showOwnField = governing !== null || keepsOwnText;
  const nothingToDoHint = style
    ? t.styles.emptyRequest
    : showOwnField
      ? copy.node.emptyPromptAlone
      : copy.node.emptyPromptByCard;

  /**
   * A coluna de resultados: o que está vivo, e depois o que o banco guarda.
   *
   * As duas listas não se fundem — se emendam, nessa ordem. A leva viva diz o
   * que **cada requisição está fazendo agora**, recusas incluídas; o banco diz
   * quais imagens **existem**. Pôr a viva na frente é o que faz a caixinha vazia
   * virar barra e a barra virar miniatura sempre no mesmo lugar, e é a regra da
   * fila dita em código: **o histórico não consome vaga de trabalho vivo** — ele
   * entra depois e o que não couber transborda para o "Ver todas".
   *
   * A deduplicação é por asset porque, no fim de uma leva, a mesma imagem está
   * nos dois lugares: viva com o link que a resposta trouxe, e no banco com o
   * link que a consulta assinou. A viva ganha, e a troca é invisível.
   */
  const liveBoxes = (slots ?? []).map(boxOf);

  const liveAssetIds = new Set(
    liveBoxes.flatMap((box) => (box.status === "ready" ? [box.assetId] : [])),
  );

  const boxes: ResultBoxState[] = [
    ...liveBoxes,
    ...recent
      .filter((item) => !liveAssetIds.has(item.assetId))
      .map((item) => ({
        status: "ready" as const,
        assetId: item.assetId,
        generationId: item.generationId,
        url: item.url,
        label: item.label,
      })),
  ].slice(0, RESULT_GRID_SIZE);

  /**
   * O que a moldura mostra, em três degraus.
   *
   * A promoção manual ganha de tudo — é alguém dizendo "quero olhar esta". Em
   * seguida **a última que chegou**, que é a razão de a moldura existir logo
   * depois de um clique em Gerar; numa fila que anda por minutos, cada imagem
   * ocupa a moldura no momento em que passa a existir. E por fim a primeira da
   * grade, que é a mais recente que este bloco tem.
   */
  const arrived = [...(slots ?? [])]
    .filter((slot) => slot.status === "ready" && slot.settledOrder !== null)
    .sort((a, b) => (b.settledOrder ?? 0) - (a.settledOrder ?? 0))[0];

  const arrivedAssetId =
    arrived?.result?.ok === true ? arrived.result.assetId : null;

  const promotedImage = findImage(boxes, promotedAssetId);
  const frameImage =
    promotedImage ?? findImage(boxes, arrivedAssetId) ?? findImage(boxes, null);

  /**
   * A recusa mais recente, dita por extenso sob o botão.
   *
   * A caixinha guarda o motivo no hover, que serve para conferir depois; a frase
   * serve para entender agora, e cabe onde a caixinha não cabe. Antes da fila
   * ela só aparecia quando a leva inteira falhava **e** a quantidade era 1 — com
   * quantidade 4, quatro recusas não produziam frase nenhuma. Derivada e não
   * guardada em estado: some sozinha no próximo clique, que é quando ela deixa
   * de ser sobre alguma coisa.
   */
  const lastFailure = [...(slots ?? [])]
    .filter((slot) => slot.status === "failed")
    .sort((a, b) => (b.settledOrder ?? 0) - (a.settledOrder ?? 0))[0];

  const failureNote =
    lastFailure?.result && !lastFailure.result.ok ? failureMessage(lastFailure.result) : null;

  /**
   * As duas honestidades da imagem que chegou: a proporção que saiu de verdade e
   * a identidade que viajou só como texto. Lidas do slot que ocupa a moldura,
   * porque é dele que a pessoa está olhando o resultado.
   */
  const arrivedResult = arrived?.result?.ok === true ? arrived.result : null;

  const arrivedNote =
    arrivedResult?.approximated && preset
      ? `${copy.node.approximatedPrefix} ${preset.ratio} ${copy.node.approximatedMiddle} ${arrivedResult.aspectRatio}.`
      : arrivedResult?.character && !arrivedResult.character.hasSheetImage
        ? `${copy.node.noSheetImagePrefix} v${arrivedResult.character.versionNumber} de @${arrivedResult.character.handle} ${copy.node.noSheetImageSuffix}`
        : null;

  /**
   * O que a fila já compromete, quando o saldo pode não alcançar.
   *
   * Cada slot vivo é cobrado pelo preço do **retrato dele**, não pela
   * configuração de agora — por isso o preço sai da requisição congelada de cada
   * um. "Podem ser recusadas" e não "serão": quem decide é o saldo no instante
   * em que cada slot entra em execução, e até lá pode ter entrado crédito.
   */
  const committedSparks = (slots ?? [])
    .filter((slot) => slot.status === "queued" || slot.status === "running")
    .reduce((total, slot) => total + (slotPrice(providers, slot.request) ?? 0), 0);

  const shortOnBalance =
    balance !== null &&
    committedSparks > 0 &&
    committedSparks + quantity * (sizePrice?.sparks ?? 0) > balance;

  /** O mesmo «não dá» do botão, lido também pelo selo do cabeçalho. */
  const generateBlocked =
    queueBlocked ||
    commercialWarning !== null ||
    nothingToDo ||
    backPhotoMissing ||
    promptTooLong ||
    !modelId ||
    !projectId ||
    !sizeOffered;
  const totalSparks = sizePrice ? quantity * sizePrice.sparks : null;
  /** Fechados, os Ajustes dizem quantos estão em uso — o Visual escolhido conta. */
  const adjustmentsInUse = commercial ? 1 + Number(!!fittingView) : activeAdjustments + (estiloKey ? 1 : 0);
  /**
   * «Visual da personagem» (P5c): Base or one of her looks. Only when the
   * mentioned version has looks — a choice with one option is not a choice.
   */
  const lookControl = looks.length > 0 ? (
    <div className="space-y-1">
      <ChoiceRow<string>
        label={t.styles.look.label}
        auto={t.styles.look.base}
        options={looks.map((look) => look.chave)}
        labels={Object.fromEntries(looks.map((look) => [look.chave, look.nome]))}
        value={visualKey}
        onChange={(next) => updateNodeData(id, { visual: next })}
      />
      {lookImage?.bodyFromBase ? (
        <p className="text-[11px] leading-snug text-warning">{t.styles.look.noBody}</p>
      ) : null}
    </div>
  ) : null;
  const characterControl = (
    <CharacterSelect
      id={`character-${id}`}
      prompt={ownPrompt}
      cardPrompt={cardPrompt}
      disabled={governing !== null}
      onChange={(next) => updateNodeData(id, { prompt: next })}
    />
  );

  return (
    <div
      /*
        25rem, de 42 *(16/12/2026 — T1c, uma coluna só)*: o resultado no alto e o
        resto embaixo dele, como no desenho v02. O que segue é o porquê dos 42,
        guardado porque o formato truncando continua sendo verdade nos selects.

        42rem, de 38 *(13/08/2026 — harmonização)*.

        Medido, não estimado: o bloco cresceu 64px e a coluna de resultados 67 —
        moldura de 224 para 291, miniatura de 53 para 70. É a diferença entre
        conferir uma imagem e adivinhá-la. A coluna da esquerda encolheu 16px, o
        "levemente compactado" do briefing.

        O que esses 16px custaram, dito com o número: o seletor de **formato** já
        truncava antes desta mudança e continua truncando depois. A opção mais
        longa ("Instagram Feed · Retrato · 4:5") mede 161px; o campo oferecia 135
        e passou a oferecer 131. Faltavam 26, faltam 30 — e devolver a largura
        inteira levaria a falta para 21, que continua sendo falta. Como o campo é
        curto demais nas três configurações, os 16px foram para onde mudam o que
        se vê. **O conserto de verdade é dar a linha inteira ao formato, e isso é
        trabalho do Passe de UI/UX** — está registrado em `decisoes.md`.
      */
      className={`group/node relative w-[25rem] rounded-xl border bg-surface-raised shadow-lg
                  shadow-black/30 transition-colors
                  ${selected ? "border-accent" : "border-line"}
                  ${frameState.busy ? "node-busy" : ""}`}
    >
      <NodeHeader
        nodeId={id}
        kind="generator"
        title={copy.node.title}
        removeHint={copy.node.remove}
        meta={
          <StatusPill
            state={frameState.busy ? "busy" : generateBlocked ? "blocked" : "ready"}
          />
        }
      />

      {/*
        Uma coluna só (T1c, 16/12/2026 — invariante 12 revista, §3 de
        docs/nodes-geracao.md). De cima para baixo: o resultado, as recentes, o
        prompt, o que vai dar errado, o motor, o que entra no pedido, o botão com
        o preço e os Ajustes. As peças são as mesmas de antes, na ordem nova: o
        pedido que este bloco monta não mudou.
      */}
      <div className="p-3">
        {/* ── 2 · O resultado, no alto ── */}
        <ResultFrame
          image={frameImage}
          attaching={attaching}
          onUseInFlow={() => void handleUseInFlow()}
          // A imagem que a pessoa promoveu ganha da animação, como ganha de tudo.
          generating={
            frameState.generating && !(promotedAssetId !== null && promotedImage)
              ? {
                  ratio: findPreset(frameState.generating.presetId)?.ratio ?? null,
                  view: frameState.generating.view,
                }
              : null
          }
          moreRunning={frameState.moreRunning}
        />

        <ResultGrid
          items={boxes}
          // Só conta como promoção o que a grade consegue mostrar: uma imagem
          // que saiu das dezesseis não pode deixar a frase "vendo uma imagem
          // anterior" acesa sobre uma moldura que já voltou ao normal.
          promotedAssetId={promotedImage ? promotedAssetId : null}
          onPromote={setPromotedAssetId}
          onSeeAll={() => {
            if (projectId) useReferencePicker.getState().browse({ projectId });
          }}
        />

        {/* ── 4 · O prompt ── */}
        {/* ── Prompt principal ───────────────────────────────────────────

            Com um estilo marcado, quem dirige é ele: o campo vira «Dizer algo a
            mais» e nasce recolhido. Um prompt regido por uma ficha fica sempre à
            vista — ele tem dono, e esconder isso seria esconder a ficha. */}
        <WiredPromptNote
          text={cardPrompt}
          total={prompt.length}
          limit={PROMPT_MAX_LENGTH}
        />

        {showOwnField ? (
        <PromptShell
          collapsed={false}
          inUse={keepsOwnText}
          htmlFor={`prompt-${id}`}
        >
          <PromptField
            id={`prompt-${id}`}
            value={ownPrompt}
            onChange={(value) => updateNodeData(id, { prompt: value })}
            /*
              Travado enquanto a ficha rege.

              Deixá-lo editável daria ao produto as duas coisas ao mesmo tempo: um
              gesto de assumir o prompt **e** um jeito de perder o que se escreveu
              sem nunca ter usado, porque a próxima edição da ficha passaria por
              cima. Um campo travado com o destravador ao lado ensina o gesto na
              primeira vez que alguém tenta digitar.
            */
            readOnly={governing !== null}
            toolbar={{ label: governing ? copy.node.promptLabel : copy.node.ownTextLabel }}
          />
          {governing ? null : (
            <p className="mt-1 text-xs leading-snug text-ink-faint">{copy.node.ownTextNote}</p>
          )}
        </PromptShell>
        ) : null}

        {/* ── A ficha que rege este bloco, e como tomar o prompt dela ──── */}
        {governing ? (
          <div className="mt-1 space-y-1">
            <p className="flex items-baseline gap-1.5 text-[10px] leading-relaxed text-ink-faint">
              <span className={governing.directive ? "text-accent" : "text-warning"}>
                {governing.directive
                  ? copy.node.sceneBound(governing.ordem)
                  : copy.node.sceneGone(governing.ordem)}
              </span>
              <button
                type="button"
                onClick={() => cutSceneWire({ generatorId: id })}
                title={copy.node.sceneReleaseHint}
                className="nodrag shrink-0 underline decoration-dotted underline-offset-2
                           transition-colors hover:text-ink"
              >
                {copy.node.sceneRelease}
              </button>
            </p>

            {/* A ponte não anexa foto nenhuma, e diz isso onde atrapalha. */}
            {governing.directive?.produto ? (
              <p className="text-[10px] leading-relaxed text-ink-faint">
                {copy.node.sceneProduct(governing.directive.produto)}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="mt-1 text-[10px] leading-relaxed text-ink-faint">
            {nothingToDo
              ? nothingToDoHint
              : style || commercial
                ? null
                : emptyScene
                  ? copy.node.emptyPromptWithCharacter
                  : showOwnField
                    ? copy.node.promptHint
                    : null}
          </p>
        )}

        {/* ── O fio de ficha esperando resposta ─────────────────────────

            A pergunta da emenda de 18/08/2026, e ela só aparece quando há
            texto a perder: prompt vazio ou idêntico ao da ficha é substituído
            em silêncio, porque um aviso que aparece à toa é um aviso que se
            aprende a fechar sem ler. */}
        {pendingScene ? (
          <div className="mt-1.5 rounded-lg border border-warning/40 bg-warning/10 px-2 py-1.5">
            <p className="text-[10px] leading-relaxed text-ink">
              {copy.node.sceneOverwrite(pendingScene.ordem)}
            </p>
            <div className="mt-1.5 flex gap-1.5">
              <button
                type="button"
                onClick={confirmSceneOverwrite}
                className="nodrag rounded-md bg-accent px-2 py-1 text-[10px] font-medium
                           text-canvas transition-colors hover:bg-accent-hover"
              >
                {copy.node.sceneOverwriteConfirm}
              </button>
              <button
                type="button"
                onClick={clearNotice}
                className="nodrag rounded-md border border-line px-2 py-1 text-[10px]
                           text-ink-muted transition-colors hover:text-ink"
              >
                {copy.node.sceneOverwriteCancel}
              </button>
            </div>
          </div>
        ) : null}


        {/* ── 5 · A linha amarela: o que vai dar errado, num lugar só ── */}
        <div data-warning-line>
          {/* The ceiling, said where the wire was aimed and before anything was
              spent — which is the only moment at which a ceiling is a ceiling.
              Beside the strip it refused to fill, not at the foot of the card. */}
          {refusedWire ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-warning">
              {copy.errors.productOverLimitPrefix} {refusedWire.needed}{" "}
              {copy.errors.productOverLimitMiddle} {refusedWire.free}.{" "}
              {copy.errors.productOverLimitSuffix}
            </p>
          ) : null}

          {/* T1e: the card dropped on the port that does not take it. */}
          <PortRefusalLine nodeId={id} />

          {/* T1e: the consequence of the empty Personagem port — said, never a
              lock. Quiet, because a product shot without anybody is a real
              picture to want. */}
          {!commercial && !mentioned && !sheetWired ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint" data-no-character>
              {t.generation.block.ports.noCharacter}
            </p>
          ) : null}

          {/* O que o estilo precisa e ainda não tem — dito ao lado da faixa onde se
              conserta, e antes do clique. A chave continua nascendo desligada
              (invariante 12); com um produto ligado a um estilo, ligá-la é UM toque
              aqui, em vez de uma imagem paga sem o produto. */}
          {(commercial && muted) || (style && productMuted) ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-warning">
              {commercial ? t.styles.commercial.muted : t.styles.productMuted}{" "}
              <button
                type="button"
                onClick={() => updateNodeData(id, { referencesEnabled: true })}
                className="nodrag font-medium underline underline-offset-2 hover:text-ink"
              >
                {t.styles.productUnmute}
              </button>
            </p>
          ) : commercialWarning ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-warning" data-commercial-warning>
              {commercialWarning}
            </p>
          ) : style && productMissing ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-warning">
              {t.styles.needsProduct(STYLE_MENU[style.key].pt)}
            </p>
          ) : backPhotoMissing ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-warning" data-back-photo-missing>
              {t.styles.backPhotoMissing(styleContext.outfit.missingBack[0] ?? "")}
            </p>
          ) : styleContext.frontHeard ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint" data-front-heard>
              {t.styles.frontHeard}
            </p>
          ) : null}

          {/* O que a fila já compromete, quando o saldo pode não alcançar.
              "Podem" e não "vão": quem decide é o saldo no instante em que cada
              slot entra em execução, e até lá pode ter entrado crédito. */}
          {shortOnBalance ? (
            <p className="mt-1.5 text-center text-[10px] leading-relaxed text-warning">
              {copy.node.queueCommittedPrefix} {committedSparks.toLocaleString("pt-BR")} ⚡{" "}
              {copy.node.queueCommittedSuffix}
            </p>
          ) : null}

          {/* A fila cheia, dita onde a decisão é tomada. */}
          {queueBlocked ? (
            <p className="mt-2 text-[10px] leading-relaxed text-warning">
              {queueRoomMessage(free, quantity)}
            </p>
          ) : null}

          {live > 0 ? (
            <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
              {copy.node.generatingHint}
            </p>
          ) : null}

          {notice ?? arrivedNote ? (
            <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
              {notice ?? arrivedNote}
            </p>
          ) : null}

          {/* A recusa mais recente, por extenso. A caixinha guarda o motivo no
              hover, para conferir depois; esta frase é para entender agora. */}
          {message ?? failureNote ? (
            <p className="mt-2 text-[10px] leading-relaxed text-warning">
              {message ?? failureNote}
            </p>
          ) : null}
        </div>

        {/* ── 6 · O motor ── */}
        <div className="mt-3" data-engine-bar>
          {/* Modelo, formato, qualidade, quantidade e Ajustes — uma barra de
              botões, cada um com o valor em uso (T1h, 17/12/2026). */}
          <ImageConfig
            providers={providers}
            model={model}
            presetId={presetId}
            imageSize={imageSize}
            quantity={quantity}
            minQuantity={MIN_QUANTITY}
            maxQuantity={MAX_QUANTITY}
            onModel={(value) => updateNodeData(id, { modelId: value })}
            onPreset={(value) => updateNodeData(id, { presetId: value })}
            onImageSize={(value) => updateNodeData(id, { imageSize: value })}
            onQuantity={(value) => updateNodeData(id, { quantity: value })}
            trailing={
              <button
                type="button"
                onClick={openAdjustments}
                aria-haspopup="dialog"
                data-adjustments-toggle
                className="nodrag flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface
                           px-2 text-xs text-ink-muted transition-colors hover:border-accent hover:text-ink"
              >
                <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                  <path
                    d="M1.5 3.5h5M9.5 3.5h1M1.5 8.5h1M5.5 8.5h5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <circle cx="8" cy="3.5" r="1.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                  <circle cx="4" cy="8.5" r="1.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                </svg>
                {t.generation.block.adjustments}
                {adjustmentsInUse > 0 ? (
                  <span className="rounded-full bg-accent/20 px-1.5 text-[11px] tabular-nums text-ink">
                    {adjustmentsInUse}
                  </span>
                ) : null}
              </button>
            }
            leading={
              // T1j (18/12/2026): a chave das referências sobe para a barra, antes
              // de Ajustes. As etiquetas de estilo e personagem saíram — o que foi
              // usado aparece no card de Resultado, e o bloco fica enxuto.
              <ReferenceSwitch
                enabled={referencesEnabled}
                count={references.length}
                onEnabledChange={(next) => updateNodeData(id, { referencesEnabled: next })}
              />
            }
          />
        </div>

        {/* ── 7 · O que entra no pedido ── */}
        <div className="mt-3" data-tags>
          {/* ── Referências ──────────────────────────────────────────────── */}
          <ReferenceStrip
            references={references}
            limit={capacity.limit}
            reserved={capacity.reserved}
            // The sheet the mention brings, drawn as image 1 so the numbering
            // explains itself. Read from the same active version the server
            // will resolve — advisory here, authoritative there.
            anchor={anchorSheet}
            enabled={referencesEnabled}
            onAdd={openPicker}
            onChange={(next) => updateNodeData(id, { references: next })}
            onRemove={(index) => removeReference({ nodeId: id, index })}
          />

        </div>

        {/* ── 8 · O botão, com o preço ── */}
        {/* ── O botão, e logo abaixo o que ele custa ─────────────────────

            **Ele não trava mais enquanto a fila anda** *(13/08/2026)*. Não
            fica desabilitado, não vira "Gerando…" e não espera nada: quem
            mostra o progresso são as caixinhas, que sabem mostrar quatro de
            uma vez. Ele só recusa quando o clique **não cabe** na fila — e
            nesse caso diz o número, antes do clique, porque um teto que só
            aparece depois não é teto. */}
        <button
          type="button"
          disabled={generateBlocked}
          title={
            queueBlocked
              ? queueRoomMessage(free, quantity)
              : nothingToDo
                ? nothingToDoHint
                : backPhotoMissing
                  ? t.styles.backPhotoMissing(styleContext.outfit.missingBack[0] ?? "")
                  : commercialWarning ?? undefined
          }
          onClick={handleEnqueue}
          className="nodrag mt-3 h-10 w-full rounded-lg bg-accent text-sm font-medium text-canvas
                     transition-colors hover:bg-accent-hover disabled:cursor-not-allowed
                     disabled:bg-surface-hover disabled:text-ink-faint"
        >
          {totalSparks === null ? copy.node.generate : `${copy.node.generate} · ${totalSparks} ⚡`}
        </button>

        {/* O preço está no botão, multiplicado pela quantidade; o saldo, na barra
            de cima (T1h). Aqui só fala quem não tem preço: cair no preço-base do
            modelo cotaria um número e cobraria outro. */}
        {model && !sizePrice ? (
          <p className="mt-1.5 text-center text-xs leading-relaxed text-warning">
            {copy.errors.unsupportedSize}
          </p>
        ) : null}

        <TimeEstimate timeKey={modelId ? imageTimeKey(modelId, imageSize) : null} />


        {/* ── 9 · Ajustes: o botão está na barra do motor; aqui, a janela ── */}
        {adjustmentsOpen && !libraryOpen ? (
          <BlockDialog
            title={t.generation.block.adjustments}
            note={t.generation.block.imageBar.adjustmentsNote}
            onClose={() => setAdjustmentsOpen(false)}
          >
          <div className="space-y-3" data-adjustments>
            <ChoiceRow<CommercialMode>
              label={t.styles.commercial.label}
              auto={t.styles.commercial.standard}
              options={COMMERCIAL_MODES}
              labels={t.styles.commercial.modes}
              value={commercial}
              onChange={(next) => {
                if (next !== commercial) updateNodeData(id, { commercial: next });
              }}
            />

            {commercial && plan ? (
              <>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {t.styles.commercial.hints[commercial]}
                </p>
                {/* A catalog request with a mention needs a way to remove it. */}
                {commercial === "provador_virtual" || mentions.length > 0 ? characterControl : null}
                {commercial === "provador_virtual" ? lookControl : null}
                {commercial === "provador_virtual" ? (
                  <FittingControls
                    resolved={plan.view}
                    value={fittingView}
                    onChange={(next) => updateNodeData(id, { fittingView: next })}
                  />
                ) : null}
                <CommercialPreview
                  mode={commercial}
                  plan={plan}
                  prompt={prompt}
                  warning={commercialWarning}
                  onUnmute={muted ? () => updateNodeData(id, { referencesEnabled: true }) : null}
                  request={promptTooLong ? null : generationRequest()}
                  versionId={commercialAnchor.versionId}
                />
                {readImageStyle(data.style) || estiloKey || activeAdjustments > 0 ? (
                  <p className="text-[11px] leading-snug text-ink-faint">
                    {t.styles.commercial.paused}
                  </p>
                ) : null}
              </>
            ) : (
            <>
            {/* ── Estilo e personagem ───────────────────────────────────────

                Antes da configuração, porque são as duas coisas que qualquer pessoa
                sabe dizer: que tipo de imagem, e quem aparece nela. O resto do
                bloco já nasce com uma resposta. */}
            <div className="grid grid-cols-2 gap-2">
              <StyleSelect
                id={`content-style-${id}`}
                value={style?.key ?? null}
                libraryFor={id}
                onChange={(key) => updateNodeData(id, { style: withImageStyleKey(style, key) })}
              />
              {characterControl}
            </div>
            {lookControl}

            <div className="grid grid-cols-2 gap-2">
              <div>
                {/* Where the style comes from belongs to the label; what it is
                    belongs to the value. Reading "Da personagem · Fotorrealista"
                    inside the option asked one control to answer two questions, and
                    made the inherited value look like a different style from the
                    explicit one of the same name. */}
                <label
                  htmlFor={`style-${id}`}
                  className="mb-1 block truncate text-[11px] font-medium text-ink-muted"
                >
                  {copy.node.styleLabel}
                  <span className="font-normal text-ink-faint">
                    {" · "}
                    {estiloKey
                      ? copy.node.styleFromNode
                      : mentioned
                        ? copy.node.styleFromCharacter
                        : copy.node.styleFromDefault}
                  </span>
                </label>
                <select
                  id={`style-${id}`}
                  value={estiloKey ?? ""}
                  onChange={(event) =>
                    updateNodeData(id, { estiloKey: event.target.value === "" ? null : event.target.value })
                  }
                  className={SELECT_CLASS}
                >
                  {/* Never an empty or "none" option: the node picks *which* style,
                      never whether there is one (compilation rule 11). */}
                  <option value="">{inheritedStyle.pt}</option>
                  {ESTILO_RENDERIZACAO.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.pt}
                    </option>
                  ))}
                </select>
              </div>

            </div>
            {/* Rule 4 of §6, exercised. Unlike the style selector, "Auto" here is a
                plain word on purpose: showing the inherited value would be honest
                only in "padrões" mode — in a directed scene the sheet's default
                does not enter at all, so a label promising it would lie half the
                time. */}
            <div>
              {/* Dentro dos Ajustes (T1c), um título e não outro botão: uma caixa
                  recolhida dentro de outra esconderia o que se acabou de abrir. */}
              <p className="text-[11px] font-medium text-ink-muted">
                {style ? t.styles.adjustments : copy.node.sceneAdjustments}
                <span className="font-normal text-ink-faint">
                  {" · "}
                  {style ? t.styles.adjustmentsNote : copy.node.sceneAdjustmentsOptional}
                </span>
              </p>

              {adjustmentsOpen ? (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {style ? (
                    <div className="col-span-2 space-y-2.5">
                      <ImageStyleAdjustments
                        style={style}
                        context={styleContext}
                        onChange={(next) => updateNodeData(id, { style: next })}
                      />
                    </div>
                  ) : (
                    <div className="col-span-2">
                      <label
                        htmlFor={`angle-${id}`}
                        className="mb-1 block text-[11px] font-medium text-ink-muted"
                      >
                        {copy.node.cameraAngleLabel}
                        {anglePaused ? (
                          <span className="font-normal text-warning">
                            {" · "}
                            {copy.node.anglePaused}
                          </span>
                        ) : null}
                      </label>
                      <select
                        id={`angle-${id}`}
                        value={anguloKey ?? ""}
                        // Two controls over one axis, and the image outranks the
                        // word. The selector says so instead of being quietly
                        // ignored — see buildCanvasPrompt for the rule.
                        disabled={anglePaused}
                        title={anglePaused ? copy.node.anglePausedHint : undefined}
                        onChange={(event) =>
                          updateNodeData(id, {
                            anguloKey: event.target.value === "" ? null : event.target.value,
                          })
                        }
                        className={SELECT_CLASS}
                      >
                        <option value="">{copy.node.adjustmentAuto}</option>
                        {ANGULO_CAMERA.map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.pt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor={`lighting-${id}`}
                      className="mb-1 block text-[11px] font-medium text-ink-muted"
                    >
                      {copy.node.lightingLabel}
                    </label>
                    <select
                      id={`lighting-${id}`}
                      value={iluminacaoKey ?? ""}
                      onChange={(event) =>
                        updateNodeData(id, {
                          iluminacaoKey: event.target.value === "" ? null : event.target.value,
                        })
                      }
                      className={SELECT_CLASS}
                    >
                      <option value="">{copy.node.adjustmentAuto}</option>
                      {ILUMINACAO.map((option) => (
                        <option key={option.key} value={option.key}>
                          {option.pt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {asksExpression ? (
                    <div>
                      <label
                        htmlFor={`expression-${id}`}
                        className="mb-1 block text-[11px] font-medium text-ink-muted"
                      >
                        {copy.node.expressionLabel}
                      </label>
                      <select
                        id={`expression-${id}`}
                        value={expressaoKey ?? ""}
                        onChange={(event) =>
                          updateNodeData(id, {
                            expressaoKey: event.target.value === "" ? null : event.target.value,
                          })
                        }
                        className={SELECT_CLASS}
                      >
                        <option value="">{copy.node.adjustmentAuto}</option>
                        {EXPRESSAO.map((option) => (
                          <option key={option.key} value={option.key}>
                            {option.pt}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  {style ? null : (
                    <p className="col-span-2 text-[10px] leading-relaxed text-ink-faint">
                      {copy.node.sceneAdjustmentsHint}
                    </p>
                  )}
                </div>
              ) : null}

              {/* O que está marcado, numa linha — é tudo que se lê do pedido. */}
              {style ? (
                <p className="mt-1.5 text-[10px] leading-snug text-ink-muted" data-style-summary>
                  {/* Só o que vai entrar: um ajuste em pausa não aparece como escolhido. */}
                  {imageStyleSummary(
                    {
                      ...style,
                      angle: styleContext.poseHeard ? null : style.angle,
                      scenario:
                        styleContext.scenarioHeard || styleContext.frontHeard ? null : style.scenario,
                      body: styleContext.hasIdentity || styleContext.frontHeard ? null : style.body,
                      frame: styleContext.poseHeard || !asksFrame(style.key) ? null : style.frame,
                      mirror:
                        resolveMirror({ choice: style, ...styleContext }) === style.mirror
                          ? style.mirror
                          : null,
                    },
                    { finish: isPhotographicVisual(styleContext.visualKey) },
                  )}
                </p>
              ) : null}
            </div>

            </>
            )}
          </div>
          </BlockDialog>
        ) : null}
      </div>

      {/* Decision N1: the connector is always visible on the edge, and clicking
          it opens the right action rather than merely being a socket. It also
          accepts an edge from a Resultado — the same reference, arriving from
          the canvas instead of from the gallery. */}
      {/* T1e: the named ports, top to bottom — Personagem, Cena, Produto,
          Cenário, Pose, Referência, Texto. */}
      <BlockPorts nodeId={id} blockType="generator" />

      <Handle
        type="source"
        position={Position.Right}
        title={copy.node.outputHandle}
        className="!size-2.5 !border-2 !border-canvas !bg-accent"
      />
    </div>
  );
}

/*
 * `px-1.5` e não `px-2` desde a harmonização de 13/08/2026 — a compactação
 * horizontal do briefing, feita onde ela de fato aparece.
 *
 * A coluna da esquerda encolheu 16px para a de resultados crescer, e os
 * seletores são justamente os campos onde 16px viram reticências. Estreitar o
 * respiro lateral de 8px para 6px de cada lado devolve 4 dos 16 ao texto — não
 * o bastante para o formato caber (ver o comentário da largura do bloco), mas o
 * bastante para nenhum **outro** campo passar a truncar: estilo sobra 34px e
 * qualidade sobra 69px depois da mudança.
 */
const SELECT_CLASS =
  "nodrag w-full rounded-lg border border-line bg-surface px-1.5 py-1.5 text-xs text-ink " +
  "transition-colors hover:border-line-strong focus:border-accent focus:outline-none " +
  "disabled:cursor-not-allowed disabled:opacity-50";

/**
 * A imagem de uma caixinha da grade, para a moldura.
 *
 * Com `assetId` nulo devolve a primeira imagem da lista — que, sendo a lista
 * ordenada do mais novo para o mais velho, é a mais recente que este bloco tem.
 * Caixinhas gerando ou recusadas são puladas: elas não são uma imagem, e a
 * moldura só sabe mostrar imagem.
 */
/** Um slot da fila, do jeito que a grade desenha. */
function boxOf(slot: QueueSlot): ResultBoxState {
  if (slot.status === "queued") return { status: "queued" };
  if (slot.status === "running") return { status: "running" };

  if (slot.result?.ok) {
    return {
      status: "ready",
      assetId: slot.result.assetId,
      generationId: slot.result.generationId,
      url: slot.result.url,
      label: null,
    };
  }

  return {
    status: "failed",
    message: slot.result ? failureMessage(slot.result) : copy.errors.failed,
  };
}

/**
 * O preço de um slot, pelo retrato dele.
 *
 * Do catálogo, como todo preço nesta casa — e da requisição **congelada**, não
 * da configuração de agora: um slot pedido em 2K continua custando 2K depois de
 * alguém trocar o seletor para 1K. Null quando o catálogo ainda não carregou ou
 * quando o modelo não vende aquele tamanho, e null soma zero: a linha existe
 * para avisar sobre saldo, e um aviso que chuta um número é pior que nenhum.
 */
function slotPrice(
  providers: ReturnType<typeof useImageCatalog>,
  request: { modelId: string; imageSize: string },
): number | null {
  const model = findModel(providers, request.modelId);

  return model?.sizes.find((entry) => entry.size === request.imageSize)?.sparks ?? null;
}

/** Por que este clique não coube — com os dois números que explicam. */
function queueRoomMessage(free: number, quantity: number): string {
  if (free <= 0) return copy.node.queueFull;

  const unidade = free === 1 ? copy.node.queueNoRoomSingular : copy.node.queueNoRoomPlural;

  return `${copy.node.queueNoRoomPrefix} ${free} ${unidade} ${quantity}. ${copy.node.queueNoRoomSuffix}`;
}

function findImage(
  boxes: readonly ResultBoxState[],
  assetId: string | null,
): FrameImage | null {
  for (const box of boxes) {
    if (box.status !== "ready") continue;
    if (assetId !== null && box.assetId !== assetId) continue;

    return { assetId: box.assetId, generationId: box.generationId, url: box.url };
  }

  return null;
}

/** 1 to 4, whatever a saved graph or a stale bundle happens to carry. */
function clampQuantity(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return MIN_QUANTITY;

  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.round(value)));
}

/** The prompt field's frame: in plain sight, or folded under «Dizer algo a mais». */
function PromptShell({
  collapsed,
  inUse,
  htmlFor,
  children,
}: {
  collapsed: boolean;
  /** There is text besides the character's name — a folded field must not hide it. */
  inUse: boolean;
  htmlFor: string;
  children: ReactNode;
}) {
  if (collapsed) {
    return (
      <div className="mt-3">
        <Collapsible
          title={t.styles.extra}
          note={inUse ? t.styles.extraInUse : t.styles.extraNote}
          startOpen={inUse}
        >
          {children}
        </Collapsible>
      </div>
    );
  }

  // O rótulo mora no alto da caixa compacta, junto de Colar, Copiar e Ampliar (T1c);
  // `htmlFor` segue no contrato porque o rótulo continua apontando para o campo.
  void htmlFor;
  return <div className="mt-3">{children}</div>;
}

/** The sentence for each way a generation can fail, in the user's own terms. */
function failureMessage(result: Extract<CanvasGenerationResult, { ok: false }>): string {
  const errors = copy.errors;

  switch (result.reason) {
    case "insufficient_balance":
      return `${errors.insufficientPrefix} ${result.neededSparks ?? 0} ⚡ ${errors.insufficientMiddle} ${result.balanceSparks ?? 0} ⚡.`;
    case "not_configured":
      return errors.notConfigured;
    case "empty_request":
      return errors.emptyRequest;
    case "empty_character":
      return errors.emptyCharacter;
    case "unknown_visual":
      return `${errors.unknownVisualPrefix} @${result.handle ?? ""} ${errors.unknownVisualSuffix}`;
    case "unknown_handle":
      return `${errors.unknownHandlePrefix} @${result.handle ?? ""} ${errors.unknownHandleSuffix}`;
    case "not_linked":
      return `${errors.notLinkedPrefix} @${result.handle ?? ""} ${errors.notLinkedSuffix}`;
    case "no_version":
      return `${errors.noVersionPrefix} @${result.handle ?? ""} ${errors.noVersionSuffix}`;
    case "unknown_version":
      return `${errors.unknownVersionPrefix} @${result.handle ?? ""} ${errors.unknownVersionSuffix}`;
    case "multiple_characters":
      return errors.multipleCharacters;
    case "unsupported_size":
      return errors.unsupportedSize;
    case "unauthenticated":
      return errors.unauthenticated;
    case "too_many_references":
      return `${errors.tooManyReferencesPrefix} ${result.limit ?? 0} ${errors.tooManyReferencesSuffix}`;
    case "back_photo_missing":
      return t.styles.backPhotoMissing("");
    case "missing_reference":
      return errors.missingReference;
    case "translation_failed":
      return errors.translationFailed;
    case "refused":
      return errors.refused;
    case "blocked":
      return errors.blocked;
    case "no_image":
      return errors.noImage;
    case "invalid_image":
      return errors.invalidImage;
    case "provider_timeout":
      return errors.providerTimeout;
    case "provider_failure":
      return errors.providerFailure;
    case "invalid":
      return errors.invalid;
    default:
      return errors.failed;
  }
}
