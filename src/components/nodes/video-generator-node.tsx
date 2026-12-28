"use client";

import { clipSchema } from "@/lib/video/motion-control-model";
import { motionModel } from "@/lib/video/motion-models";
import { Handle, Position, useReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { useCallback, useEffect, useState } from "react";

import {
  StatusPill,
  VideoBalanceNotice,
  ToolButton,
} from "@/components/nodes/block-parts";
import { GeneratingFrame, useNow } from "@/components/nodes/generating-frame";
import { BlockPorts, PortRefusalLine } from "@/components/nodes/block-ports";
import { DownloadButton } from "@/components/nodes/download-button";
import { NodeHeader } from "@/components/nodes/node-header";
import { BlockDialog, HoverTip } from "@/components/nodes/pop-menu";
import { ChoiceRow } from "@/components/nodes/choice-controls";
import { FITTING_ACTIONS, fittingMotionIssue, motionPreview, readFittingAction, type FittingAction } from "@/lib/styles/fitting-motion";
import { VideoStylePanel } from "@/components/nodes/style-picker";
import { TimeEstimate } from "@/components/nodes/time-estimate";
import { useResultColumn } from "@/components/nodes/use-result-column";
import { WiredPromptNote } from "@/components/nodes/wired-prompt-note";
import { useVideoCatalog } from "@/components/nodes/use-video-catalog";
import { VideoConfig } from "@/components/nodes/video-config";
import { garantirQuadroDerivado } from "@/lib/assets/derive-frame";
import { signAssets } from "@/lib/assets/sign-batch";
import { type LastFrameFailure } from "@/lib/assets/last-frame";
import { openingVideos } from "@/lib/canvas/opening";
import { joinPrompt, wiredPrompt } from "@/lib/canvas/prompt-cards";
import { useCanvasStore } from "@/lib/canvas/store";
import { PROMPT_MAX_LENGTH } from "@/lib/generation/capacity";
import { useGenerationTick } from "@/lib/generation/generation-feed";
import { originalFrontNode, videoViewPair } from "@/lib/canvas/video-view-pair";
import { loadResultCard, listNodeVideos, type VideoJobRow } from "@/lib/generation/history";
import { findMentions } from "@/lib/generation/mentions";
import { videoFrameState } from "@/lib/generation/progress";
import { durationLabel, estimateFor, videoTimeKey } from "@/lib/generation/timing";
import { refreshGenerationTimes, useGenerationTimes } from "@/lib/generation/timing-store";
import { useBusyNodes } from "@/lib/canvas/busy-nodes";
import {
  reconcileVideo,
  requestVideoGeneration,
  type VideoGenerationFailure,
} from "@/lib/generation/video-contract";
import { t } from "@/lib/i18n/pt-BR";
import { useBalance } from "@/lib/sparks/balance-store";
import { useStyleLibrary } from "@/lib/styles/library-store";
import { EXTRA_TEXT_MAX, readVideoStyle } from "@/lib/styles/menu";
import { REFRAME_RATIOS } from "@/lib/video/framing";
import { resolveVideoChoice } from "@/lib/video/video-options";

const copy = t.videoNode;

/** Largura do card de Input de Imagem (`w-56`), só para centralizar a tela nele. */
const INPUT_CARD_WIDTH = 224;

/** Largura deste próprio bloco (`w-[25rem]`, T1c), para enquadrar o par recém-criado. */
const VIDEO_NODE_WIDTH = 400;

/**
 * O bloco Gerar Vídeo — a estreia do assíncrono na tela.
 *
 * ---------------------------------------------------------------------------
 * O estado vivo deste bloco é o BANCO, e não um store no cliente
 * ---------------------------------------------------------------------------
 *
 * O bloco de imagem tem uma fila em `lib/generation/queue.ts`, e está certo: lá
 * a intenção de gerar quatro imagens **só existe no navegador** até cada
 * requisição sair. O banco não sabe o que foi pedido enquanto não é feito, então
 * alguém do lado de cá precisa lembrar.
 *
 * Aqui é o contrário, e a inversão é o ciclo inteiro: **a linha nasce antes de o
 * provedor ser chamado.** No primeiro milissegundo já existe um `queued` no
 * banco, com dono, projeto e node. Uma fila no cliente seria uma segunda cópia —
 * pior — de um estado que o banco guarda melhor: morreria na troca de aba, não
 * sobreviveria a um reload, e discordaria do banco no instante em que o webhook
 * chegasse com a aba fechada.
 *
 * Então este componente **não guarda trabalho nenhum**. Ele lê `listNodeVideos`,
 * e o Realtime lhe diz quando reler. É por isso que fechar a aba no meio de uma
 * geração e voltar depois mostra o vídeo pronto sem nada de especial acontecer:
 * não há o que recuperar, porque não havia o que perder.
 *
 * ---------------------------------------------------------------------------
 * A anatomia é a normativa da §3, com quatro ausências deliberadas
 * ---------------------------------------------------------------------------
 *
 * cabeçalho (com o tempo e o custo do último vídeo) → resultado → o que vai dar
 * errado → a barra do motor → a imagem de partida → o botão com o preço →
 * Ajustes, numa janela (T1g, 17/12/2026). O texto entra por um card, na porta
 * amarela; «Continuar deste vídeo» é a saída da borda direita. **Sem quantidade
 * e sem ajustes de cena** — e nenhuma das duas é economia de trabalho:
 *
 *   quantidade   um clique, um vídeo. Um clipe custa centenas de Sparks, e uma
 *                grade de dezesseis seria milhares de intenção numa tela
 *   ajustes      são vocabulário do compilador de personagem, e aqui a
 *                personagem entra pela imagem
 *
 * **Formato e qualidade ENTRARAM em 14/12/2026** (decisão do dono: «tudo precisa
 * ser possível configurar antes de enviar para geração»). Até ali o bloco dizia
 * que a resolução era propriedade do endpoint e a proporção, da imagem — verdade
 * para o Kling 2.1, o único modelo de então. Com Kling 3 e 4, Seedance e Veo no
 * catálogo, resolução, duração, som e (onde o modelo deixa) proporção são
 * escolhas, e moram em `video-config.tsx`. «Da imagem» continua sendo o padrão
 * da proporção: cortar o que a pessoa enquadrou só acontece se ela pedir.
 */

export type VideoGeneratorNodeData = {
  phoneGaze?: boolean;
  prompt?: string;
  /**
   * Os vídeos deste bloco que já viraram cartão na coluna (T1a, 16/12/2026).
   *
   * No grafo, e não na memória: o vídeo leva minutos, e a página pode ter sido
   * fechada e aberta no meio. Guardar o que já foi posto é o que impede um
   * cartão apagado de propósito de voltar.
   */
  placedResults?: string[];
  modelId?: string | null;
  /** O modelo que copia movimento, guardado à parte: soltar o fio devolve o de sempre. */
  motionModelId?: string | null;
  /**
   * A configuração do clipe (14/12/2026). Guardada como a pessoa a escolheu, e
   * **reencaixada** no que o modelo atual vende a cada leitura: trocar de modelo
   * não apaga a vontade, e voltar a ele a devolve. Ausente = o padrão do modelo.
   */
  durationSeconds?: number | null;
  resolution?: string | null;
  withAudio?: boolean;
  /** Nula = a proporção da imagem de partida. */
  aspectRatio?: string | null;
  /** O still que será animado. Chega **por fio**, nunca por seletor interno. */
  sourceAssetId?: string | null;
  /** De qual card ele veio — para o bloco dizer a origem e o fio vivo achá-lo. */
  sourceNodeId?: string | null;
  /** A imagem de costas (E5c), opcional. Chega pelo fio da entrada «De costas». */
  backAssetId?: string | null;
  backNodeId?: string | null;
  /**
   * O estilo e os ajustes (15/12/2026) — chaves do catálogo, nunca frases. Lido
   * sempre por `readVideoStyle`: um canvas salvo pode trazer qualquer coisa.
   */
  style?: unknown;
  fittingAction?: FittingAction | null;
  /**
   * Quem escolheu: a imagem ligada ("image") ou a pessoa ("user"). Só o que veio
   * da imagem é trocado quando a imagem troca — o que a pessoa marcou fica.
   */
  styleFrom?: "image" | "user" | null;
  /**
   * O fluxo pronto da biblioteca (E4): o Gerar Imagem cujo Resultado este bloco
   * espera. Quando o Resultado nasce, o store o liga aqui e limpa o campo.
   */
  awaitsResultOf?: string | null;
};

export type VideoGeneratorNodeType = Node<VideoGeneratorNodeData, "video-generator">;

/**
 * Quantos trabalhos vivos um bloco aceita ao mesmo tempo.
 *
 * Quatro, e não os dezesseis da grade de imagens: um vídeo custa 210 ⚡, então
 * dezesseis vivos seriam 3.360 ⚡ de intenção pendurada numa tela. O teto protege
 * o ritmo e a atenção de quem olha — o dinheiro quem protege é o banco.
 */
const MAX_LIVE_VIDEOS = 4;

/**
 * Onde fica a saída «Continuar», medida do alto do bloco: o meio da moldura do
 * vídeo (cabeçalho de 37 px, 12 de respiro e metade dos 376 da moldura).
 */
const CONTINUE_PORT_TOP = 237;

/**
 * A partir de quando o botão de reconciliar aparece.
 *
 * Noventa segundos porque um clipe de 5s leva de 60 a 180: antes disso o botão
 * ofereceria ansiedade em vez de conserto, e uma tela que oferece conserto para
 * o que está funcionando ensina a desconfiar do que está normal.
 */
const RECONCILE_AFTER_SECONDS = 90;

/**
 * Desde quando um vídeo pronto vira cartão sozinho. Os de antes ficam onde
 * sempre ficaram — no histórico do bloco —, senão abrir um canvas antigo
 * plantaria um cartão por vídeo que ele já fez.
 */
const COLUMN_SINCE = "2026-12-16T00:00:00";
/** Quantos ids guardar: mais que o histórico que o bloco lê. */
const PLACED_KEPT = 60;

function isLive(job: VideoJobRow): boolean {
  return job.status === "queued" || job.status === "running";
}

export function VideoGeneratorNode({ id, data, selected }: NodeProps<VideoGeneratorNodeType>) {
  const providers = useVideoCatalog();
  const projectId = useCanvasStore((state) => state.projectId);
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);
  const placeResult = useResultColumn(id);
  const addContinuation = useCanvasStore((state) => state.addContinuation);
  const balance = useBalance((state) => state.sparks);
  const tick = useGenerationTick(id);
  // Para levar a tela até o card que "Continuar deste vídeo" acabou de criar.
  const { setCenter, getZoom } = useReactFlow();

  const [jobs, setJobs] = useState<VideoJobRow[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState<string | null>(null);
  /** O elo em curso: ler o quadro, subir e registrar leva um instante visível. */
  const [continuing, setContinuing] = useState(false);
  const [continueNote, setContinueNote] = useState<string | null>(null);

  const ownPrompt = data.prompt ?? "";
  /** As palavras que chegam por fio, lidas dos cards e nunca copiadas para cá. */
  const cardPrompt = useCanvasStore((state) => wiredPrompt(state.nodes, state.edges, id));
  const prompt = joinPrompt(cardPrompt, ownPrompt);
  const sourceAssetId = data.sourceAssetId ?? null;
  const backAssetId = data.backAssetId ?? null;
  const wiredMotion = useCanvasStore(state=>{
    const inputs = state.edges.filter(edge=>edge.target===id && state.nodes.some(n=>n.id===edge.source && n.type==="input-motion"));
    if (!inputs.length) return null;
    if (inputs.length>1) return "multiple";
    return state.nodes.find(n=>n.id===inputs[0].source);
  });
  const copying = !!wiredMotion;
  const clip = clipSchema.safeParse(wiredMotion && wiredMotion!=="multiple" ? wiredMotion.data.motion : null).data;
  const fittingAction = copying ? null : readFittingAction(data.fittingAction);
  const savedStyle = readVideoStyle(data.style);
  const style = copying || fittingAction ? null : savedStyle;
  /** Fechados, os Ajustes dizem quantos estão em uso: o estilo e o que se marcou nele. */
  const adjustmentsInUse = fittingAction ? 1 : style
    ? 1 + [style.movement, style.camera, style.finish].filter((key) => key !== null).length
    : 0;
  // Ajustes abre numa janela (T1g): o botão diz quantos estão em uso.
  const [adjustmentsOpen, setAdjustmentsOpen] = useState(false);
  const openAdjustments = () => setAdjustmentsOpen(true);
  // A biblioteca de estilos é outra janela: enquanto ela está aberta, esta sai da
  // frente — e volta quando ela fecha, com o estilo que a pessoa trouxe de lá.
  const libraryOpen = useStyleLibrary((state) => state.target !== null);

  /**
   * O texto deixou de ser um campo do bloco (T1g): entra por um card de Texto, na
   * porta amarela. O campo só continua à vista no bloco que **já tinha** texto
   * escrito — apagar em silêncio o que alguém escreveu mudaria o próximo vídeo
   * dele sem ninguém pedir.
   */
  const [keepsOwnText] = useState(() => (data.prompt ?? "").trim() !== "");
  const promptLimit = style ? EXTRA_TEXT_MAX : PROMPT_MAX_LENGTH;

  // -------------------------------------------------------------------------
  // O catálogo decide o modelo, a duração e o preço — nesta ordem
  // -------------------------------------------------------------------------
  const models = providers.filter((provider) => provider.status === "ready").flatMap((p) => p.models).filter((entry) => (motionModel(entry.slug) !== null) === copying);
  const model = models.find((entry) => entry.id === (copying ? data.motionModelId : data.modelId)) ?? models.find((m) => m.isDefault) ?? models[0] ?? null;
  // A escolha guardada, reencaixada no que ESTE modelo vende: resolução que ele
  // não tem vira a padrão, duração que ele não tem vira a mais próxima, som que
  // ele não gera é desligado. O que sai daqui é sempre uma linha do catálogo —
  // a mesma que o servidor vai procurar —, e o preço é o dela.
  const option = copying ? model?.videoOptions.find(o=>o.seconds===clip?.seconds && !o.withAudio) ?? null : model
    ? resolveVideoChoice(model.videoOptions, {
        seconds: data.durationSeconds ?? undefined,
        resolution: data.resolution ?? undefined,
        withAudio: data.withAudio ?? false,
      })
    : null;
  // A barra existe antes de o trecho existir: até lá mostra o que o modelo vende,
  // e o botão fica sem preço.
  const barOption = option ?? (copying && model ? resolveVideoChoice(model.videoOptions) : null);
  /** O modelo que não lê texto (DreamActor) recebe o pedido sem ele, e a tela avisa. */
  const readsText = !copying || motionModel(model?.slug)?.readsText !== false;
  const sentPrompt = readsText ? prompt.trim() : "";
  const phoneGaze = copying && readsText && data.phoneGaze === true;
  // A proporção é da pessoa em todo modelo (T1g): as do modelo viajam no pedido,
  // e as outras a casa cumpre recortando a imagem de partida, no servidor. O
  // modelo com lista própria que não cobre as da casa (Veo) oferece só a dele; a
  // escolha que ele não entrega cai em «Da imagem», com aviso, e não se apaga.
  const offered: readonly string[] = model?.aspectRatios.length ? model.aspectRatios : REFRAME_RATIOS;
  const aspectRatio = model && data.aspectRatio && offered.includes(data.aspectRatio) ? data.aspectRatio : null;
  const droppedRatio = model?.aspectRatios.length && data.aspectRatio && !aspectRatio ? data.aspectRatio : null;
  const price = option?.sparks ?? 0;

  // -------------------------------------------------------------------------
  // Os trabalhos, lidos do banco — e relidos quando o Realtime avisa
  // -------------------------------------------------------------------------
  const reload = useCallback(() => {
    if (!projectId) return;

    void listNodeVideos({ projectId, nodeId: id }).then(setJobs);
  }, [projectId, id]);

  useEffect(() => {
    if (tick > 0) {
      reload();
      refreshGenerationTimes();
      return;
    }

    // The first read came with the page (`lib/canvas/opening.ts`).
    let cancelled = false;

    void openingVideos(id).then((opened) => {
      if (cancelled) return;

      if (opened) setJobs(opened);
      else reload();
    });

    return () => {
      cancelled = true;
    };
    // `tick` é a dependência que importa: ele sobe quando o banco avisa que
    // nasceu ou mudou uma geração deste node — que é exatamente quando a
    // resposta desta consulta pode ter mudado, e nunca antes.
  }, [reload, tick, id]);

  // -------------------------------------------------------------------------
  // O vídeo pronto vem para a frente (T1a)
  // -------------------------------------------------------------------------
  const placed = data.placedResults;

  useEffect(() => {
    const done = new Set(placed ?? []);
    const fresh = jobs.filter(
      (job) =>
        job.status === "succeeded" &&
        job.assetId !== null &&
        !done.has(job.generationId) &&
        job.createdAt >= COLUMN_SINCE,
    );

    if (fresh.length === 0) return;

    // Marca primeiro: pôr espera a legenda do servidor, e o efeito roda de novo
    // no meio — sem a marca, o mesmo vídeo nasceria duas vezes.
    updateNodeData(id, {
      placedResults: [...done, ...fresh.map((job) => job.generationId)].slice(-PLACED_KEPT),
    });

    for (const job of fresh) {
      void placeResult({
        assetId: job.assetId as string,
        generationId: job.generationId,
        kind: "video",
        byClick: false,
      });
    }
  }, [jobs, placed, id, updateNodeData, placeResult]);

  // -------------------------------------------------------------------------
  // O still conectado
  // -------------------------------------------------------------------------
  const stillUrl = useThumb(sourceAssetId);
  const backUrl = useThumb(backAssetId);
  /** Ligada, e de um modelo que a recebe: só assim ela entra no pedido. */
  const backInUse =
    backAssetId !== null && backAssetId !== sourceAssetId && model?.secondView === true;
  // Older P6.3 results have the angle but not the lineage on the canvas.
  const rear = useCanvasStore(state => backInUse
    ? state.nodes.find(n => n.id === data.backNodeId && n.type === "result" &&
        n.data.assetId === backAssetId && n.data.fittingView === "costas")?.data
    : undefined);
  const legacyId = rear && rear.fittingFrontId === undefined && typeof rear.generationId === "string"
    ? rear.generationId : null;
  const [origin, setOrigin] = useState<{ id: string; back: string; front: string | null } | null>(null);
  useEffect(() => {
    if (!legacyId || !backAssetId) return;
    let active = true;
    const finish = (front: string | null) => {
      if (active) setOrigin({ id: legacyId, back: backAssetId, front });
    };
    void loadResultCard(legacyId).then(({ fitting }) => {
      finish(fitting?.assetId === backAssetId ? fitting.frontAssetId : null);
    }).catch(() => finish(null));
    return () => { active = false; };
  }, [legacyId, backAssetId]);
  const resolved = legacyId && origin?.id === legacyId && origin.back === backAssetId ? origin : null;
  const expected = typeof rear?.fittingFrontId === "string" ? rear.fittingFrontId : resolved?.front ?? null;
  const pairStatus = legacyId && !resolved ? "checking" : videoViewPair(sourceAssetId, expected, backAssetId);
  const originalId = useCanvasStore(state => originalFrontNode(state.nodes, expected));
  const backModels = models.filter((entry) => entry.secondView).map((entry) => entry.displayName);

  // -------------------------------------------------------------------------
  // O que o botão sabe antes do clique
  // -------------------------------------------------------------------------
  const live = jobs.filter(isLive);

  /**
   * T1b — o gerando à vista, pela mesma regra do bloco de imagem: a moldura
   * anima no formato escolhido enquanto o vídeo mais novo pedido não tem arquivo,
   * o bloco acende e os fios que entram nele correm.
   */
  const timed = useGenerationTimes((state) => state.timed);
  const now = useNow(live.length > 0);
  const frameState = videoFrameState(
    jobs,
    now,
    model && option
      ? estimateFor(timed, videoTimeKey(model.id, option.seconds, option.resolution))
      : null,
  );
  const setBusy = useBusyNodes((state) => state.setBusy);

  useEffect(() => {
    setBusy(id, frameState.busy);
  }, [id, frameState.busy, setBusy]);

  useEffect(() => () => setBusy(id, false), [id, setBusy]);

  const hasMention = findMentions(sentPrompt).length > 0;
  const queueFull = live.length >= MAX_LIVE_VIDEOS;
  // `null` é "a página ainda não semeou a carteira", não "zero". Bloquear nesse
  // instante seria recusar por um número que ainda não foi lido — e o servidor
  // confere o saldo de novo de qualquer jeito, na submissão.
  const noBalance = price > 0 && balance !== null && balance < price;

  const motionIssue = fittingMotionIssue(fittingAction, backInUse);
  const motion = copy.fittingMotion;
  const motionSummary = fittingAction ? (
    <div className="space-y-1 text-xs leading-relaxed text-ink-muted" data-fitting-action={fittingAction}>
      <p><strong>{motion.previewLabel}</strong> · {motion.preview[motionPreview(fittingAction, !!prompt.trim())]}</p>
      {motionIssue ? <p role="alert" className="text-warning">{motion.needsBack}</p> : null}
      {fittingAction === "giro" && option && option.seconds < 6 ? <p className="text-warning">{motion.short}</p> : null}
    </div>
  ) : null;
  const blocked = copying && !clip ? "motion_pending" : motionIssue ?? (
    !model || !option
      ? "no_model"
      : !sourceAssetId
        ? "no_still"
        : hasMention
          ? "mention"
          : cardPrompt !== "" && sentPrompt.length > promptLimit
            ? "too_long"
            : queueFull
              ? "queue_full"
              : noBalance
                ? "balance"
                : null);

  async function generate() {
    if (!projectId || !model || !option || !sourceAssetId || blocked || submitting) return;

    setSubmitting(true);
    setMessage(null);

    const result = await requestVideoGeneration({
      projectId,
      workflowId: useCanvasStore.getState().workflowId,
      nodeId: id,
      prompt: sentPrompt,
      modelId: model.id,
      ...(clip ? { motionClip: { id: clip.clipId, expectedSparks: price, phoneGaze } } : {}),
      sourceAssetId,
      // Só viaja quando vai ser usada: sem ela, o pedido é o de sempre.
      ...(backInUse ? { backAssetId } : {}),
      durationSeconds: option.seconds,
      resolution: option.resolution,
      withAudio: option.withAudio,
      aspectRatio,
      // Nulo não viaja: sem estilo, o pedido é o de sempre, campo a campo.
      ...(fittingAction ? { fittingAction } : style ? { style } : {}),
    });

    setSubmitting(false);

    if (!result.ok) {
      setMessage(copy.errors[result.reason as VideoGenerationFailure] ?? copy.errors.error);
      return;
    }

    // Nada foi cobrado ainda — o saldo só muda quando o vídeo existe, e quem
    // conta isso é o Realtime relendo a carteira. Reler a lista agora é o que
    // faz a caixinha "Na fila" aparecer no mesmo instante do clique.
    reload();
  }

  /**
   * "Continuar deste vídeo" — o elo, e nenhum passo dele é pago.
   *
   * A ordem existe para que cada passo impeça um jeito específico de estar
   * errado, no mesmo espírito do motor de extração:
   *
   *   0. **perguntar se o quadro já existe.** Se existe, tudo entre 1 e 4 é
   *      trabalho para chegar num arquivo que já está lá — e trabalho que
   *      exigiria aba visível, porque passa pelo decodificador.
   *   1. **assinar de novo**, e não reusar o link que a lista trouxe. As URLs
   *      valem uma hora; um canvas aberto desde o almoço tem link morto, e a
   *      falha apareceria como "não consegui ler o vídeo" quando a causa é o
   *      relógio.
   *   2. **ler o quadro** no navegador, com o decodificador que já existe.
   *   3. **subir ao Storage** num caminho determinístico pelo id do vídeo —
   *      clicar duas vezes sobrescreve os mesmos bytes em vez de plantar um
   *      irmão.
   *   4. **registrar** com a linhagem, no servidor, que confere a posse e monta
   *      o rótulo pelo id (o navegador não nomeia nada).
   *   5. **pôr o par no canvas** — o card e o bloco do capítulo seguinte, já
   *      ligados — e levar a tela até eles.
   *
   * Nenhum passo chama modelo, toca o ledger ou cria linha em `generations`.
   */
  async function continueFromVideo() {
    if (!featured?.assetId || continuing) return;

    setContinuing(true);
    setContinueNote(null);

    const fail = (reason: LastFrameFailure | "upload" | "not_a_video" | "aba_escondida") => {
      setContinueNote(copy.continueErrors[reason] ?? copy.continueErrors.error);
      setContinuing(false);
    };

    // 0 a 4 — o elo, que desde o Ciclo 3 mora em `lib/assets/derive-frame`.
    //         Saiu daqui porque a Máquina precisa do MESMO quadro, e duas
    //         maneiras de derivá-lo seriam duas chances de divergirem.
    const quadro = await garantirQuadroDerivado(featured.assetId, {
      // O clique acabou de acontecer, então a aba está à frente — mas quem
      // responde é o navegador, e não a suposição. Trocar de aba durante a
      // leitura é possível, e aí a frase certa é a da pausa.
      abaVisivel: document.visibilityState === "visible",
    });

    if (!quadro.ok) return fail(quadro.reason);

    const frameAssetId = quadro.assetId;

    // 5. O par — o card com o quadro e o bloco do capítulo seguinte, já ligados.
    const chain = addContinuation({ videoNodeId: id, assetId: frameAssetId });

    setContinuing(false);

    if (!chain) return;

    // Já estava tudo de pé: foi destacado, não duplicado — e um clique que faz a
    // coisa certa sem criar nada precisa dizer o que fez.
    if (chain.created === "none") setContinueNote(copy.continueExisting);

    // A tela vai para o **meio do par**, não para um dos dois: enquadrar só o
    // card esconderia o bloco que acabou de nascer ligado a ele, e é a ligação
    // que é a notícia.
    const nodes = useCanvasStore.getState().nodes;
    const card = nodes.find((entry) => entry.id === chain.inputId);
    const chapter = nodes.find((entry) => entry.id === chain.videoId);

    if (card && chapter) {
      const left = card.position.x;
      const right = chapter.position.x + (chapter.measured?.width ?? VIDEO_NODE_WIDTH);

      void setCenter(
        (left + right) / 2,
        card.position.y + (card.measured?.height ?? INPUT_CARD_WIDTH) / 2,
        // Um pouco mais longe, porque agora há duas coisas para caber. O zoom
        // atual enquadraria uma e cortaria a outra.
        { zoom: Math.min(getZoom(), 0.55), duration: 400 },
      );
    }
  }

  async function check(generationId: string) {
    setChecking(generationId);
    setMessage(null);

    const result = await reconcileVideo(generationId);

    setChecking(null);

    if (result.ok && result.status === "pending") setMessage(copy.stillPending);

    reload();
  }

  // A moldura mostra o vídeo pronto mais recente; os vivos falam pelas caixinhas.
  const featured = jobs.find((job) => job.status === "succeeded" && job.url);
  // As caixinhas: o que está vivo, e a falha só enquanto for a notícia mais nova.
  const newest = jobs[0];
  const shownJobs = [
    ...live,
    ...(newest && (newest.status === "failed" || newest.status === "canceled") ? [newest] : []),
  ];

  return (
    <div
      className={`group/node relative w-[25rem] rounded-xl border bg-surface-raised shadow-lg
                  shadow-black/30 transition-colors
                  ${selected ? "border-accent" : "border-line"}
                  ${frameState.busy ? "node-busy" : ""}`}
    >
      <NodeHeader
        nodeId={id}
        kind="video-generator"
        title={copy.title}
        removeHint={copy.remove}
        meta={
          <span className="flex items-center gap-1.5">
            <StatusPill state={frameState.busy ? "busy" : noBalance ? "balance" : blocked !== null ? "blocked" : "ready"} />
            {/* O último vídeo pronto: quanto levou, e — no raio — quanto custou.
                Saiu da caixinha sob a moldura (T1g); a duração já está no player. */}
            {featured && !frameState.busy ? (
              <>
                {featured.tookMs !== null ? (
                  <span className="text-[11px] text-ink-faint" title={copy.tookTip} data-took>
                    · {t.generation.timing.took(durationLabel(featured.tookMs))}
                  </span>
                ) : null}
                <HoverTip tip={copy.costTip(featured.sparksCharged)}>
                  <span
                    tabIndex={0}
                    aria-label={copy.costTip(featured.sparksCharged)}
                    className="nodrag cursor-default text-[11px] leading-none"
                    data-cost={featured.sparksCharged}
                  >
                    ⚡
                  </span>
                </HoverTip>
              </>
            ) : null}
          </span>
        }
      />

      {/*
        Uma coluna só (T1c, 16/12/2026 — invariante 12 revista, §3 de
        docs/nodes-geracao.md): o resultado no alto, depois o prompt, o que vai
        dar errado, o motor, o que entra no pedido, o botão com o preço e os
        Ajustes. As peças são as mesmas de antes, na ordem nova: o pedido que
        este bloco monta não mudou.
      */}
      <div className="space-y-3 p-3">
        {/* ── 2 · O resultado, no alto ── */}
        <div className="space-y-2">
          {/* Moldura de tamanho fixo, como a de imagem e pelo mesmo motivo: uma
              moldura que muda de forma faz os controles da esquerda pularem sob
              o ponteiro por um motivo que não tem nada a ver com eles. */}
          {frameState.generating ? (
            <GeneratingFrame ratio={aspectRatio} view={frameState.generating} />
          ) : (
          <div className="group/pic relative flex aspect-square w-full items-center justify-center overflow-hidden
                          rounded-lg border border-line bg-canvas">
            {/* T1f: the video in the frame, saved as a file. Top right: the
                bottom belongs to the player's own bar. */}
            <DownloadButton
              assetId={featured?.url ? featured.assetId : null}
              className="right-1.5 top-1.5"
              label
            />
            {frameState.moreRunning > 0 ? (
              <span
                className="pointer-events-none absolute left-1.5 top-1.5 z-10 flex items-center gap-1
                           rounded-md border border-accent/40 bg-canvas/85 px-1.5 py-0.5 text-[10px]
                           text-ink backdrop-blur-sm"
                data-more-running
              >
                <span className="size-1.5 animate-pulse rounded-full bg-accent-hover" aria-hidden />
                {t.generation.progress.moreRunning(frameState.moreRunning)}
              </span>
            ) : null}
            {featured?.url ? (
              // `controls` e nada mais: sem autoplay, porque um canvas com três
              // blocos tocaria três vídeos de uma vez. `preload="metadata"` faz
              // o navegador desenhar o primeiro quadro sem baixar o arquivo.
              <video
                key={featured.generationId}
                src={featured.url}
                controls
                preload="metadata"
                className="nodrag animate-result-in size-full object-contain"
              />
            ) : (
              <p className="px-3 text-center text-[11px] text-ink-faint">{copy.emptyResult}</p>
            )}
          </div>
          )}

          {/* As caixinhas: só o que está acontecendo, e a última falha. O vídeo
              pronto fala pela moldura e pelo cabeçalho (T1g). */}
          {shownJobs.length > 0 ? (
            <ul className="space-y-1" data-jobs>
              {shownJobs.map((job) => (
                <li
                  key={job.generationId}
                  className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2 py-1.5"
                >
                  <StatusDot status={job.status} />

                  <span className="min-w-0 flex-1 text-xs leading-snug text-ink-muted">
                    {job.status === "failed" || job.status === "canceled"
                      ? (job.errorMessage ?? copy.statusFailed)
                      : job.status === "queued"
                        ? copy.statusQueued
                        : copy.statusRunning}
                  </span>

                  {/* O botão que impede um node de ficar Gerando para sempre. Só
                      aparece quando a espera já saiu do normal — antes disso ele
                      ofereceria conserto para o que está funcionando. */}
                  {isLive(job) && job.ageSeconds > RECONCILE_AFTER_SECONDS ? (
                    <button
                      type="button"
                      onClick={() => check(job.generationId)}
                      disabled={checking === job.generationId}
                      title={copy.checkNowHint}
                      className="nodrag shrink-0 rounded border border-line px-1.5 py-0.5
                                 text-[11px] text-ink-muted hover:border-accent hover:text-ink
                                 disabled:opacity-50"
                    >
                      {checking === job.generationId ? copy.checking : copy.checkNow}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}

          {live.length > 0 ? (
            <p className="text-[11px] leading-snug text-ink-faint">{copy.generatingHint}</p>
          ) : null}
        </div>

        {/* ── 4 · O texto ── */}
        {/* Entra por um card de Texto, na porta amarela (T1g): o espelho dele
            aparece aqui. O campo do próprio bloco só fica para quem já tinha
            escrito nele. */}
        <WiredPromptNote text={cardPrompt} total={prompt.trim().length} limit={promptLimit} />

        {keepsOwnText ? (
          <div data-own-text>
            <MotionText
              value={ownPrompt}
              label={copy.ownTextLabel}
              showLabel
              placeholder={style ? t.styles.extraVideoPlaceholder : copy.promptPlaceholder}
              maxLength={promptLimit}
              onChange={(value) => updateNodeData(id, { prompt: value })}
            />
            <p className="text-[11px] leading-snug text-ink-faint">{copy.ownTextNote}</p>
          </div>
        ) : null}

        {/* ── 5 · A linha amarela: o que vai dar errado, num lugar só ── */}
        <div className="space-y-1.5 empty:hidden" data-warning-line>
          {/* T1e: the card dropped on the port that does not take it. */}
          <PortRefusalLine nodeId={id} />
          {data.awaitsResultOf && !data.sourceAssetId ? (
            <p className="rounded-md bg-accent-soft px-2 py-1.5 text-[10px] leading-snug text-ink-muted" data-awaits-result>
              {t.styleLibrary.flowWaiting}
            </p>
          ) : null}
          {/* A recusa da menção é dita aqui, antes do clique — e o botão trava
              junto. Descobrir depois seria descobrir com o vídeo já pago. */}
          {hasMention ? (
            <p className="rounded-lg border border-warning/40 bg-warning/10 px-2 py-1.5 text-[11px] text-ink">
              {copy.mentionRefused}
            </p>
          ) : null}

          {blocked === "no_still" ? (
            <p className="text-center text-[11px] text-ink-faint">{copy.errors.no_source_image}</p>
          ) : null}
          {blocked === "queue_full" ? (
            <p className="text-center text-[11px] text-ink-faint">
              {MAX_LIVE_VIDEOS} vídeos já estão na fila deste bloco.
            </p>
          ) : null}
          <VideoBalanceNotice balance={balance} price={price} />

          {message ? (
            <p className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink">
              {message}
            </p>
          ) : null}
          {continueNote ? (
            <p className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink" data-continue-note>
              {continueNote}
            </p>
          ) : null}
        </div>

        {/* ── 6 · O motor ── */}
        <div data-engine-bar>
          <section className="space-y-2">

            {/* Modelo, qualidade, duração, proporção e som — tudo antes do clique
                (decisão do dono, 14/12/2026). Cada troca grava a VONTADE no node;
                a linha do catálogo que ela compra é recalculada acima. */}
            <VideoConfig
              models={models}
              model={model}
              option={barOption}
              aspectRatio={aspectRatio}
              aspects={offered}
              motion={copying ? { seconds: clip?.seconds ?? null } : null}
              trailing={copying ? (
                // Ajustes não vale aqui: o vídeo ligado é quem dirige. No lugar
                // dele, a única orientação que se soma ao movimento.
                <button
                  type="button"
                  role="switch"
                  aria-checked={phoneGaze}
                  disabled={!readsText}
                  title={readsText ? copy.copyMotion.gazeTip : copy.copyMotion.gazeUnavailable(model?.displayName ?? "")}
                  onClick={() => updateNodeData(id, { phoneGaze: data.phoneGaze !== true })}
                  data-config="gaze"
                  className={`nodrag flex h-8 items-center rounded-lg border px-2 text-xs transition-colors
                              hover:border-accent disabled:cursor-not-allowed disabled:opacity-40
                              ${phoneGaze ? "border-accent bg-accent/10 text-ink" : "border-line bg-surface text-ink-muted"}`}
                >
                  {copy.copyMotion.gaze}
                </button>
              ) : (
                // Ajustes mora na linha do som (pedido do dono, 17/12/2026): abre
                // a janela, e o número diz quantos estão em uso.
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
              )}
              onModel={(modelId) => updateNodeData(id, copying ? { motionModelId: modelId } : { modelId })}
              onChoice={(patch) =>
                updateNodeData(id, {
                  ...(patch.seconds !== undefined ? { durationSeconds: patch.seconds } : {}),
                  ...(patch.resolution !== undefined ? { resolution: patch.resolution } : {}),
                  ...(patch.withAudio !== undefined ? { withAudio: patch.withAudio } : {}),
                })
              }
              onAspectRatio={(value) => updateNodeData(id, { aspectRatio: value })}
            />
            {droppedRatio ? (
              <p role="status" className="text-[11px] leading-snug text-warning" data-ratio-warning>
                {t.clipNode.ratioUnavailable(droppedRatio)} {t.clipNode.ownRatios(offered)}
              </p>
            ) : null}
            {copying ? (
              <div className="space-y-1 text-xs leading-relaxed text-ink-muted" data-copy-motion>
                <p className={clip ? undefined : "text-warning"}>
                  {wiredMotion === "multiple"
                    ? copy.copyMotion.multiple
                    : clip
                      ? <><strong className="text-ink">{copy.copyMotion.label}</strong> · {copy.copyMotion.clip(clip.name, clip.seconds)}</>
                      : copy.copyMotion.empty}
                </p>
                <p>{copy.copyMotion.paused}</p>
                {!readsText && prompt.trim() !== "" && model ? (
                  <p className="text-warning">{copy.copyMotion.textIgnored(model.displayName)}</p>
                ) : null}
                {backAssetId ? <p className="text-warning">{copy.copyMotion.backIgnored}</p> : null}
                {clip && model && !option ? <p className="text-warning">{copy.copyMotion.unavailable}</p> : null}
              </div>
            ) : null}
          </section>

        </div>

        {/* ── 7 · O que entra no pedido ── */}
        <div data-tags>
          {/* T1j (18/12/2026): sem a etiqueta do estilo — o número ao lado de Ajustes diz
              quantos estão em uso, e o bloco fica enxuto, como o Gerar Imagem. */}
          {/* ----------------------------------------------------------
              A imagem de partida — espelho do fio, nunca porta de entrada
             ---------------------------------------------------------- */}
          <section className="space-y-1.5">
            <p className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">
              {copy.stillTitle}
            </p>

            {sourceAssetId ? (
              <div className="flex items-center gap-2 rounded-lg border border-line bg-surface p-1.5">
                <span className="size-12 shrink-0 overflow-hidden rounded bg-canvas">
                  {stillUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={stillUrl} alt={copy.stillAlt} className="size-full object-cover" />
                  ) : null}
                </span>
                <p className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">
                  {copy.stillFromPrefix} {data.sourceNodeId ? "card conectado" : "—"}
                </p>
              </div>
            ) : (
              <p
                title={copy.stillEmptyHint}
                className="rounded-lg border border-dashed border-line px-2 py-3 text-center
                           text-[11px] text-ink-faint"
              >
                {copy.stillEmpty}
              </p>
            )}

            {/* A segunda imagem, opcional (E5c). O lugar existe em todo modelo,
                porque o fio fica quando se troca de modelo; a frase diz se este a
                usa — antes do clique, nunca depois. */}
            {backAssetId !== null || model?.secondView ? (
            <div className="flex items-center gap-2" data-back-slot={backInUse ? "em_uso" : backAssetId ? "fora" : "vazio"}>
              {backAssetId ? (
                <span
                  className={`size-12 shrink-0 overflow-hidden rounded border border-line bg-canvas
                              ${backInUse ? "" : "opacity-40"}`}
                >
                  {backUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={backUrl} alt={copy.backAlt} className="size-full object-cover" />
                  ) : null}
                </span>
              ) : null}
              <p
                title={copy.backHint}
                className={`min-w-0 flex-1 text-[10px] leading-snug
                            ${backAssetId && !backInUse ? "text-warning" : "text-ink-faint"}`}
              >
                <span className="font-medium text-ink-muted">{copy.backTitle}</span>
                {" · "}
                {backAssetId !== null && backAssetId === sourceAssetId
                  ? copy.backSame
                  : backInUse
                    ? copy.backInUse
                    : model && !model.secondView
                      ? copy.backUnsupported(model.displayName, backModels)
                      : copy.backEmpty}
              </p>
            </div>
            ) : null}
            {motionSummary}
            {rear ? (
              <div role="status" data-view-pair={pairStatus} className="mt-2 text-[11px] leading-relaxed">
                <p className={pairStatus === "different" ? "text-warning" : "text-ink-muted"}>
                  {copy.pair[pairStatus]}
                </p>
                {originalId && (pairStatus === "different" || pairStatus === "empty") ? (
                  <button
                    type="button"
                    className="nodrag mt-1 text-accent hover:underline"
                    onClick={() => useCanvasStore.getState().onConnect({
                      source: originalId, target: id, sourceHandle: null, targetHandle: null,
                    })}
                  >
                    {copy.pair.connect}
                  </button>
                ) : null}
              </div>
            ) : null}
          </section>

        </div>

        {/* ── 8 · O botão, com o preço ── */}
        <div>
          <button
            type="button"
            onClick={generate}
            disabled={blocked !== null || submitting}
            className="nodrag h-10 w-full rounded-lg bg-accent text-sm font-medium text-canvas
                       transition-opacity hover:opacity-90 disabled:cursor-not-allowed
                       disabled:bg-surface disabled:text-ink-faint"
          >
            {copy.generate}
            {option ? ` · ${price} ⚡` : ""}
          </button>

          <TimeEstimate
            timeKey={model && option ? videoTimeKey(model.id, option.seconds, option.resolution) : null}
          />

        </div>

        {/* ── 9 · Ajustes: o botão está na barra do motor; aqui, a janela ── */}
        <div>
          {!copying && adjustmentsOpen && !libraryOpen ? (
            <BlockDialog
              title={t.generation.block.adjustments}
              note={copy.adjustmentsDialogNote}
              onClose={() => setAdjustmentsOpen(false)}
            >
              {/* O estilo é o que a pessoa sabe dizer; o resto do bloco já nasce
                  com uma resposta. As mesmas escolhas de antes, numa janela. */}
              <div data-adjustments className="space-y-3">
                <ChoiceRow<FittingAction>
                  label={motion.label}
                  auto={motion.off}
                  options={FITTING_ACTIONS}
                  labels={motion.actions}
                  value={fittingAction}
                  onChange={(next) => updateNodeData(id, { fittingAction: next })}
                />
                {fittingAction ? (
                  <>
                    {motionSummary}
                    <p className="text-xs text-ink-muted">{motion.note}</p>
                    {savedStyle ? <p className="text-xs text-ink-muted">{motion.paused}</p> : null}
                  </>
                ) : (
                <VideoStylePanel
                  nodeId={id}
                  style={style}
                  fromImage={data.styleFrom === "image"}
                  backInUse={backInUse}
                  onChange={(next) => updateNodeData(id, { style: next, styleFrom: "user" })}
                />
                )}
              </div>
            </BlockDialog>
          ) : null}
        </div>
      </div>

      {/* A SAÍDA — «Continuar deste vídeo», na borda direita (T1g).
          ------------------------------------------------------------------
          Era um botão de largura inteira sob a moldura. Virou a saída do bloco,
          do lado oposto das entradas: o último quadro sai daqui e nasce no
          canvas como a partida do capítulo seguinte. O gesto é o mesmo, e
          continua sem custo — a explicação aparece ao pousar o ponteiro. */}
      {featured?.assetId ? (
        <div
          className="group/out absolute left-full z-10 -ml-3.5 flex -translate-y-1/2 items-center gap-1.5"
          style={{ top: CONTINUE_PORT_TOP }}
          data-continue-port
        >
          <button
            type="button"
            onClick={continueFromVideo}
            disabled={continuing}
            aria-label={copy.continueTitle}
            className={`nodrag flex size-7 items-center justify-center rounded-full border-2 border-canvas
                        bg-accent text-canvas transition-transform hover:scale-110
                        disabled:cursor-wait ${continuing ? "animate-pulse" : ""}`}
          >
            <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden>
              <path
                d="M2.5 2.5L6 6l-3.5 3.5M6.5 2.5L10 6l-3.5 3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {/* O nome e a explicação aparecem ao pousar o ponteiro (T1h). */}
          <span
            role="tooltip"
            className="pointer-events-none absolute left-full top-1/2 z-30 ml-2 hidden w-72 -translate-y-1/2 rounded-lg
                       border border-line-strong bg-canvas px-3 py-2 text-sm leading-snug text-ink shadow-xl
                       shadow-black/40 group-focus-within/out:block group-hover/out:block"
          >
            <span className="block font-medium">
              {continuing ? copy.continueWorking : copy.continueTitle}
            </span>
            <span className="mt-1 block text-xs text-ink-muted">{copy.continueHint}</span>
          </span>
        </div>
      ) : null}

      {/* As entradas. A saída logo abaixo só desenha o fio dos Resultados.

          T1e: as três portas com nome — Imagem de partida, De costas (cinza
          quando o modelo não usa a segunda imagem) e Texto. O fio «De costas»
          guarda o nome que já tinha; os outros continuam sem nome, e é o desenho
          que os põe na porta. */}
      <BlockPorts nodeId={id} blockType="video-generator" muted={{ costas: !model?.secondView }} />

      {/* Where the wire to each Resultado leaves from. The wires were always
          saved; without a source handle React Flow silently drew none of them.
          Not connectable by hand: the cards hang themselves here, and nothing
          takes a video from this block yet. Behind the «Continuar» button. */}
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={false}
        style={{ top: CONTINUE_PORT_TOP }}
        className="!size-2.5 !border-2 !border-canvas !bg-accent"
      />
    </div>
  );
}

/**
 * A miniatura de uma imagem ligada, guardada **junto do asset que ela mostra**.
 *
 * Guardar só o link deixaria a imagem anterior na tela por um quadro depois de o
 * fio mudar de card — e num bloco cujo trabalho inteiro é "anime *esta* imagem",
 * mostrar a de antes é a pior meia-verdade possível. Chaveado, o link velho
 * simplesmente não casa e nada é desenhado.
 */
function useThumb(assetId: string | null): string | null {
  const [signed, setSigned] = useState<{ assetId: string; url: string } | null>(null);

  useEffect(() => {
    if (!assetId) return;

    let cancelled = false;

    void signAssets([assetId]).then((urls) => {
      const url = urls[assetId]?.thumb;

      if (!cancelled && url) setSigned({ assetId, url });
    });

    return () => {
      cancelled = true;
    };
  }, [assetId]);

  return signed?.assetId === assetId ? signed.url : null;
}

/** O campo de texto do clipe — o mesmo, à vista ou recolhido. */
function MotionText({
  value,
  label,
  showLabel,
  placeholder,
  maxLength,
  onChange,
}: {
  value: string;
  label?: string;
  /** O rótulo escrito no alto da caixa; sem ele, o rótulo só é lido pelo leitor de tela. */
  showLabel?: boolean;
  placeholder: string;
  maxLength: number;
  onChange: (value: string) => void;
}) {
  // A caixa compacta do bloco de uma coluna (T1c): 4 linhas, que se ampliam.
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  async function paste() {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted !== "") onChange((value + pasted).slice(0, maxLength));
    } catch {
      // Sem permissão: Ctrl+V continua valendo.
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Sem permissão: o texto continua selecionável à mão.
    }
  }

  return (
    <div>
      <div className="mb-1 flex items-center gap-1">
        <span className="flex-1 text-[11px] text-ink-muted">{showLabel ? label : null}</span>
        <ToolButton label={t.generation.node.promptPaste} onClick={() => void paste()} />
        <ToolButton
          label={copied ? t.generation.node.promptCopied : t.generation.node.promptCopy}
          disabled={value === ""}
          onClick={() => void copyText()}
        />
        <ToolButton
          label={expanded ? t.generation.node.promptShrink : t.generation.node.promptExpand}
          onClick={() => setExpanded((current) => !current)}
        />
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        placeholder={placeholder}
        rows={expanded ? 12 : 4}
        maxLength={maxLength}
        className="nodrag nowheel w-full resize-none rounded-lg border border-line bg-surface px-2 py-1.5
                   text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
      />
      <p
        aria-hidden
        className={`mt-0.5 text-right text-[10px] tabular-nums ${
          value.length > maxLength * 0.9 ? "text-warning" : "text-ink-faint"
        }`}
      >
        {value.length} / {maxLength}
      </p>
    </div>
  );
}

/** Os quatro estados, em uma bolinha — a mesma gramática da aba do projeto. */
function StatusDot({ status }: { status: VideoJobRow["status"] }) {
  const tone =
    status === "succeeded"
      ? "bg-positive"
      : status === "failed" || status === "canceled"
        ? "bg-negative"
        : status === "running"
          ? "bg-warning animate-pulse"
          : "bg-ink-faint";

  return <span className={`size-1.5 shrink-0 rounded-full ${tone}`} aria-hidden />;
}
