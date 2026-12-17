"use client";

import { useReactFlow, type Node, type NodeProps } from "@xyflow/react";
import { useCallback, useEffect, useState } from "react";

import {
  AdjustmentsToggle,
  StatusPill,
  TagRow,
  ToolButton,
  useFrameNode,
} from "@/components/nodes/block-parts";
import { Collapsible } from "@/components/nodes/choice-controls";
import { GeneratingFrame, useNow } from "@/components/nodes/generating-frame";
import { BlockPorts, PortRefusalLine } from "@/components/nodes/block-ports";
import { DownloadButton } from "@/components/nodes/download-button";
import { NodeHeader } from "@/components/nodes/node-header";
import { VideoStylePanel } from "@/components/nodes/style-picker";
import { TimeEstimate } from "@/components/nodes/time-estimate";
import { useResultColumn } from "@/components/nodes/use-result-column";
import { WiredPromptNote } from "@/components/nodes/wired-prompt-note";
import { useVideoCatalog } from "@/components/nodes/use-video-catalog";
import { VideoConfig, videoChoiceSummary } from "@/components/nodes/video-config";
import { garantirQuadroDerivado } from "@/lib/assets/derive-frame";
import { signAssets } from "@/lib/assets/sign-batch";
import { type LastFrameFailure } from "@/lib/assets/last-frame";
import { openingVideos } from "@/lib/canvas/opening";
import { joinPrompt, wiredPrompt } from "@/lib/canvas/prompt-cards";
import { useCanvasStore } from "@/lib/canvas/store";
import { PROMPT_MAX_LENGTH } from "@/lib/generation/capacity";
import { useGenerationTick } from "@/lib/generation/generation-feed";
import { listNodeVideos, type VideoJobRow } from "@/lib/generation/history";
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
import { EXTRA_TEXT_MAX, STYLE_MENU, readVideoStyle } from "@/lib/styles/menu";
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
 * cabeçalho → configuração → imagem de partida → prompt → botão → custo e saldo
 * → resultado. **Sem quantidade e sem ajustes de cena** — e nenhuma das duas é
 * economia de trabalho:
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
  const style = readVideoStyle(data.style);
  /** Fechados, os Ajustes dizem quantos estão em uso: o estilo e o que se marcou nele. */
  const adjustmentsInUse = style
    ? 1 + [style.movement, style.camera, style.finish].filter((key) => key !== null).length
    : 0;
  // Nasce fechado (T1c): a etiqueta mostra o estilo e o botão, quantos estão em uso.
  const [adjustmentsOpen, setAdjustmentsOpen] = useState(false);
  const frameNode = useFrameNode(id);

  /** Ajustes abre dentro do bloco, e a tela enquadra o bloco inteiro (T1c). */
  function openAdjustments() {
    setAdjustmentsOpen(true);
    frameNode();
  }
  const promptLimit = style ? EXTRA_TEXT_MAX : PROMPT_MAX_LENGTH;

  // -------------------------------------------------------------------------
  // O catálogo decide o modelo, a duração e o preço — nesta ordem
  // -------------------------------------------------------------------------
  const models = providers.filter((provider) => provider.status === "ready").flatMap((p) => p.models);
  const model = models.find((entry) => entry.id === data.modelId) ?? models.find((m) => m.isDefault) ?? models[0] ?? null;
  // A escolha guardada, reencaixada no que ESTE modelo vende: resolução que ele
  // não tem vira a padrão, duração que ele não tem vira a mais próxima, som que
  // ele não gera é desligado. O que sai daqui é sempre uma linha do catálogo —
  // a mesma que o servidor vai procurar —, e o preço é o dela.
  const option = model
    ? resolveVideoChoice(model.videoOptions, {
        seconds: data.durationSeconds ?? undefined,
        resolution: data.resolution ?? undefined,
        withAudio: data.withAudio ?? false,
      })
    : null;
  const aspectRatio =
    model && data.aspectRatio && model.aspectRatios.includes(data.aspectRatio)
      ? data.aspectRatio
      : null;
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

  const hasMention = findMentions(prompt).length > 0;
  const queueFull = live.length >= MAX_LIVE_VIDEOS;
  // `null` é "a página ainda não semeou a carteira", não "zero". Bloquear nesse
  // instante seria recusar por um número que ainda não foi lido — e o servidor
  // confere o saldo de novo de qualquer jeito, na submissão.
  const noBalance = price > 0 && balance !== null && balance < price;

  const blocked =
    !model || !option
      ? "no_model"
      : !sourceAssetId
        ? "no_still"
        : hasMention
          ? "mention"
          : cardPrompt !== "" && prompt.trim().length > promptLimit
            ? "too_long"
            : queueFull
              ? "queue_full"
              : noBalance
                ? "balance"
                : null;

  async function generate() {
    if (!projectId || !model || !option || !sourceAssetId || blocked || submitting) return;

    setSubmitting(true);
    setMessage(null);

    const result = await requestVideoGeneration({
      projectId,
      workflowId: useCanvasStore.getState().workflowId,
      nodeId: id,
      prompt: prompt.trim(),
      modelId: model.id,
      sourceAssetId,
      // Só viaja quando vai ser usada: sem ela, o pedido é o de sempre.
      ...(backInUse ? { backAssetId } : {}),
      durationSeconds: option.seconds,
      resolution: option.resolution,
      withAudio: option.withAudio,
      aspectRatio,
      // Nulo não viaja: sem estilo, o pedido é o de sempre, campo a campo.
      ...(style ? { style } : {}),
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
          <StatusPill state={frameState.busy ? "busy" : blocked !== null ? "blocked" : "ready"} />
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

          {/*
            O ELO — só existe quando existe vídeo pronto na moldura.
            ------------------------------------------------------------------
            Fica **sob a moldura e sobre as caixinhas**, largura inteira, e não
            sobreposto na imagem como o "Usar no fluxo" do gerador. Dois motivos:
            o `<video controls>` já ocupa o canto de baixo com a barra do
            navegador, e um gesto que é a razão de ser deste ciclo não pode
            depender de hover para ser descoberto — o próprio diário já registrou
            que "duplo clique ninguém descobre sozinho".
          */}
          {featured?.assetId ? (
            <div className="space-y-1">
              <button
                type="button"
                onClick={continueFromVideo}
                disabled={continuing}
                title={copy.continueHint}
                className="nodrag h-8 w-full rounded-lg border border-line bg-surface text-[11px]
                           font-medium text-ink transition-colors hover:border-accent
                           disabled:cursor-not-allowed disabled:text-ink-faint"
              >
                {continuing ? copy.continueWorking : copy.continueTitle}
              </button>

              {/* O "sem custo" não é enfeite: este botão fica a três centímetros
                  de um que diz "Custará 210 ⚡". */}
              <p className="text-center text-[10px] leading-relaxed text-ink-faint">
                {copy.continueSubtitle}
              </p>

              {continueNote ? (
                <p className="rounded-lg border border-line bg-surface px-2 py-1.5 text-[11px] text-ink">
                  {continueNote}
                </p>
              ) : null}
            </div>
          ) : null}

          {/* As caixinhas: o visual do que está acontecendo, uma por trabalho. */}
          <ul className="space-y-1">
            {jobs.slice(0, MAX_LIVE_VIDEOS + 4).map((job) => (
              <li
                key={job.generationId}
                className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2 py-1"
              >
                <StatusDot status={job.status} />

                <span className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">
                  {job.status === "succeeded"
                    ? `${job.durationSeconds ?? 5}s · ${job.sparksCharged} ⚡${
                        job.tookMs === null
                          ? ""
                          : ` · ${t.generation.timing.took(durationLabel(job.tookMs))}`
                      }`
                    : job.status === "failed" || job.status === "canceled"
                      ? (job.errorMessage ?? copy.statusFailed)
                      : job.status === "queued"
                        ? copy.statusQueued
                        : copy.statusRunning}
                </span>

                {job.status === "succeeded" && job.assetId ? (
                  <DownloadButton assetId={job.assetId} variant="inline" />
                ) : null}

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
                               text-[10px] text-ink-muted hover:border-accent hover:text-ink
                               disabled:opacity-50"
                  >
                    {checking === job.generationId ? copy.checking : copy.checkNow}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>

          {live.length > 0 ? (
            <p className="text-[10px] text-ink-faint">{copy.generatingHint}</p>
          ) : null}
        </div>

        {/* ── 4 · O prompt ── */}
        {/* ----------------------------------------------------------
            O texto. Sem estilo, é a direção do clipe e fica à vista. Com
            estilo, quem dirige é o estilo: o campo vira «Dizer algo a mais»,
            recolhido, e vazio é o caso normal.
           ---------------------------------------------------------- */}
        <WiredPromptNote text={cardPrompt} total={prompt.trim().length} limit={promptLimit} />

        {style ? (
          <Collapsible
            title={t.styles.extra}
            note={ownPrompt.trim() === "" ? t.styles.extraNote : t.styles.extraInUse}
            startOpen={ownPrompt.trim() !== ""}
          >
            <MotionText
              value={ownPrompt}
              label={t.styles.extra}
              placeholder={t.styles.extraVideoPlaceholder}
              maxLength={EXTRA_TEXT_MAX}
              onChange={(value) => updateNodeData(id, { prompt: value })}
            />
          </Collapsible>
        ) : (
          <MotionText
            value={ownPrompt}
            label={copy.promptLabel}
            showLabel
            placeholder={copy.promptPlaceholder}
            maxLength={PROMPT_MAX_LENGTH}
            onChange={(value) => updateNodeData(id, { prompt: value })}
          />
        )}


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
          {blocked === "balance" ? (
            <p className="text-center text-[11px] text-ink-faint">
              {copy.errors.insufficient_balance}
            </p>
          ) : null}

          {message ? (
            <p className="rounded-lg border border-line bg-surface px-2 py-1.5 text-[11px] text-ink">
              {message}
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
              option={option}
              aspectRatio={aspectRatio}
              onModel={(modelId) => updateNodeData(id, { modelId })}
              onChoice={(patch) =>
                updateNodeData(id, {
                  ...(patch.seconds !== undefined ? { durationSeconds: patch.seconds } : {}),
                  ...(patch.resolution !== undefined ? { resolution: patch.resolution } : {}),
                  ...(patch.withAudio !== undefined ? { withAudio: patch.withAudio } : {}),
                })
              }
              onAspectRatio={(value) => updateNodeData(id, { aspectRatio: value })}
            />
          </section>

        </div>

        {/* ── 7 · O que entra no pedido ── */}
        <div data-tags>
          <TagRow style={style ? STYLE_MENU[style.key].pt : null} onOpen={openAdjustments} />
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
          </section>

        </div>

        {/* ── 8 · O botão, com o preço ── */}
        <div>
          <button
            type="button"
            onClick={generate}
            disabled={blocked !== null || submitting}
            className="nodrag h-9 w-full rounded-lg bg-accent text-xs font-medium text-canvas
                       transition-opacity hover:opacity-90 disabled:cursor-not-allowed
                       disabled:bg-surface disabled:text-ink-faint"
          >
            {copy.generate}
            {option ? ` · ${price} ⚡` : ""}
          </button>

          {/* A escolha inteira numa linha, colada ao botão: o que este clique
              compra, sem precisar reler a configuração lá em cima. */}
          {model && option ? (
            <p className="text-center text-[10px] leading-snug text-ink-faint">
              {videoChoiceSummary(model, option, aspectRatio)}
            </p>
          ) : null}

          {/* Custo e saldo sob o botão, no futuro do indicativo — a anatomia da
              §3: um número no canto é rótulo, embaixo do botão é preço. */}
          <p className="text-center text-[11px] text-ink-muted">
            {copy.costWillPrefix} {price} ⚡ · {copy.balanceLabel}: {balance} ⚡
          </p>

          <TimeEstimate
            timeKey={model && option ? videoTimeKey(model.id, option.seconds, option.resolution) : null}
          />

        </div>

        {/* ── 9 · Ajustes, dentro do bloco ── */}
        <div>
          <AdjustmentsToggle
            open={adjustmentsOpen}
            inUse={adjustmentsInUse}
            onToggle={() => (adjustmentsOpen ? setAdjustmentsOpen(false) : openAdjustments())}
          />

          {adjustmentsOpen ? (
            <div className="mt-2 space-y-3 rounded-lg border border-line bg-surface/40 p-2.5" data-adjustments>
              {/* O estilo vem antes da configuração: é o que a pessoa sabe dizer. O
                  resto do bloco já nasce com uma resposta. */}
              <VideoStylePanel
                nodeId={id}
                style={style}
                fromImage={data.styleFrom === "image"}
                backInUse={backInUse}
                onChange={(next) => updateNodeData(id, { style: next, styleFrom: "user" })}
              />

            </div>
          ) : null}
        </div>
      </div>

      {/* Só entrada. Nada consome vídeo ainda, e um conector que não liga a
          lugar nenhum é uma promessa que o canvas não pode cumprir.

          T1e: as três portas com nome — Imagem de partida, De costas (cinza
          quando o modelo não usa a segunda imagem) e Texto. O fio «De costas»
          guarda o nome que já tinha; os outros continuam sem nome, e é o desenho
          que os põe na porta. */}
      <BlockPorts nodeId={id} blockType="video-generator" muted={{ costas: !model?.secondView }} />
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
