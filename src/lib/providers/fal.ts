import "server-only";
import { motionModel, type MotionModel } from "@/lib/video/motion-models";

import {
  downloadFile,
  looksRefused,
  readQueueStatus,
  submitToQueue,
} from "@/lib/providers/fal-queue";
import {
  ProviderError,
  type TextRoute,
  type VideoGenerationProvider,
  type ImagePayload,
  type PictureAddress,
  type ReferenceRoute,
  type VideoJobState,
  type VideoPayload,
  type VideoSubmission,
} from "@/lib/providers/types";

/**
 * O adaptador da fal.ai — e a linha divisória que o adendo deste ciclo pediu.
 *
 * ---------------------------------------------------------------------------
 * O adaptador é do FORNECEDOR, não do modelo
 * ---------------------------------------------------------------------------
 *
 * Tudo que é mecânica — fila, assinatura, download, reconciliação — mora em
 * `fal-queue.ts` e não sabe o que é Kling. O que sobra aqui é o formato de
 * entrada e o formato de saída, e mesmo esses são **tabela**, não `if`.
 *
 * O critério de prova, escrito para poder ser cobrado: **acrescentar um segundo
 * modelo da fal é uma linha em `ai_models` mais, no máximo, uma entrada em
 * `ENDPOINT_OVERRIDES` — nunca uma mudança no motor.**
 *
 * Em 14/12/2026 o catálogo abriu (Kling 3 e 4, Seedance, Veo) e a afirmação de
 * agosto — "o contrato padrão cobre o Kling inteiro" — deixou de valer: cada
 * geração de modelo tem o seu pedido. Eles moram em `REQUEST_SHAPES`, logo
 * abaixo, por **prefixo de rota** — uma família, uma entrada —, e o critério de
 * prova continua o mesmo: modelo novo de uma família conhecida é uma linha no
 * catálogo e nada aqui.
 *
 * O identificador do endpoint também não é decidido aqui. Ele vem de
 * `ai_models.slug`, que para a fal **é a própria rota** — o que faz o catálogo
 * carregar a rota do provedor sem precisar de coluna nova.
 */

/** Which provider this file speaks for, matching ai_providers.slug. */
const PROVIDER_SLUG = "fal";

/**
 * O contrato padrão da fal para image-to-video, conferido na documentação
 * oficial em 13/08/2026:
 *
 *   prompt          string   obrigatório
 *   image_url       string   obrigatório — aceita **data URI base64**
 *   duration        "5"|"10" string, não número
 *   negative_prompt string   default "blur, distort, and low quality"
 *   cfg_scale       float    default 0.5
 *
 * Não há `aspect_ratio`, e a ausência é correta: em image-to-video a proporção
 * vem da imagem de entrada. Pedir uma seria mandar o modelo cortar o que o
 * usuário já enquadrou.
 *
 * **`duration` é string.** Mandar o número 5 é o tipo de erro que passa no
 * TypeScript, passa no lint, e volta como 422 do provedor depois do clique.
 */
function defaultImageToVideoInput(input: VideoRequestParts): Record<string, unknown> {
  // O contrato padrão não tem chave de som nem de proporção. Pedir uma das duas
  // a um modelo que não sabe recebê-la entregaria OUTRO clipe pelo preço deste —
  // então o pedido é recusado aqui, antes de sair, em vez de ser ignorado.
  if (input.withAudio || input.aspectRatio !== null || input.imageDataUri === null) {
    throw new ProviderError("provider", "this model takes neither native sound nor an aspect ratio, and needs a picture");
  }

  return {
    prompt: input.prompt,
    image_url: input.imageDataUri,
    duration: String(input.durationSeconds),
  };
}

/** What every request builder receives — the catalogue's choice, already validated upstream. */
type VideoRequestParts = {
  prompt: string;
  /** `null` when the clip is born from the text: the picture's field then leaves the request. */
  imageDataUri: string | null;
  durationSeconds: number;
  resolution: string;
  withAudio: boolean;
  aspectRatio: string | null;
  /** The front and the back of the same person, as data URIs (E5c). */
  secondView: { frontDataUri: string; backDataUri: string } | null;
};

/**
 * O pedido de cada família de modelo, lido da página de cada um em 14/12/2026
 * (scratchpad\a3-fonte\paginas). As diferenças que custam dinheiro ou um 422:
 *
 *   família      imagem             duração        resolução   som
 *   Kling 4.x    start_image_url    INTEIRO        sim         não tem
 *   Kling 3.0    start_image_url    string "5"     não (fixa)  generate_audio, padrão LIGADO
 *   Seedance     image_url          string "5"     sim         generate_audio, padrão LIGADO
 *   Veo 3.x      image_url          string "8s"    sim         generate_audio, padrão LIGADO
 *
 * **`generate_audio` vai SEMPRE por extenso** onde existe. Nos três o provedor
 * liga o som quando o campo falta, e no Kling e no Veo com som custa mais:
 * omitir o campo compraria o clipe caro cobrando do usuário o barato.
 *
 * `aspect_ratio` só sai quando a pessoa escolheu uma proporção. Sem ele, o
 * modelo segue a imagem — que é o que imagem-para-vídeo faz sozinho.
 */
const REQUEST_SHAPES: readonly {
  /** The route prefix a family shares. First match wins. */
  prefix: string;
  /** How the prompt names the person of the second view. Absent: the route takes none. */
  secondViewMention?: string;
  buildInput: (input: VideoRequestParts) => Record<string, unknown>;
}[] = [
  {
    prefix: "kling/v4",
    buildInput: (input) => {
      refuseUnsupported(input, { sound: false, aspectRatio: false });

      return {
        prompt: input.prompt,
        ...pictureOrRatio("start_image_url", input),
        duration: input.durationSeconds,
        resolution: input.resolution,
      };
    },
  },
  {
    prefix: "fal-ai/kling-video/v3/",
    // `elements`, read in the route's own schema on 15/12/2026: one frontal image
    // and 1 to 3 from other angles, named in the prompt as @Element1, beside the
    // starting image and not instead of it.
    secondViewMention: "@Element1",
    buildInput: (input) => {
      refuseUnsupported(input, { sound: true, aspectRatio: false });

      return {
        prompt: input.prompt,
        ...pictureOrRatio("start_image_url", input),
        duration: String(input.durationSeconds),
        generate_audio: input.withAudio,
        ...(input.secondView
          ? {
              elements: [
                {
                  frontal_image_url: input.secondView.frontDataUri,
                  reference_image_urls: [input.secondView.backDataUri],
                },
              ],
            }
          : {}),
      };
    },
  },
  {
    prefix: "bytedance/seedance-",
    buildInput: (input) => ({
      prompt: input.prompt,
      ...(input.imageDataUri !== null ? { image_url: input.imageDataUri } : {}),
      duration: String(input.durationSeconds),
      resolution: input.resolution,
      generate_audio: input.withAudio,
      ...(input.aspectRatio !== null ? { aspect_ratio: input.aspectRatio } : {}),
    }),
  },
  {
    prefix: "fal-ai/veo3",
    buildInput: (input) => ({
      prompt: input.prompt,
      // The text route rewrites a refused prompt by default — the person's own line included.
      ...(input.imageDataUri !== null ? { image_url: input.imageDataUri } : { auto_fix: false }),
      duration: `${input.durationSeconds}s`,
      resolution: input.resolution,
      generate_audio: input.withAudio,
      ...(input.aspectRatio !== null ? { aspect_ratio: input.aspectRatio } : {}),
    }),
  },
];

/** A choice the family cannot carry is refused before the request leaves — never dropped in silence. */
function refuseUnsupported(
  input: VideoRequestParts,
  supports: { sound: boolean; aspectRatio: boolean },
): void {
  if (input.withAudio && !supports.sound) {
    throw new ProviderError("provider", "this model has no native sound");
  }

  // Without a picture there is nothing to follow: the text route takes the proportion.
  if (input.aspectRatio !== null && input.imageDataUri !== null && !supports.aspectRatio) {
    throw new ProviderError("provider", "this model follows the image's aspect ratio");
  }
}

/** Kling: with a picture the clip follows it; without one, the proportion is what is sent. */
function pictureOrRatio(field: string, input: VideoRequestParts): Record<string, unknown> {
  return input.imageDataUri !== null ? { [field]: input.imageDataUri } : { aspect_ratio: input.aspectRatio };
}

/** The Kling 4 line and every Seedance. */
const SIX_RATIOS = ["9:16", "16:9", "1:1", "3:4", "4:3", "21:9"] as const;
const KLING_3_RATIOS = ["9:16", "16:9", "1:1"] as const;
const VEO_RATIOS = ["9:16", "16:9"] as const;

/**
 * The route that takes text alone, model by model — read in fal's own schemas on
 * 26/12/2026, with the price of each next to the price of its picture route:
 * the same per second in all eleven. Spelled out instead of derived from the
 * slug, because a route guessed wrong is a 404 in one model and a dearer one in
 * another. Kling 2.1 Standard has none, and stays out.
 */
const TEXT_ROUTES: Readonly<Record<string, TextRoute>> = {
  "fal-ai/veo3.1/image-to-video": { endpoint: "fal-ai/veo3.1", aspectRatios: VEO_RATIOS },
  "fal-ai/veo3.1/fast/image-to-video": { endpoint: "fal-ai/veo3.1/fast", aspectRatios: VEO_RATIOS },
  "fal-ai/veo3.1/lite/image-to-video": { endpoint: "fal-ai/veo3.1/lite", aspectRatios: VEO_RATIOS },
  "fal-ai/kling-video/v3/standard/image-to-video": {
    endpoint: "fal-ai/kling-video/v3/standard/text-to-video",
    aspectRatios: KLING_3_RATIOS,
  },
  "fal-ai/kling-video/v3/pro/image-to-video": {
    endpoint: "fal-ai/kling-video/v3/pro/text-to-video",
    aspectRatios: KLING_3_RATIOS,
  },
  "kling/v4/image-to-video": { endpoint: "kling/v4/text-to-video", aspectRatios: SIX_RATIOS },
  "kling/v4/flash/image-to-video": { endpoint: "kling/v4/flash/text-to-video", aspectRatios: SIX_RATIOS },
  "kling/v4.5-preview/image-to-video": {
    endpoint: "kling/v4.5-preview/text-to-video",
    aspectRatios: SIX_RATIOS,
  },
  "bytedance/seedance-2.0/image-to-video": {
    endpoint: "bytedance/seedance-2.0/text-to-video",
    aspectRatios: SIX_RATIOS,
  },
  "bytedance/seedance-2.5/image-to-video": {
    endpoint: "bytedance/seedance-2.5/text-to-video",
    aspectRatios: SIX_RATIOS,
  },
  "bytedance/seedance-2.5/flash/image-to-video": {
    endpoint: "bytedance/seedance-2.5/flash/text-to-video",
    aspectRatios: SIX_RATIOS,
  },
};

const textRoute = (slug: string): TextRoute | null =>
  Object.hasOwn(TEXT_ROUTES, slug) ? TEXT_ROUTES[slug] : null;

/**
 * The route that consults several pictures — read in fal's own schemas on 28/12/2026.
 * Without an input video, each costs per second what its picture route costs, in every
 * resolution. `fixed` is what the route would otherwise decide by itself.
 */
const REFERENCE_ROUTES: Readonly<Record<string, ReferenceRoute & { fixed?: Record<string, unknown> }>> = {
  "kling/v4/flash/image-to-video": {
    endpoint: "kling/v4/flash/reference-to-video",
    aspectRatios: SIX_RATIOS,
    maxImages: 10,
    firstFrame: true,
  },
  "kling/v4/image-to-video": {
    endpoint: "kling/v4/reference-to-video",
    aspectRatios: SIX_RATIOS,
    maxImages: 10,
    firstFrame: true,
  },
  "kling/v4.5-preview/image-to-video": {
    endpoint: "kling/v4.5-preview/reference-to-video",
    aspectRatios: SIX_RATIOS,
    maxImages: 9,
    firstFrame: false,
  },
  "bytedance/seedance-2.0/image-to-video": {
    endpoint: "bytedance/seedance-2.0/reference-to-video",
    aspectRatios: SIX_RATIOS,
    maxImages: 9,
    firstFrame: false,
  },
  "bytedance/seedance-2.5/flash/image-to-video": {
    endpoint: "bytedance/seedance-2.5/flash/reference-to-video",
    aspectRatios: SIX_RATIOS,
    maxImages: 10,
    firstFrame: false,
    fixed: { task: "reference" },
  },
  "bytedance/seedance-2.5/image-to-video": {
    endpoint: "bytedance/seedance-2.5/reference-to-video",
    aspectRatios: SIX_RATIOS,
    maxImages: 30,
    firstFrame: false,
    fixed: { task: "reference" },
  },
};

const referenceRoute = (slug: string) =>
  Object.hasOwn(REFERENCE_ROUTES, slug) ? REFERENCE_ROUTES[slug] : null;

/** The builder for a route: an exact override, then its family, then the standard contract. */
function requestBuilderFor(slug: string): (input: VideoRequestParts) => Record<string, unknown> {
  return (
    ENDPOINT_OVERRIDES[slug]?.buildInput ??
    REQUEST_SHAPES.find((shape) => slug.startsWith(shape.prefix))?.buildInput ??
    defaultImageToVideoInput
  );
}

/**
 * Onde um endpoint da fal diverge do contrato padrão.
 *
 * **Vazio de propósito.** O Kling 2.1 standard usa o contrato acima inteiro, e
 * uma entrada aqui só existe quando um modelo novo pedir outra coisa. Um mapa
 * vazio com um tipo declarado é a diferença entre "isto é extensível" e "isto
 * seria extensível se alguém refatorasse".
 */
const ENDPOINT_OVERRIDES: Record<
  string,
  {
    buildInput?: (input: VideoRequestParts) => Record<string, unknown>;
    readVideoUrl?: (payload: unknown) => string | null;
  }
> = {};

/** The provider's own type for an address it could not open: gone, or past its hour. */
const UNREADABLE_FILE = "file_download_error";
const FILES_UNREADABLE: VideoJobState = {
  state: "failed",
  detail: "O provedor não conseguiu abrir as imagens a tempo. O vídeo não saiu e nada foi cobrado. Tente de novo.",
  refused: false,
};

/** The mention of a route, read from the shape that will build its request. */
function secondViewMention(slug: string): string | null {
  // Kling 3 Motion Control shares the prefix of Kling 3, not its request.
  if (motionModel(slug)) return null;
  if (ENDPOINT_OVERRIDES[slug]?.buildInput) return null;

  return REQUEST_SHAPES.find((shape) => slug.startsWith(shape.prefix))?.secondViewMention ?? null;
}

const asDataUri = (image: { mimeType: string; base64: string }) =>
  `data:${image.mimeType};base64,${image.base64}`;

const asPicture = (picture: ImagePayload | PictureAddress) => ("url" in picture ? picture.url : asDataUri(picture));

/**
 * The request of each motion route, read on 2026-12-22 (docs/plano-modelos-movimento.md).
 * What changes the price or the result is always spelled out, never left to the
 * provider's default: Kling keeps the clip's sound unless told not to, and Wan
 * charges extra for `enhance_identity`.
 */
const MOTION_INPUTS: Record<
  MotionModel["shape"],
  (imageUrl: string, videoUrl: string, prompt: string) => Record<string, unknown>
> = {
  kling: (image_url, video_url, prompt) => ({
    image_url,
    video_url,
    character_orientation: "video",
    keep_original_sound: false,
    ...(prompt ? { prompt } : {}),
  }),
  // The first second is a transition from the photo to the movement; this cuts it.
  dreamactor: (image_url, video_url) => ({ image_url, video_url, trim_first_second: true }),
  wan: (image_url, video_url, prompt) => ({
    image_url,
    video_url,
    adapt_motion: true,
    enhance_identity: false,
    ...(prompt ? { prompt } : {}),
  }),
};

export const falVideoProvider: VideoGenerationProvider = {
  slug: PROVIDER_SLUG,

  secondViewMention,
  textRoute,
  referenceRoute,

  async submitVideo({ model, input, webhookUrl }): Promise<VideoSubmission> {
    const motion = motionModel(model.slug);

    if (motion) {
      if (!input.image || !input.motionVideo?.startsWith("https://") || input.withAudio || input.secondView || input.references || input.aspectRatio ||
          (input.prompt && !motion.readsText) ||
          !Number.isInteger(input.durationSeconds) || input.durationSeconds < 4 || input.durationSeconds > 30) {
        throw new ProviderError("provider", "invalid motion control input");
      }
      return submitToQueue({
        endpoint: model.slug,
        input: MOTION_INPUTS[motion.shape](asDataUri(input.image), input.motionVideo, input.prompt),
        webhookUrl,
      });
    }
    if (input.motionVideo) throw new ProviderError("provider","unsupported motion video");
    const build = requestBuilderFor(model.slug);

    // Never dropped in silence: a clip that ignored the second picture would be
    // another clip for the same price.
    if (input.secondView && secondViewMention(model.slug) === null) {
      throw new ProviderError("provider", "this model takes no second picture");
    }

    // Sem imagem de partida, a rota é a de texto ou a que consulta imagens — e só vai a quem
    // tem uma, com a proporção dita: sem ela o provedor escolheria 16:9 sozinho.
    const { references = null } = input;
    const consulted = references && referenceRoute(model.slug);
    if (references && (references.length === 0 || (input.image !== null && !consulted?.firstFrame))) {
      throw new ProviderError("provider", "this route does not take these pictures together");
    }
    const fromText = consulted ?? (input.image === null && !references ? textRoute(model.slug) : null);

    if (input.image === null || references) {
      if (!fromText || input.secondView || input.prompt.trim() === "") {
        throw new ProviderError("provider", "this request needs a starting picture");
      }
      if (input.aspectRatio === null || !fromText.aspectRatios.includes(input.aspectRatio)) {
        throw new ProviderError("provider", "this route does not take this aspect ratio");
      }
      // Left out, each route decides by itself: 1080p, or up to thirty seconds.
      if (!Number.isInteger(input.durationSeconds) || !/^(\d+p|4k)$/.test(input.resolution ?? "")) {
        throw new ProviderError("provider", "this request does not say its length and quality");
      }
    }

    // A imagem viaja **dentro do corpo**, como data URI: o bucket `assets` é privado, e um endereço
    // assinado abre, enquanto vale, o arquivo de um usuário. A exceção é a de várias imagens que
    // juntas não cabem no corpo: aí quem chama entrega o endereço, de uma hora, porque a alternativa
    // seria perder o rótulo e o rosto numa cópia pequena. O custo do padrão é o inchaço de ~33%.
    const imageDataUri = input.image === null ? null : asDataUri(input.image);

    return submitToQueue({
      endpoint: fromText?.endpoint ?? model.slug,
      input: {
        ...build({
          prompt: input.prompt,
          imageDataUri: references ? null : imageDataUri,
          durationSeconds: input.durationSeconds,
          resolution: input.resolution,
          withAudio: input.withAudio,
          aspectRatio: input.aspectRatio,
          secondView: input.secondView
            ? {
                frontDataUri: asDataUri(input.secondView.front),
                backDataUri: asDataUri(input.secondView.back),
              }
            : null,
        }),
        ...(references && imageDataUri ? { start_image_url: imageDataUri } : {}),
        ...(references ? { image_urls: references.map(asPicture) } : {}),
        ...consulted?.fixed,
      },
      webhookUrl,
    });
  },

  async checkVideo({ model, statusUrl, responseUrl }): Promise<VideoJobState> {
    const status = await readQueueStatus({ statusUrl, responseUrl });

    switch (status.kind) {
      case "pending":
        return { state: "pending" };
      case "unknown":
        return { state: "unknown" };
      case "failed":
        if (status.detail.includes(UNREADABLE_FILE)) return FILES_UNREADABLE;
        return { state: "failed", detail: status.detail, refused: looksRefused(status.detail) };
      case "completed": {
        const videoUrl = readVideoUrl(model.slug, status.payload);

        if (videoUrl) return { state: "succeeded", videoUrl };

        // Concluído e sem vídeo é o formato documentado de uma recusa, e o mesmo
        // raciocínio do adaptador do Google: tratar "terminou vazio" como recusa
        // é o que permite a mensagem certa na tela em vez de "erro inesperado".
        const detail = describe(status.payload);

        return { state: "failed", detail, refused: looksRefused(detail) };
      }
    }
  },

  /**
   * Lê o corpo de um webhook já **verificado**.
   *
   * O formato, verbatim da documentação:
   *
   *   sucesso  { request_id, gateway_request_id, status: "OK",    payload: {…} }
   *   erro     { request_id, gateway_request_id, status: "ERROR", error, payload }
   *
   * Note que `status: "OK"` fala do *transporte*, não do resultado: uma entrega
   * OK sem vídeo dentro continua sendo uma geração que não produziu nada — daí
   * a leitura do payload valer mais do que a palavra.
   */
  readWebhook(body: unknown): VideoJobState {
    if (typeof body !== "object" || body === null) {
      return { state: "failed", detail: "webhook body was not an object", refused: false };
    }

    const envelope = body as { status?: unknown; error?: unknown; payload?: unknown };

    if (envelope.status === "ERROR") {
      const errors = (envelope.payload as {detail?:unknown} | null)?.detail;
      if (Array.isArray(errors) && errors.some(item=>item?.msg==="Video URL is invalid")) {
        return {state:"failed",detail:"O provedor não conseguiu abrir o link do vídeo de movimento.",refused:false};
      }
      if (Array.isArray(errors) && errors.some((item) => item?.type === UNREADABLE_FILE)) return FILES_UNREADABLE;
      const detail =
        typeof envelope.error === "string" && envelope.error !== ""
          ? envelope.error
          : describe(envelope.payload);

      return { state: "failed", detail, refused: looksRefused(detail) };
    }

    // O slug não é conhecido aqui: o webhook não diz de qual endpoint veio. O
    // leitor padrão serve, e um endpoint com formato próprio se declara em
    // ENDPOINT_OVERRIDES e é resolvido na reconciliação, que sabe o modelo.
    const videoUrl = readVideoUrl(null, envelope.payload);

    if (videoUrl) return { state: "succeeded", videoUrl };

    const detail = describe(envelope.payload);

    return { state: "failed", detail, refused: looksRefused(detail) };
  },

  async downloadVideo(videoUrl: string): Promise<VideoPayload> {
    return downloadFile(videoUrl);
  },
};

/**
 * Onde mora a URL do vídeo num payload da fal: `payload.video.url`.
 *
 * É o formato de saída padrão dos endpoints de vídeo deles, e um modelo que
 * divergir declara o seu leitor em ENDPOINT_OVERRIDES. Um `slug` nulo — o caso
 * do webhook, que não diz de onde veio — usa o padrão.
 */
function readVideoUrl(slug: string | null, payload: unknown): string | null {
  const override = slug ? ENDPOINT_OVERRIDES[slug]?.readVideoUrl : undefined;

  if (override) return override(payload);

  if (typeof payload !== "object" || payload === null) return null;

  const video = (payload as { video?: unknown }).video;

  if (typeof video !== "object" || video === null) return null;

  const url = (video as { url?: unknown }).url;

  return typeof url === "string" && url.startsWith("https://") ? url : null;
}

/** O que o provedor escreveu, verbatim e curto. Nunca contém credencial. */
function describe(payload: unknown): string {
  if (payload === null || payload === undefined) return "the provider returned no payload";

  const text = typeof payload === "string" ? payload : JSON.stringify(payload);

  return text.length > 400 ? `${text.slice(0, 399)}…` : text;
}

/** Exposto só para o harness de sabotagem. */
export const FAL_ADAPTER_INTERNALS = {
  readVideoUrl,
  looksRefused,
  defaultImageToVideoInput,
  requestBuilderFor,
};

export { ProviderError };
