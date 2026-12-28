import "server-only";
import { motionDeliveryUrl } from "@/lib/video/motion-delivery-url";

import { z } from "zod";
import { clipPath, inspectMotion, motionSeconds, selfieDirection } from "@/lib/video/motion-control-model";
import { motionImage } from "@/lib/video/motion-image";
import { motionModel } from "@/lib/video/motion-models";

import { openImage } from "@/lib/assets/open-image";
import { loadImagePayload, loadImagePayloads } from "@/lib/generation/asset-payloads";
import {
  CLIP_CAMERAS,
  CLIP_LOOKS,
  CLIP_MUSIC_LIMIT,
  CLIP_PACES,
  CLIP_REFERENCE_ROLES,
  CLIP_REFERENCES_LIMIT,
  CLIP_SPEAKERS,
  CLIP_SPEECH_LIMIT,
  FAL_WEBHOOK_PATH,
  type VideoGenerationFailure,
  type VideoGenerationResult,
} from "@/lib/generation/video-contract";
import { completeVideoGeneration } from "@/lib/generation/video-complete";
import { findMentions } from "@/lib/generation/mentions";
import { buildSceneMotion } from "@/lib/storyboard/scene-prompt";
import { ownsItsSound } from "@/lib/canvas/clip";
import { closed, composeClip, quoteSpeech } from "@/lib/prompt/clip";
import { hasWordsOutsideQuotes, holdQuoted, restoreQuoted } from "@/lib/prompt/quoted";
import { translateItems } from "@/lib/prompt/translator";
import { claimOnce } from "@/lib/social/attempts";
import { isProviderConfigured } from "@/lib/providers/keys";
import { findVideoProvider } from "@/lib/providers/registry";
import { reducedCopy } from "@/lib/assets/reduced-copy";
import { ProviderError, providerErrorDetail, type ImagePayload } from "@/lib/providers/types";
import { CENTS_PER_SPARK } from "@/lib/sparks";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  composeVideoPrompt,
  secondViewSentence,
  VIDEO_PROMPT_LIMIT,
  type DirectorTimeline,
} from "@/lib/styles/compose-video";
import { runDirector, type DirectorOutcome } from "@/lib/styles/director";
import { FITTING_ACTIONS, fittingMotionIssue } from "@/lib/styles/fitting-motion";
import { composeFittingMotion } from "@/lib/styles/compose-fitting-motion";
import { videoStyleSchema } from "@/lib/styles/menu";
import { resolveFraming, textFraming } from "@/lib/video/framing";
import { reframeToRatio } from "@/lib/video/reframe";
import { defaultResolution, findVideoOption, type VideoOption } from "@/lib/video/video-options";

/**
 * Enfileirar um vídeo — docs/nodes-geracao.md, frente de vídeo.
 *
 * ---------------------------------------------------------------------------
 * A ordem das operações é a especificação de segurança, de novo
 * ---------------------------------------------------------------------------
 *
 * O motor de extração deixou a regra escrita em 08/08/2026 e ela vale aqui com
 * uma diferença: **a cobrança não está nesta função.** O que esta faz é dizer
 * não cedo e barato, e registrar antes de chamar.
 *
 *   1. endereço de retorno    antes de tudo. Sem ele o trabalho seria aceito,
 *                             geraria, cobraria **nós**, e ninguém aqui saberia
 *   2. catálogo e adaptador   um modelo que não sabemos precificar não roda
 *   3. a menção recusada      antes do saldo, antes do provedor: zero Spark
 *   4. a imagem carregada     RLS responde de quem ela é
 *   5. tradução               antes de qualquer coisa cara
 *   6. linha `queued` gravada **antes** da chamada — a foto registrada antes da
 *                             chamada, do motor de extração, aplicada ao vídeo
 *   7. a chamada
 *   8. o protocolo anexado
 *
 * O passo 6 antes do 7 é a decisão que importa. A ordem inversa trocaria uma
 * linha órfã (barata, e que o teto de tempo limpa) por **um vídeo pago que o
 * nosso sistema não sabe que existe** — a fal geraria, cobraria, e o webhook
 * chegaria falando de um trabalho sem dono.
 */

const requestSchema = z.object({
  projectId: z.uuid(),
  /**
   * Em qual fluxo do cliente (C2, 10/12/2026) — nomeado aqui, conferido pelo
   * banco (do mesmo cliente, do mesmo dono) antes de qualquer débito. Nulo é o
   * navegador de antes do deploy: cai no primeiro fluxo, como sempre caiu.
   */
  workflowId: z.uuid().nullable().default(null),
  nodeId: z.string().min(1).max(200),
  prompt: z.string().max(2000),
  modelId: z.uuid(),
  /** Obrigatória em todo bloco, menos em «Criar um clipe», que a leva dentro de `clip`. */
  sourceAssetId: z.uuid().optional(),
  /**
   * Presente só no bloco «Criar um clipe». `clickId` é o clique, para o mesmo nunca enviar dois;
   * `expectedSparks` é o preço que estava no botão; `sourceAssetId` nula, o vídeo que nasce do
   * texto. A imagem mora AQUI, e nunca no campo de cima, de propósito: um servidor que não
   * conhece `clip` o descartaria em silêncio e enviaria sem estas proteções — sem o campo de
   * cima, ele recusa. Ausente = o pedido de sempre, byte a byte.
   *
   * Estrito pela mesma razão: um campo que este servidor ainda não conhece é recusa, e nunca um
   * vídeo pago que não fez o que a tela pediu.
   */
  clip: z
    .strictObject({
      clickId: z.uuid().toLowerCase(),
      expectedSparks: z.number().int().positive(),
      sourceAssetId: z.uuid().nullable(),
      directions: z
        .strictObject({
          camera: z.enum(CLIP_CAMERAS).optional(),
          pace: z.enum(CLIP_PACES).optional(),
          look: z.enum(CLIP_LOOKS).optional(),
        })
        .optional(),
      speech: z
        // Sem letra nem número não há o que falar: seria um vídeo pago com um narrador mudo.
        .strictObject({ text: z.string().trim().max(CLIP_SPEECH_LIMIT).regex(/[\p{L}\p{N}]/u), speaker: z.enum(CLIP_SPEAKERS) })
        .optional(),
      /** O trecho do Input de Movimento. O preço dele é o `expectedSparks` de cima. */
      motionClip: z.strictObject({ id: z.uuid() }).optional(),
      /** As imagens de consulta, na ordem de @Image1, @Image2. */
      references: z
        .array(z.strictObject({ assetId: z.uuid().toLowerCase(), role: z.enum(CLIP_REFERENCE_ROLES) }))
        .min(1)
        .max(CLIP_REFERENCES_LIMIT)
        .refine((list) => new Set(list.map((item) => item.assetId)).size === list.length)
        .refine((list) => list.filter((item) => item.role === "storyboard").length <= 1)
        .optional(),
      music: z.string().trim().max(CLIP_MUSIC_LIMIT).regex(/[\p{L}\p{N}]/u).optional(),
    })
    .optional(),
  motionClip:z.object({id:z.uuid(),expectedSparks:z.number().int().positive(),phoneGaze:z.boolean().optional()}).optional(),
  /** A imagem de costas (E5c). Ausente = o pedido de sempre, byte a byte. */
  backAssetId: z.uuid().nullish(),
  durationSeconds: z.number().int().positive().max(600),
  /** A resolução escolhida. Ausente = a padrão do modelo (a menor a partir de 720p). */
  resolution: z.string().regex(/^[A-Za-z0-9.]{1,16}$/).optional(),
  /** O som nativo do modelo. Ausente = desligado. */
  withAudio: z.boolean().default(false),
  /** A proporção escolhida. Ausente ou nula = a da imagem de partida. */
  aspectRatio: z.string().regex(/^\d{1,2}:\d{1,2}$/).nullish(),
  /** A ficha de cena, quando o pedido vem da Máquina de Storyboard. */
  scene: z.object({ id: z.uuid() }).nullish(),
  /**
   * O estilo e os ajustes — só CHAVES (docs/plano-estilos-video.md §4.3). O
   * schema recusa a que não existe aqui, na primeira linha da ação: antes do
   * catálogo, do saldo e do provedor. Ausente = o pedido de sempre.
   */
  style: videoStyleSchema.nullish(),
  fittingAction: z.enum(FITTING_ACTIONS).optional(),
});

/**
 * O que dizer ao modelo quando o usuário não dirigiu nada.
 *
 * O Kling exige `prompt` — mandar string vazia é 422. Então existe uma frase, e
 * como existe, ela é **registrada** em `prompt_compiled.structure` com a origem
 * marcada: quem lê a auditoria daqui a seis meses precisa saber que o sistema
 * falou, e o que ele falou.
 *
 * Ela é deliberadamente a menor direção possível — animar o que está lá, sem
 * inventar cena. A invariante 13 proíbe o sistema de injetar cena quando o
 * usuário dirigiu; aqui ninguém dirigiu, e o mínimo para a API aceitar não é
 * cena, é a instrução de não mudar nada.
 */
/**
 * The clock of the action — `maxDuration = 60` in the route. What the Diretor
 * may use is what is left after keeping the fal submission's own ceiling
 * (`SUBMIT_TIMEOUT_MS`, 20 s, in fal-queue.ts) and a margin for the database.
 */
const ACTION_BUDGET_MS = 60_000;
const RESERVED_AFTER_DIRECTOR_MS = 25_000;

/** For how long a click without a generation is refused. With one, the row itself answers. */
const CLICK_SECONDS = 24 * 60 * 60;

/** The copies that say who the person is, front and back. The start frame stays whole. */
const IDENTITY_COPY = { longEdge: 1536, quality: 90 };

/** What each route asks of a starting picture, read in fal's pages on 28/12/2026. Veo says 8 MB: ours stops a little before. */
const CLIP_PICTURES = [
  { route: /^kling\/v4/, minImageSide: 300, maxImageBytes: 30_000_000 },
  { route: /^fal-ai\/kling-video\/v3\//, minImageSide: 300 },
  { route: /^bytedance\/seedance-/, minImageSide: 0, maxImageBytes: 30_000_000 },
  { route: /^fal-ai\/veo3\.1/, minImageSide: 0, maxImageBytes: 7_500_000 },
];

const DEFAULT_MOTION_EN =
  "Animate this image with natural, subtle motion, keeping the subject, framing and scene unchanged.";

export async function runVideoSubmission(input: unknown): Promise<VideoGenerationResult> {
  const startedAt = Date.now();
  const parsed = requestSchema.safeParse(input);

  if (!parsed.success) return fail("invalid");

  const request = parsed.data;
  const action = request.fittingAction;
  if (action && (request.style || request.scene || fittingMotionIssue(action, !!request.backAssetId))) {
    return fail("invalid");
  }
  // «Criar um clipe» não leva nada dos blocos de venda, e só ele nasce sem imagem.
  const flowId = request.workflowId;
  if (request.clip && !flowId) return fail("invalid");
  const clip = request.clip && flowId ? { ...request.clip, flowId } : undefined;
  const sourceAssetId = clip ? clip.sourceAssetId : request.sourceAssetId;
  if (sourceAssetId === undefined) return fail("invalid");
  if (clip && (request.sourceAssetId || action || request.style || request.backAssetId || request.motionClip || request.scene)) {
    return fail("invalid");
  }
  // Caractere nulo ou emoji cortado ao meio: o banco o recusaria já com o clique gasto.
  if (clip && [request.prompt, clip.speech?.text ?? "", clip.music ?? ""].some((text) => !text.isWellFormed() || text.includes("\0"))) return fail("invalid");
  const references = clip?.references;
  // Consultar imagens e partir de uma são pedidos diferentes.
  if (references && sourceAssetId !== null) return fail("invalid");
  const textOnly = sourceAssetId === null && !references;
  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;

  if (!userId) return fail("unauthenticated");

  // 0. «Criar um clipe»: este clique já virou uma geração? Então é ela a resposta, em qualquer
  //    estado, sem traduzir nem enviar. A linha nasce antes da fal e não vence: é ela, e não a
  //    marca de 24 h do passo 4d, que segura um clique repetido no mês que vem.
  if (clip) {
    const { data: sent, error: lookupError } = await supabase
      .from("generations")
      .select("id")
      .eq("user_id", userId)
      .eq("project_id", request.projectId)
      .eq("workflow_id", clip.flowId)
      .eq("node_id", request.nodeId)
      .eq("params->>click_id", clip.clickId)
      .limit(1)
      .maybeSingle();

    if (lookupError) return fail("error");
    if (sent) return { ok: true, generationId: sent.id, alreadySent: true };
  }

  // Copiar um movimento pede alguém para copiá-lo: sem imagem é recusa, nunca «só texto».
  if (clip?.motionClip && textOnly) return fail("no_source_image");
  if (clip?.motionClip && (clip.directions || clip.speech || clip.music)) return fail("invalid");
  // A folha conta a história sozinha. Sem ela, alguém tem de dizer o que acontece.
  const toldBySheet = references?.some((item) => item.role === "storyboard");
  if ((textOnly || (references && !toldBySheet)) && request.prompt.trim() === "") return fail("no_prompt");
  if (clip?.directions?.look && !textOnly) return fail("look_with_image");

  // 1. O endereço de retorno. Primeiro de todos, e é o cinto de segurança do
  //    ciclo: em desenvolvimento a variável fica ausente de propósito, e a
  //    recusa aqui é o que impede um trabalho de sair sem ter para onde voltar.
  const webhookBase = process.env.FAL_WEBHOOK_URL;

  if (!webhookBase || webhookBase.trim() === "") return fail("webhook_not_configured");

  // 1b. E ela precisa apontar para o **nosso endpoint**, não só existir.
  //
  //     A trava de presença nasceu em 13/08 para impedir o pior desfecho: um
  //     vídeo aceito, gerado, cobrado — e sem retorno. Em 28/08 esse desfecho
  //     aconteceu assim mesmo, com a variável **presente e apontando para a raiz
  //     do túnel**: quatro clipes pagos, zero entregas, quatro reconciliações à
  //     mão quinze minutos depois.
  //
  //     `new URL` também é o que impede um valor sem esquema de derrubar a rota
  //     com um 500 — aqui a recusa é nomeada, e barata.
  if (!apontaParaOWebhook(webhookBase)) return fail("webhook_url_invalid");

  // 2. O modelo, do catálogo. O browser só nomeia um id.
  const { data: model } = await supabase
    .from("ai_models")
    .select(
      "id, slug, enabled, capabilities, aspect_ratios, ai_providers (slug, env_var_name, enabled), ai_model_video_prices (duration_seconds, resolution, with_audio, sparks, sort_order)",
    )
    .eq("id", request.modelId)
    .maybeSingle();

  const providerRow = model?.ai_providers;

  if (
    !model ||
    !providerRow ||
    !model.enabled ||
    !providerRow.enabled ||
    !model.capabilities.includes("video_gen")
  ) {
    return fail("invalid");
  }

  const guide = clip?.motionClip ? { ...clip.motionClip, expectedSparks: clip.expectedSparks, phoneGaze: false } : request.motionClip;
  const motionRoute = motionModel(model.slug);
  if ((motionRoute !== null) !== !!guide) return fail("invalid");
  if (guide && (action || request.style || request.scene || request.backAssetId || request.withAudio ||
      !motionSeconds.safeParse(request.durationSeconds).success)) return fail("invalid");
  // Text for a route that has no prompt would be paid for and lost.
  if (motionRoute && !motionRoute.readsText && (request.prompt.trim() !== "" || guide?.phoneGaze)) return fail("invalid");

  const provider = findVideoProvider(providerRow.slug);

  if (!provider || !isProviderConfigured(providerRow.env_var_name)) {
    return fail("not_configured");
  }

  // 2b. O preço **desta escolha** — duração, resolução, som —, do catálogo. Tem
  //     de ser UMA linha, e a função que a procura aqui é a mesma que a tela usou
  //     para mostrar o preço sob o botão (`video-options`). Sem resolução no
  //     pedido (a Máquina), vale a padrão do modelo. Nada é "aproximado" no
  //     servidor: escolha que o catálogo não vende é recusada, nunca trocada.
  //     (Era "a primeira linha da duração, pelo sort_order" até 14/12/2026 —
  //     certo enquanto havia uma linha só por duração.)
  const options: VideoOption[] = (model.ai_model_video_prices ?? []).map((row) => ({
    seconds: row.duration_seconds,
    resolution: row.resolution,
    withAudio: row.with_audio,
    sparks: row.sparks,
  }));
  // Uma fala ou uma trilha num vídeo mudo seria paga e perdida. Antes do preço, para a recusa dizer o porquê.
  const mute = !ownsItsSound(model.slug) && !(request.withAudio && options.some((option) => option.withAudio));
  if ((clip?.speech || clip?.music) && mute) return fail("speech_needs_sound");
  // Quem consulta imagens sai sempre com som.
  if (references && mute) return fail("invalid");

  const resolution = request.resolution ?? defaultResolution(options);
  const price =
    resolution === null
      ? null
      : findVideoOption(options, {
          seconds: request.durationSeconds,
          resolution,
          withAudio: request.withAudio,
        });

  if (!price) return fail("unsupported_duration");
  if (clip && price.sparks !== clip.expectedSparks) return fail("price_changed");
  if (guide && price.sparks !== guide.expectedSparks) return fail("unsupported_duration");

  // 2c. A proporção é escolha de quem gera, em todo modelo (T1g, 17/12/2026).
  //     Nula = a da imagem. Na lista do modelo, viaja no pedido. Fora dela, mas
  //     das que a casa sabe recortar, quem muda é a imagem de partida (passo 4).
  //     Só com texto, ou consultando imagens, não há imagem para seguir nem para
  //     recortar: a proporção é obrigatória, e tem de ser das que a rota aceita.
  const aspectRatio = request.aspectRatio ?? null;
  const sibling = references
    ? provider.referenceRoute(model.slug)
    : textOnly
      ? provider.textRoute(model.slug)
      : null;

  if (references && !sibling) return fail("invalid");
  if (textOnly && !sibling) return fail("needs_image");

  const framing = sibling
    ? textFraming(sibling.aspectRatios, aspectRatio)
    : resolveFraming(model.aspect_ratios ?? [], aspectRatio);

  if (!framing) return fail("invalid");
  // Modelo com proporções próprias só entrega as dele, e recortaria a nossa foto de novo.
  if (framing.kind === "crop" && model.aspect_ratios?.length) return fail("invalid");

  const nativeAspectRatio = framing.kind === "native" ? framing.ratio : null;

  // 2d. A imagem de costas só vai a quem sabe recebê-la — e quem sabe é a forma do
  //     pedido de cada rota, perguntada ao adaptador. Mandada a outro modelo, é
  //     recusa: ignorá-la em silêncio seria vender um clipe que não a usou.
  const backAssetId = request.backAssetId ?? null;
  const secondView = backAssetId === null ? null : provider.secondViewMention(model.slug);

  if (backAssetId !== null && (secondView === null || backAssetId === sourceAssetId)) {
    return fail("invalid");
  }

  // 3. A menção. Recusada aqui, que é antes do saldo, antes da tradução e antes
  //    do provedor — **zero Spark, e não "quase zero"**.
  if ([request.prompt, clip?.speech?.text ?? "", clip?.music ?? ""].some((text) => findMentions(text).length > 0)) {
    return fail("mention_not_supported");
  }

  // Só em «Criar um clipe», o que está entre aspas fica como a pessoa escreveu — é a fala, ou
  // a placa na parede: sai antes da tradução e volta igual (lib/prompt/quoted.ts).
  const scenePt = request.prompt.trim();
  const held = clip ? holdQuoted(scenePt) : { text: scenePt, quoted: [] };

  const heldMusic = holdQuoted(clip?.music ?? "");

  if (!held || !heldMusic || (clip?.speech && quoteSpeech(clip.speech.text) === null)) return fail("quotes_unclear");

  // 3b. A ficha de cena, quando há uma — Ciclo 3 · Fase 3.
  //
  //     Lida aqui, antes de qualquer coisa cara, pelo mesmo motivo de tudo o
  //     mais nesta ordem: uma cena que não é de quem pediu tem de custar zero.
  //     O `submit_video_generation` confere de novo (VD008) e é ele a fechadura;
  //     esta leitura existe para a recusa ter frase, e para a PROCEDÊNCIA ser
  //     recomposta da ficha em vez de aceita do navegador.
  //
  //     `buildSceneMotion` é a mesma função pura que a Máquina usou para compor
  //     o texto — chamada aqui pela razão de sempre: uma segunda maneira de
  //     compor seria uma segunda chance de as duas discordarem.
  let sceneProvenance: { ordem: number; movimento_pt: string } | null = null;

  if (request.scene) {
    const { data: ficha } = await supabase
      .from("storyboard_scenes")
      .select("ordem, acao, movimento, storyboards!inner (project_id)")
      .eq("id", request.scene.id)
      .eq("user_id", userId)
      .eq("storyboards.project_id", request.projectId)
      .maybeSingle();

    if (!ficha) return fail("unknown_scene");

    sceneProvenance = {
      ordem: ficha.ordem,
      movimento_pt: buildSceneMotion({ acao: ficha.acao, movimento: ficha.movimento }),
    };
  }

  // 3c. Em «Criar um clipe», o projeto e o fluxo são conferidos antes da tradução, que nos
  //     custa. A fechadura continua sendo `submit_video_generation` (VD002 e VD009).
  if (clip) {
    const { data: flow, error: flowError } = await supabase
      .from("workflows")
      .select("id")
      .eq("id", clip.flowId)
      .eq("project_id", request.projectId)
      .eq("user_id", userId)
      .maybeSingle();

    if (flowError) return fail("error");
    if (!flow) return fail("invalid");
  }

  // 4. A imagem de partida. RLS responde de quem ela é: um id de outra pessoa
  //    simplesmente não carrega.
  const [payloads, source, consulted] = await Promise.all([
    sourceAssetId === null
      ? null
      : loadImagePayloads(supabase, [sourceAssetId, ...(backAssetId ? [backAssetId] : [])]),
    request.style && sourceAssetId !== null
      ? readSourceFacts(supabase, sourceAssetId)
      : NO_SOURCE_FACTS,
    Promise.all((references ?? []).map((item) => loadImagePayload(supabase, item.assetId))),
  ]);

  if (sourceAssetId !== null && (!payloads || payloads.length === 0)) return fail("missing_reference");
  if (consulted.some((image) => !image?.mimeType.startsWith("image/"))) return fail("missing_reference");

  const backImage = payloads?.[1] ?? null;
  let sourceImage = payloads?.[0] ?? null;
  let motionVideo: Blob | undefined;
  if(guide){
    try{
      // Submit exactly the bytes inspected. Never accept a client URL or fetch
      // a replaceable object twice between verification and pricing.
      const {data:blob}=await supabase.storage.from("assets").download(clipPath(userId,guide.id));
      if(!blob || !await inspectMotion(blob,request.durationSeconds)) return fail("missing_reference");
      motionVideo = blob;
    }catch{return fail("missing_reference");}
  }
  let reframed: { de: string; para: string } | null = null;

  // 4b. O modelo que segue a imagem recebe a imagem JÁ na proporção pedida. Um
  //     recorte que falha é recusa, aqui, antes da tradução e do saldo: mandar a
  //     imagem inteira entregaria outra proporção pelo mesmo preço.
  if (framing.kind === "crop" && sourceImage) {
    const result = await reframeToRatio(sourceImage, framing.ratio);

    if (!result) return fail("error");

    sourceImage = result.image;
    if (result.cropped) reframed = { de: result.from, para: result.to };
  }

  // 4c. O tamanho que o modelo aceita, conferido na imagem que vai de fato: depois do
  //     recorte, nunca antes. Fora do movimento, só em «Criar um vídeo»: o peso só entra quando
  //     a foto passa do teto, para a leve sair byte a byte, no formato em que veio.
  if (motionRoute || (clip && sourceImage)) {
    const fitted =
      sourceImage && (await (motionRoute ? motionImage(sourceImage, motionRoute) : fitPicture(sourceImage, model.slug)));

    if (!fitted) return fail("motion_image_size");

    sourceImage = fitted;
  }

  // As de consulta vão inteiras, sem recorte. Só quando passam juntas do peso que uma sozinha teria é que o dividem.
  const framed = await Promise.all(consulted.map((image) => image && withMargin(image, model.slug)));
  const weight = framed.reduce((sum, image) => sum + Buffer.byteLength(image?.base64 ?? "", "base64"), 0);
  const share = weight > 30_000_000 ? framed.length : 1;
  const referenceImages: ImagePayload[] = [];
  for (const image of framed) {
    const fitted = image && (await fitPicture(image, model.slug, share));

    if (!fitted) return fail("motion_image_size");

    referenceImages.push(fitted);
  }

  // 4c-bis. «Criar um clipe»: a fala, a trilha e os Ajustes entram depois da cena, em frases da casa. A fala
  //     não passa pelo tradutor: vai como a pessoa a escreveu (lib/prompt/clip.ts). O que já não
  //     cabe com a cena em português é recusado aqui, antes de gastar o clique e a tradução.
  const writeClip = clip
    ? (scene: string, musicEn: string) =>
        composeClip({
          sceneEn: scenePt === "" ? null : scene,
          defaultEn: guide ? "" : DEFAULT_MOTION_EN,
          hasQuoted: held.quoted.length + heldMusic.quoted.length > 0,
          directions: clip.directions,
          speech: clip.speech,
          references: references?.map((item) => item.role),
          musicEn,
        })
    : null;
  if (writeClip && writeClip(scenePt, clip?.music ?? "").text.length > VIDEO_PROMPT_LIMIT) return fail("prompt_too_long");

  // 4d. Um clique, um envio. A marca é gasta antes da tradução, então clique repetido não
  //     traduz nem envia. `maybe_sent` afirma que ela JÁ estava gasta; banco que não respondeu
  //     é `error`, porque a tela conta os dois minutos a partir do primeiro `maybe_sent`. O
  //     ambiente é fixo e o nome é próprio: nunca bate com as marcas do TikTok, na mesma tabela.
  if (clip) {
    const mark = await claimOnce(userId, "live", `clip:${clip.clickId}`, CLICK_SECONDS);

    if (mark !== "first") return fail(mark === "used" ? "maybe_sent" : "error");
  }

  // 5. Português entra, inglês sai — antes de um Spark estar em risco.
  let sceneEn = action || guide ? "" : DEFAULT_MOTION_EN;
  let musicEn = "";
  const written = [
    { id: "cena", ...held },
    { id: "trilha", ...heldMusic },
  ].filter((item) => item.text !== "");
  const translatable = written.filter((item) => !clip || hasWordsOutsideQuotes(item.text));
  // Numa ida só, a cena e a trilha.
  const translation = await translateItems(supabase, translatable.map(({ id, text }) => ({ id, text })));

  if (!translation.ok) return fail("translation_failed");

  for (const item of written) {
    const translated = translatable.includes(item) ? (translation.translations[item.id] ?? "").trim() : item.text;
    const restored = translated === "" ? null : restoreQuoted(translated, item.quoted);

    // Uma frase que foi e não voltou não é coisa para remendar: o usuário
    // pagaria o preço cheio por um vídeo sem o que ele pediu.
    if (restored === null) return fail("translation_failed");

    if (item.id === "cena") sceneEn = restored;
    else musicEn = restored;
  }
  const quotedKept = held.quoted.length + heldMusic.quoted.length;

  // 5a. «Criar um clipe»: o mesmo pedido do passo 4c-bis, agora com a cena em inglês.
  const asked = writeClip ? writeClip(sceneEn, musicEn) : null;
  if (asked) sceneEn = asked.scene;

  // 5b. O estilo, quando a pessoa marcou um: o pedido inteiro é montado aqui, da
  //     receita da casa (docs/plano-estilos-video.md §4.4), e o que ela escreveu
  //     entra nele como «algo a mais». Sem estilo, `promptText` é a frase de
  //     sempre — nem uma letra diferente.
  const compose = (timeline: DirectorTimeline | null) =>
    request.style
      ? composeVideoPrompt({
          choice: request.style,
          durationSeconds: request.durationSeconds,
          aspectRatio,
          withAudio: price.withAudio,
          extraEn: scenePt === "" ? "" : sceneEn,
          director: timeline,
          backVisible: source.backVisible,
          secondView,
        })
      : null;

  // Primeiro com a linha da casa, que não custa nada: o que não cabe no teto de
  // texto do provedor nem cortando gestos é recusado AQUI, com o conserto na
  // frase — antes do Diretor, que custaria uma ida ao modelo por um vídeo que não
  // vai sair. Cortar o texto da pessoa no meio seria cobrar por um vídeo que
  // ouviu metade do que ela disse.
  const house = compose(null);

  if (house && !house.ok) return fail("prompt_too_long");

  // Sem estilo, a frase da pessoa dirige sozinha; com a imagem de costas, o pedido
  // só ganha a frase que diz ao modelo de quem ela é.
  const motion = action ? composeFittingMotion(action, request.durationSeconds, sceneEn, secondView) : null;
  if (motion && !motion.ok) return fail(motion.reason);
  const plain = asked ? asked.text : motion ? motion.text :
    secondView === null ? sceneEn : `${closed(sceneEn)} ${closed(secondViewSentence(secondView))}`;

  if (secondView !== null && !house && plain.length > VIDEO_PROMPT_LIMIT) {
    return fail("prompt_too_long");
  }

  // 5c. O Diretor (E3), quando há estilo: um modelo de texto olha a imagem de
  //     partida e escreve os gestos para AQUELE produto. Ajudante, nunca portão —
  //     tudo o que der errado volta como «linha da casa», e o vídeo segue igual.
  //     Sem estilo ele nem é chamado. Sem saldo para o vídeo, também não: o
  //     passo 6 vai recusar, e chamar o modelo antes seria gastar à toa.
  let director: (DirectorOutcome & { produto_lido: boolean }) | null = null;

  if (request.style && sourceImage) {
    const { productEn } = source;
    const { data: wallet } = await supabase
      .from("wallets")
      .select("balance_cents")
      .eq("user_id", userId)
      .maybeSingle();
    const enough = (wallet?.balance_cents ?? 0) >= price.sparks * CENTS_PER_SPARK;

    director = {
      ...(enough
        ? await runDirector({
            supabase,
            image: sourceImage,
            backImage,
            secondView: secondView !== null,
            choice: request.style,
            durationSeconds: request.durationSeconds,
            productEn,
            extraEn: scenePt === "" ? "" : sceneEn,
            backVisible: source.backVisible,
            timeoutMs: ACTION_BUDGET_MS - RESERVED_AFTER_DIRECTOR_MS - (Date.now() - startedAt),
          })
        : { origem: "casa" as const, motivo: "sem_saldo" as const, modelo: null, ms: 0 }),
      produto_lido: productEn !== null,
    };
  }

  // Com o Diretor, o pedido é remontado com os gestos dele; se não couber, o
  // compositor volta sozinho para a linha da casa e grava por quê.
  const directed = director?.origem === "diretor" ? compose(director.timeline) : null;
  const composed = directed && directed.ok ? directed : house;

  const promptText = guide?.phoneGaze ? selfieDirection(plain) : composed ? composed.text : plain;
  if ((clip || guide?.phoneGaze) && promptText.length > VIDEO_PROMPT_LIMIT) return fail("prompt_too_long");

  const promptCompiled = {
    text: promptText,
    structure: {
      cena_pt: scenePt,
      // Com estilo e sem texto, ninguém disse nada: a frase padrão não foi ao
      // modelo, e gravá-la aqui diria que foi.
      cena_en: composed && scenePt === "" ? "" : sceneEn,
      // Marcado, porque a frase padrão é o sistema falando. Um registro que não
      // distingue "o usuário não escreveu nada" de "o usuário escreveu isto" é
      // um registro que envelhece em falso.
      cena_origem: guide ? "video_movimento" : action ? "acao_provador" : scenePt === "" ? (references ? ("imagens" as const) : ("padrao" as const)) : ("usuario" as const),
      // Quantos trechos entre aspas foram ao modelo como a pessoa os escreveu.
      ...(quotedKept > 0 ? { aspas_preservadas: quotedKept } : {}),
      // As chaves dos Ajustes, a fala, quem fala, as frases que foram e a versão delas.
      ...(asked?.audit ? { clipe: asked.audit } : {}),
      ...(clip?.music ? { trilha: { pt: clip.music, en: musicEn } } : {}),
      ...(motion ? { movimento_provador: motion.audit } : {}),
      // Na ordem em que foram: a primeira é @Image1.
      ...(references
        ? {
            partida: "imagens" as const,
            referencias: references.map((item, index) => ({
              asset_id: item.assetId,
              papel: item.role,
              ...(framed[index] !== consulted[index] ? { margem: true } : {}),
            })),
          }
        : textOnly
          ? { partida: "texto" as const }
          : { fonte_asset_id: sourceAssetId }),
      ...(backAssetId ? { costas_asset_id: backAssetId } : {}),
      duracao_segundos: request.durationSeconds,
      resolucao: price.resolution,
      som_nativo: price.withAudio,
      proporcao: aspectRatio ?? "da imagem",
      // Como a proporção foi cumprida, quando não foi pelo campo do modelo: a
      // imagem de partida saiu recortada, e de quanto para quanto.
      ...(framing.kind === "crop"
        ? { enquadramento: reframed ? { modo: "recorte" as const, ...reframed } : { modo: "ja_estava" as const } }
        : {}),
      endpoint: sibling?.endpoint ?? model.slug,
      // A auditoria bilíngue da invariante 13 ganha a procedência da ficha
      // quando o pedido vem da Máquina: qual cena, e o que a ficha dizia ao
      // gerar. Ausente num vídeo comum, e ausente é honesto — não havia ficha.
      ...(sceneProvenance ? { storyboard: sceneProvenance } : {}),
      // As chaves, a versão do catálogo e cada frase usada, com a origem.
      ...(composed ? { receita: composed.audit } : {}),
      // O que o Diretor fez: quem escreveu os gestos, com que modelo, em quanto
      // tempo e quanto nos custou (nada para a carteira); ou por que caiu na
      // linha da casa. A linha que foi ao modelo está em `receita.linha_do_tempo`.
      ...(director ? { diretor: directorRecord(director) } : {}),
    },
  };

  // As duas que identificam a pessoa viajam reduzidas: servem para reconhecê-la, e
  // a de partida já vai inteira. Feitas antes da linha, para nada lento ficar
  // entre ela e a submissão.
  const secondViewImages = backImage && sourceImage
    ? await Promise.all([sourceImage, backImage].map((image) => reducedCopy(image, IDENTITY_COPY)))
    : null;

  // 6. A linha, antes da chamada. Ela também confere saldo, projeto e preço —
  //    e **não cobra nada**.
  const { data: generation, error: submitError } = await supabase.rpc(
    "submit_video_generation",
    {
      p_model_id: model.id,
      p_project_id: request.projectId,
      p_workflow_id: request.workflowId ?? undefined,
      p_node_id: request.nodeId,
      p_duration_seconds: request.durationSeconds,
      p_resolution: price.resolution,
      p_with_audio: price.withAudio,
      p_prompt_user_pt: scenePt === "" ? undefined : scenePt,
      p_prompt_compiled: promptCompiled,
      p_params: {
        ...(references
          ? { starts_from: "references", references }
          : textOnly
            ? { starts_from: "text" }
            : { source_asset_id: sourceAssetId }),
        ...(guide ? {motion_clip_id:guide.id,phone_gaze:!!guide.phoneGaze} : {}),
        ...(backAssetId ? { back_asset_id: backAssetId } : {}),
        ...(clip ? { click_id: clip.clickId } : {}),
        prompt_pt: scenePt,
        aspect_ratio: aspectRatio,
        // From the click to this row. The rest of the wait is the row's own:
        // `created_at` to `completed_at`.
        tempo: { preparo_ms: Date.now() - startedAt },
        ...(request.style ? { estilo: request.style } : {}),
        ...(action ? { fittingAction: action } : {}),
      },
      p_summary: {
        duracao_segundos: request.durationSeconds,
        resolucao: price.resolution,
        som_nativo: price.withAudio,
        cena_origem: promptCompiled.structure.cena_origem,
        ...(request.style ? { estilo_de_conteudo: request.style.key } : {}),
      },
      p_scene_id: request.scene?.id ?? undefined,
    },
  );

  if (submitError || !generation) {
    return fail(SUBMIT_ERROR_CODES[submitError?.code ?? ""] ?? "error");
  }

  // 6b. Em «Criar um clipe», o preço é relido com a linha já gravada. Uma troca de preço recusa
  //     quando há vídeo na fila: ou ela vê esta linha, ou nós vemos o preço novo — e aí nada sai.
  if (clip) {
    const { data: now } = await supabase
      .from("ai_model_video_prices")
      .select("sparks")
      .eq("model_id", model.id)
      .eq("duration_seconds", price.seconds)
      .eq("resolution", price.resolution)
      .eq("with_audio", price.withAudio)
      .maybeSingle();

    if (now?.sparks !== clip.expectedSparks) {
      const closed = await completeVideoGeneration({
        generationId: generation.id,
        providerJobId: null,
        outcome: { state: "failed", detail: "O preço mudou antes do envio. Nada foi cobrado.", refused: false },
      }).catch(() => null);

      return fail(closed?.kind === "failed" ? "price_changed" : "error");
    }
  }

  // 7. A chamada. O id da geração viaja na URL de retorno, o que fecha a corrida
  //    entre o webhook e o passo 8: a fal não precisa que o protocolo já esteja
  //    gravado para nós sabermos de quem é a entrega.
  const webhookUrl = buildWebhookUrl(webhookBase, generation.id);

  let submission;

  try {
    submission = await provider.submitVideo({
      model: { slug: model.slug },
      input: {
        prompt: promptText,
        image: sourceImage,
        ...(references ? { references: referenceImages } : {}),
        ...(motionVideo ? { motionVideo: await motionDeliveryUrl(generation.id, motionVideo) } : {}),
        durationSeconds: request.durationSeconds,
        resolution: price.resolution,
        withAudio: price.withAudio,
        aspectRatio: nativeAspectRatio,
        ...(secondViewImages
          ? { secondView: { front: secondViewImages[0], back: secondViewImages[1] } }
          : {}),
      },
      webhookUrl,
    });
  } catch (error) {
    // A linha existe e não temos a confirmação do envio: a resposta da fal pode
    // ter se perdido. Marcá-la como falha aqui é o que impede um node de
    // nascer preso em "Na fila". A falha não cobra; se o aviso de vídeo pronto
    // chegou antes, a linha já terminou, e esta chamada não muda nada.
    await completeVideoGeneration({
      generationId: generation.id,
      providerJobId: null,
      outcome: { state: "failed", detail: providerErrorDetail(error), refused: false },
    }).catch(() => undefined);

    const kind = error instanceof ProviderError ? error.kind : "provider";

    return {
      ok: false,
      reason:
        kind === "not_configured"
          ? "not_configured"
          : kind === "account"
            ? "provider_account"
            : kind === "refused"
              ? "refused"
              : "error",
      detail: providerErrorDetail(error),
    };
  }

  // 8. O protocolo e as URLs, guardadas como vieram.
  const { error: attachError } = await supabase.rpc("attach_video_job", {
    p_generation_id: generation.id,
    p_provider_job_id: submission.requestId,
    p_provider_urls: {
      status_url: submission.statusUrl,
      response_url: submission.responseUrl,
      cancel_url: submission.cancelUrl,
    },
  });

  // VD005 aqui não é falha: significa que o webhook chegou **primeiro** e a linha
  // já é terminal — ele carrega o id da geração na URL e não depende deste
  // protocolo. O trabalho deu certo; só chegou fora de ordem.
  if (attachError && attachError.code !== "VD005") {
    return fail("error");
  }

  const { data: wallet } = await supabase
    .from("wallets")
    .select("balance_cents")
    .eq("user_id", userId)
    .maybeSingle();

  return {
    ok: true,
    generationId: generation.id,
    providerJobId: submission.requestId,
    // O que **será** cobrado. Nada foi cobrado ainda, e a tela repete depois do
    // clique exatamente o número que disse antes dele.
    sparksToCharge: price.sparks,
    balanceSparks: Math.floor((wallet?.balance_cents ?? 0) / CENTS_PER_SPARK),
  };
}

/** A imagem como a rota a aceita, ou `null`. `share`: quantas dividem o peso de um pedido. A leve sai byte a byte. */
function fitPicture(image: ImagePayload, slug: string, share = 1): Promise<ImagePayload | null> | ImagePayload {
  const picture = CLIP_PICTURES.find(({ route }) => route.test(slug));
  if (!picture) return image;

  const { minImageSide } = picture;
  const maxImageBytes = (picture.maxImageBytes ?? Infinity) / share;

  if (Buffer.byteLength(image.base64, "base64") > maxImageBytes) return motionImage(image, { minImageSide, maxImageBytes });

  return minImageSide > 0 ? motionImage(image, { minImageSide }) : image;
}

/**
 * O Kling só aceita imagem entre 2:5 e 5:2, e uma folha de 3 x 2 quadros deitados já passa disso. A de
 * consulta ganha margem branca até um pouco dentro do limite: nada se corta nem se deforma. Dentro dele,
 * menor que 300 px ou ilegível, volta a mesma, e quem decide é `fitPicture`. Nunca a de partida: ali a
 * margem apareceria no vídeo.
 */
async function withMargin(image: ImagePayload, slug: string): Promise<ImagePayload> {
  if (!slug.startsWith("kling/")) return image;

  try {
    const picture = openImage(Buffer.from(image.base64, "base64"));
    const { width = 0, height = 0, orientation = 1 } = await picture.metadata();
    const long = Math.max(width, height);
    const short = Math.min(width, height);

    if (short < 300 || long / short <= 2.5) return image;

    // Acima de 4, o EXIF diz que a foto está guardada deitada: girada, os lados trocam.
    const wide = width > height !== orientation > 4;
    const side = Math.ceil(long / 2.48);
    const bytes = await picture
      .rotate()
      .resize({ width: wide ? long : side, height: wide ? side : long, fit: "contain", background: "#ffffff" })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 95 })
      .toBuffer();

    return { mimeType: "image/jpeg", base64: bytes.toString("base64") };
  } catch {
    return image;
  }
}

/** O que a geração da imagem de partida conta sobre ela. */
type SourceFacts = { productEn: string | null; backVisible: boolean };

const NO_SOURCE_FACTS: SourceFacts = { productEn: null, backVisible: false };

/**
 * O texto do produto da imagem de partida, em inglês — quando ela nasceu de um
 * Gerar Imagem com um card de Produto que falava (a F2 da Frente 1 gravou
 * `descricao_en` em cada referência). Lido da geração que fez a imagem, pela
 * RLS: o navegador não manda texto de produto, e não poderia mandar um falso.
 *
 * E se as costas da roupa aparecem nela (E5b): só quando a receita da imagem pôs
 * o espelho, que por sua vez só entra com a foto das costas. Uma imagem enviada,
 * ou feita sem estilo, não diz nada — e o silêncio lê como «não aparecem».
 */
async function readSourceFacts(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  assetId: string,
): Promise<SourceFacts> {
  const { data } = await supabase
    .from("generations")
    .select("prompt_compiled")
    .eq("result_asset_id", assetId)
    .limit(1)
    .maybeSingle();

  const parsed = z
    .object({
      structure: z.object({
        receita: z.object({ espelho: z.string().nullish() }).nullish().catch(null),
        referencias: z
          .array(
            z.object({
              descricao_en: z.string().nullable().optional(),
              grupo: z.object({ rotulo: z.string().optional() }).nullable().optional(),
            }),
          )
          .default([]),
      }),
    })
    .safeParse(data?.prompt_compiled);

  if (!parsed.success) return NO_SOURCE_FACTS;

  const seen = new Set<string>();
  const texts: string[] = [];

  for (const reference of parsed.data.structure.referencias) {
    const text = (reference.descricao_en ?? "").replace(/\s+/g, " ").trim();

    if (text === "" || seen.has(text)) continue;

    seen.add(text);

    const label = (reference.grupo?.rotulo ?? "").trim();

    texts.push(label ? `${label}: ${text}` : text);
  }

  return {
    productEn: texts.length > 0 ? texts.join(" | ") : null,
    backVisible: parsed.data.structure.receita?.espelho === "com",
  };
}

function directorRecord(director: DirectorOutcome & { produto_lido: boolean }) {
  return director.origem === "diretor"
    ? {
        origem: "diretor" as const,
        modelo: director.modelo,
        ms: director.ms,
        custo_real_centavos: director.custo_real_centavos,
        produto_lido: director.produto_lido,
        gestos: [...director.timeline.gestos],
        detalhes: [...director.timeline.detalhes],
      }
    : {
        origem: "casa" as const,
        motivo: director.motivo,
        modelo: director.modelo,
        ms: director.ms,
        produto_lido: director.produto_lido,
        ...(director.detalhe ? { detalhe: director.detalhe } : {}),
      };
}

/** Códigos de recusa de submit_video_generation — ver a migration. */
const SUBMIT_ERROR_CODES: Record<string, VideoGenerationFailure> = {
  VD001: "insufficient_balance",
  VD002: "invalid",
  VD003: "invalid",
  VD004: "unsupported_duration",
  VD008: "unknown_scene",
  // O fluxo nomeado não é deste cliente (C2).
  VD009: "invalid",
};

/**
 * A URL de retorno desta geração.
 *
 * A base vem do ambiente e já traz o bypass da Vercel como query param; o que se
 * acrescenta é `g`, o id da geração. Montado com `URL` e não com concatenação
 * justamente porque a base **tem** query string: um `?` a mais transformaria o
 * bypass em parte do valor de `g` e a Vercel recusaria a entrega.
 *
 * O `g` é untrusted por natureza — a assinatura cobre corpo e cabeçalhos, não a
 * URL. Ele é usado só como chave de busca, e nada acontece sem assinatura
 * válida: o pior que um `g` adulterado faz é apontar para uma linha que não
 * casa com o `request_id` do corpo assinado, e o webhook recusa.
 */
/**
 * A URL de retorno é a nossa? — a trava de FORMA, irmã da de presença.
 *
 * Compara só o **caminho**, e de propósito: o host muda a cada túnel novo, e a
 * query carrega o segredo do Protection Bypass da Vercel em produção. O que não
 * pode variar é para onde ela aponta dentro do app.
 */
function apontaParaOWebhook(base: string): boolean {
  try {
    return new URL(base).pathname.replace(/\/+$/, "") === FAL_WEBHOOK_PATH;
  } catch {
    // Nem URL absoluta é. `buildWebhookUrl` lançaria adiante, e um 500 na rota
    // de submissão diria muito menos do que esta recusa nomeada.
    return false;
  }
}

function buildWebhookUrl(base: string, generationId: string): string {
  const url = new URL(base);

  url.searchParams.set("g", generationId);

  return url.toString();
}

function fail(reason: VideoGenerationFailure): VideoGenerationResult {
  return { ok: false, reason };
}

/**
 * A URL de retorno **responde**? — a segunda metade da trava, 29/08/2026.
 *
 * ---------------------------------------------------------------------------
 * Por que a trava de forma não bastou, pela segunda vez
 * ---------------------------------------------------------------------------
 *
 * 13/08 conferia **presença**, e em 28/08 uma variável presente e **errada**
 * custou quatro clipes pagos sem retorno. O conserto foi conferir **forma** — e
 * em 29/08, na primeira sonda da sessão seguinte, a forma passou: a linha de
 * ontem tinha sobrevivido no `.env.local` apontando para um túnel **morto**.
 * `pathname` perfeito, DNS sem resolver, `HTTP 000` em 8 ms.
 *
 * "Presente e morta" é o terceiro modo de falhar do mesmo endereço, e os três
 * têm o mesmo desfecho: o trabalho sai, gera, cobra, e ninguém aqui sabe.
 *
 * ---------------------------------------------------------------------------
 * Uma ida à rede POR CLIQUE, e não por submissão
 * ---------------------------------------------------------------------------
 *
 * Conferir vida em toda submissão poria uma volta pela internet dentro de cada
 * cena de um lote de dez. O portão é onde o dinheiro é autorizado, e é lá que a
 * pergunta cabe: **uma ida, antes do primeiro Spark**, ~700 ms medidos.
 *
 * ---------------------------------------------------------------------------
 * Só 401 e 405 são vida
 * ---------------------------------------------------------------------------
 *
 * São as duas respostas do **nosso** endpoint: 405 porque a rota só atende POST,
 * 401 porque a fechadura recusa quem não assina. Qualquer outra coisa —
 * 502 e 530 de um túnel cujo processo caiu, 404, ou um 200 de página genérica —
 * é alguém respondendo que **não é o webhook**, e aceitar isso reproduziria o
 * estrago com um verniz de verificação.
 */
const WEBHOOK_ALIVE_TIMEOUT_MS = 5000;

export type WebhookAliveResult =
  | { vivo: true }
  | { vivo: false; motivo: "nao_configurado" | "forma_invalida" | "sem_resposta"; status?: number };

export async function webhookResponde(): Promise<WebhookAliveResult> {
  const base = process.env.FAL_WEBHOOK_URL;

  if (!base || base.trim() === "") return { vivo: false, motivo: "nao_configurado" };
  if (!apontaParaOWebhook(base)) return { vivo: false, motivo: "forma_invalida" };

  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), WEBHOOK_ALIVE_TIMEOUT_MS);

  try {
    const resposta = await fetch(base, {
      method: "GET",
      signal: controle.signal,
      cache: "no-store",
    });

    if (resposta.status === 401 || resposta.status === 405) return { vivo: true };

    return { vivo: false, motivo: "sem_resposta", status: resposta.status };
  } catch {
    // DNS que não resolve, conexão recusada, ou os 5 segundos estourados. Para
    // quem clicou os três são a mesma frase: o endereço de retorno não responde.
    return { vivo: false, motivo: "sem_resposta" };
  } finally {
    clearTimeout(relogio);
  }
}
