import type { ProductSide } from "@/lib/canvas/product-sides";
import type { VideoStyleChoice } from "@/lib/styles/menu";

/**
 * O que um bloco Gerar Vídeo pede, e o que ele recebe de volta.
 *
 * ---------------------------------------------------------------------------
 * A diferença que muda tudo em relação ao contrato de imagem
 * ---------------------------------------------------------------------------
 *
 * `requestGeneration` de imagem devolve **a imagem**. Esta devolve **um número
 * de protocolo**, e é aí que a invariante 1 deixa de ser texto: uma imagem cabe
 * no `maxDuration` de 60, um vídeo não cabe em tempo nenhum de função.
 *
 * O sucesso aqui significa apenas *"o trabalho foi aceito e está na fila do
 * provedor"*. Quem diz que ficou pronto é o webhook, e quem conta para a tela é
 * o Realtime — a mesma peça que a fila de imagens já pôs no ar em 13/08/2026.
 *
 * Consequência que vale dizer em voz alta: **`ok: true` não quer dizer que
 * alguém foi cobrado.** Nada é cobrado na submissão. O `sparksToCharge` abaixo é
 * o preço que *será* cobrado se o vídeo existir, e ele viaja para a tela poder
 * repetir depois do clique o mesmo número que disse antes dele.
 */

/** Um vídeo pedido. Sem quantidade: um clique, um vídeo, neste ciclo. */
export type VideoGenerationRequest = {
  projectId: string;
  /** Em qual fluxo do cliente (C2). Nulo só no código de antes — cai no primeiro. */
  workflowId: string | null;
  nodeId: string;
  /** Opcional com imagem — o modelo a anima mesmo sem direção. Obrigatório sem ela. */
  prompt: string;
  modelId: string;
  /** A imagem de partida, que chega **por fio**, de um Input ou de um Resultado. */
  sourceAssetId: string;
  motionClip?: {id:string; expectedSparks:number; phoneGaze?:boolean};
  /**
   * The same person from behind (E5c). Only for a model whose catalogue entry says
   * `secondView`; sent to another, the server refuses before the balance.
   */
  backAssetId?: string | null;
  /** Travado em 5 pelo catálogo, não por esta linha. */
  durationSeconds: number;
  /**
   * A resolução escolhida (`720p`, `1080p`…). Ausente = a padrão do modelo
   * — a menor a partir de 720p —, que é o que a Máquina pede.
   */
  resolution?: string;
  /** O som nativo do modelo. Ausente = desligado. Com som pode custar mais: o catálogo diz. */
  withAudio?: boolean;
  /** A proporção escolhida (`9:16`). Ausente ou nula = a da imagem de partida; sem imagem, obrigatória. */
  aspectRatio?: string | null;
  /**
   * De qual ficha de cena este clipe é — Ciclo 3 · Fase 3.
   *
   * Só o **id** viaja, e é de propósito: é a divisão de 10/08 no seu caso mais
   * estrito — quem chama aponta uma linha, nunca escreve um nome. A descrição do
   * extrato ("Vídeo · cena 3 de «Luna testa o gloss»") é composta no banco, por
   * `complete_video_generation`, a partir desta seta.
   *
   * Ausente num vídeo comum do bloco Gerar Vídeo, que não sabe de cena nenhuma.
   */
  scene?: { id: string } | null;
  /**
   * O estilo e os ajustes marcados no bloco — **chaves, nunca frases**. Quem
   * monta o texto é o servidor, da receita da casa. Ausente ou nulo = o vídeo
   * sem estilo, com o pedido de sempre.
   */
  style?: VideoStyleChoice | null;
  fittingAction?: import("@/lib/styles/fitting-motion").FittingAction;
};

/**
 * O pedido de «Criar um clipe». A imagem vai dentro de `clip`, e só ali; nula, o vídeo nasce do
 * texto, que passa a ser obrigatório, como a proporção.
 *
 * `clickId` é novo a cada clique, e a tela nunca reenvia sozinha. **`error` e `maybe_sent` deixam o
 * número incerto** — `error` é também o que `requestVideoGeneration` devolve quando a resposta se
 * perde. O toque seguinte repete o MESMO número, e nenhuma outra recusa o encerra: ele acaba com
 * `ok`, ou com um segundo `maybe_sent` dois minutos ou mais depois do primeiro. Na primeira
 * tentativa, qualquer outra resposta o encerra.
 */
export type ClipGenerationRequest = Pick<
  VideoGenerationRequest,
  "projectId" | "nodeId" | "prompt" | "modelId" | "durationSeconds" | "resolution" | "withAudio" | "aspectRatio"
> & {
  workflowId: string;
  clip: {
    clickId: string;
    expectedSparks: number;
    sourceAssetId: string | null;
    directions?: ClipDirections;
    speech?: ClipSpeech;
    /**
     * O trecho do Input de Movimento. Pede imagem de partida, um modelo que copia movimento e o
     * som desligado; `directions` e `speech` ficam de fora. O preço é o de `expectedSparks`.
     */
    motionClip?: { id: string };
    /**
     * As imagens que o vídeo consulta. Com elas a proporção é obrigatória, e `sourceAssetId` só vai
     * junto na rota que aceita a primeira cena (`referenceFirstScene`); senão, é nula. A mesma foto
     * em dois cards vai duas vezes, e o servidor a envia uma.
     */
    references?: ClipReference[];
    /** O número do card da primeira cena, quando ela vai junto com `references` ou com `sourceNotes`. */
    sourceNumber?: number;
    /** As instruções dos cards da primeira cena, sozinha ou com outras. Pedem `sourceNumber`, para «imagem 2» ser conferida. */
    sourceNotes?: string[];
    /** A trilha, em português. Vai traduzida, e só em vídeo com som. */
    music?: string;
  };
};

/** Os «Ajustes» de «Criar um clipe»: só chaves. A frase de cada uma é do servidor (src/config/clip-phrases.json). */
export const CLIP_CAMERAS = ["still", "handheld", "push_in", "pull_back", "orbit", "follow"] as const;
export const CLIP_PACES = ["calm", "natural", "lively"] as const;
export const CLIP_LOOKS = ["realistic", "animation_3d", "drawing"] as const;
export const CLIP_REFERENCE_ROLES = ["storyboard", "character", "product", "setting"] as const;
export const CLIP_SPEAKERS = ["on_camera", "narrator"] as const;

/** Ausente = «Automático», que não acrescenta nada. `look` só sem imagem: com ela, o visual é o dela. */
export type ClipDirections = {
  camera?: (typeof CLIP_CAMERAS)[number];
  pace?: (typeof CLIP_PACES)[number];
  look?: (typeof CLIP_LOOKS)[number];
};

/**
 * A fala do campo próprio, na voz do modelo. Vai como a pessoa escreveu, sem aspas em volta e sem
 * tradução; soma-se às aspas do texto, não as troca. Pede som: `withAudio`, ou um modelo que já o
 * traz (`ownsItsSound`). Não vale como cena: sem texto e sem imagem, é `no_prompt`.
 */
export type ClipSpeech = { text: string; speaker: (typeof CLIP_SPEAKERS)[number] };

/** Teto do campo de fala. O pedido inteiro, com a fala e os ajustes, cabe em 2.500. */
export const CLIP_SPEECH_LIMIT = 1000;
export const CLIP_MUSIC_LIMIT = 300;
/** Teto de cards num pedido, repetidos incluídos. Quantas fotos cabem é de cada modelo: `referenceImages`. */
export const CLIP_CARDS_LIMIT = 38;
export const CLIP_NOTE_LIMIT = 400;
/** Quantas fotos um Input de Produto leva: o teto do próprio card. */
export const CLIP_PRODUCT_PHOTOS = 5;
/**
 * The shortest text ceiling among the video models of the catalogue.
 *
 * Read from fal's own schemas on 15/12/2026: Kling 2.1 and the two Kling 3.0 stop
 * at 2500 characters; the others take from 20 000 up. One ceiling for every model
 * rather than one per model: the same choice must not say less on a cheaper one.
 */
export const VIDEO_PROMPT_LIMIT = 2500;

/**
 * Teto do pedido nas rotas que juntam imagens. Regra da CASA, abaixo do que a fal declara (Kling 4.0 e
 * Flash, 26.000; Kling 4.5 Preview, 52.000); os três Seedance não declaram teto.
 */
export const CLIP_REFERENCES_PROMPT_LIMIT = 20_000;

/**
 * Um card de imagem ligado. `number` é o do card, fixo, e é por ele que o texto a cita («imagem 2»).
 * Sem `role`, é uma referência comum. `note` é a instrução do card, em português. Uma folha
 * (`storyboard`) por pedido.
 */
export type ClipReference = {
  assetId: string;
  number?: number;
  role?: (typeof CLIP_REFERENCE_ROLES)[number];
  note?: string;
  /**
   * Presente num Input de Produto, que fala por si: sem `role` nem `note`. `assetId` é a primeira foto
   * dele, a Frente quando marcada, e é ela que «imagem 2» cita; as outras vão em `photos`. A foto que
   * está em dois Produtos é do de menor número.
   */
  product?: {
    side?: ProductSide;
    photos?: { assetId: string; side?: ProductSide }[];
    name?: string;
    description?: string;
    /** A leitura que escreveu a descrição: o inglês dela só vale com o texto idêntico. */
    readingId?: string;
  };
};

export type VideoGenerationFailure =
  | "invalid"
  | "motion_image_size"
  /** Recortada para a proporção do vídeo, a primeira cena ficou menor do que o modelo aceita. */
  | "crop_too_small"
  /** Há mais fotos diferentes do que o modelo aceita. */
  | "too_many_images"
  /** O texto ou uma nota cita um número que não tem imagem ligada. */
  | "image_not_found"
  /** As que precisaram mudar não couberam juntas no pedido, nem menores. */
  | "images_too_heavy"
  | "unauthenticated"
  | "not_configured"
  /**
   * A `FAL_WEBHOOK_URL` não está no ambiente.
   *
   * Recusa **antes** de enfileirar, e é o cinto de segurança do ciclo: sem
   * endereço de retorno, o trabalho seria aceito pela fal, geraria, cobraria
   * **nós** — e ninguém aqui jamais saberia. Um erro visível vale mais que um
   * vídeo pago que não chega.
   */
  | "webhook_not_configured"
  /**
   * A `FAL_WEBHOOK_URL` existe, mas **não aponta para o endpoint de retorno**.
   *
   * Nasceu de um estrago medido em 28/08/2026: quatro vídeos pagos foram
   * submetidos com uma URL de retorno que não era a nossa, e **nenhum voltou** —
   * os quatro tiveram de ser fechados à mão, quinze minutos depois. A trava de
   * presença não bastava: uma variável **presente e errada** custa exatamente o
   * mesmo que uma ausente, com a diferença de que ela não avisa.
   *
   * Recusar é melhor do que consertar em silêncio: uma URL que a casa completa
   * sozinha seria dois formatos válidos, e a documentação teria de descrever os
   * dois para sempre.
   */
  | "webhook_url_invalid"
  | "insufficient_balance"
  /** O pedido só faz sentido com uma imagem de partida, e ela não veio. */
  | "no_source_image"
  /** Sem imagem e sem texto: não há de onde o vídeo nascer. */
  | "no_prompt"
  /** O modelo só parte de uma imagem, e o pedido veio só com texto. */
  | "needs_image"
  /** Aspas aninhadas ou sem fechar: não dá para saber o que é fala. Nada foi traduzido. */
  | "quotes_unclear"
  /** Há fala, e este pedido sai sem som: chave desligada, ou modelo que não tem. */
  | "speech_needs_sound"
  /** O Visual foi marcado com uma imagem ligada, e o visual é o dela. */
  | "look_with_image"
  /** A preparação passou do prazo do clique. Recusa certa: nada foi enviado, e o toque seguinte é um pedido novo. */
  | "too_slow"
  /** O preço do catálogo não é mais o do botão. Nada foi enviado. */
  | "price_changed"
  /** Outro pedido já gastou este clique, e a geração dele ainda não apareceu. */
  | "maybe_sent"
  | "missing_reference"
  /**
   * Há um `@` no prompt. O Kling recebe **uma** imagem, e ela já é a personagem
   * — uma menção anexaria uma segunda folha que não tem para onde ir. Recusar
   * com a frase certa é melhor do que aceitar e ignorar em silêncio, que seria
   * cobrar por uma geração que não fez o que a frase pedia.
   */
  | "mention_not_supported"
  | "unsupported_duration"
  /**
   * A ficha apontada não existe, não é de quem pediu, ou não é deste projeto.
   *
   * Irmão do `unknown_scene` da imagem, e o banco recusa de qualquer jeito
   * (VD008): a diferença é que aqui a recusa vira uma frase que a tela mostra,
   * em vez de uma mensagem de constraint que ninguém consegue ler.
   */
  | "unknown_scene"
  /** A cena já tem um vídeo na fila ou em andamento. Nada foi enviado. */
  | "scene_busy"
  | "translation_failed"
  /** O texto a mais não coube no teto do provedor junto com o estilo. */
  | "prompt_too_long"
  | "refused"
  /** A conta do fornecedor está travada — o erro nomeado do item 7 do briefing. */
  | "provider_account"
  | "error";

export type VideoGenerationResult =
  | {
      ok: true;
      generationId: string;
      /** O protocolo da fal, para a tela poder pedir reconciliação depois. */
      providerJobId: string;
      /** O que **será** cobrado quando o vídeo existir. Nada foi cobrado ainda. */
      sparksToCharge: number;
      balanceSparks: number;
    }
  /** Só de «Criar um clipe»: este clique já tinha virado esta geração, em qualquer estado. */
  | { ok: true; generationId: string; alreadySent: true }
  | {
      ok: false;
      reason: VideoGenerationFailure;
      neededSparks?: number;
      balanceSparks?: number;
      /** A frase do provedor, quando houver — a tela é o manual. */
      detail?: string;
    };

/** O que a reconciliação responde quando alguém pergunta "e aí?". */
export type VideoReconcileResult =
  | { ok: true; status: "pending" }
  | { ok: true; status: "succeeded"; assetId: string; sparksCharged: number }
  | { ok: true; status: "failed"; detail: string }
  | { ok: false; reason: "invalid" | "unauthenticated" | "not_found" | "error" };

/**
 * O caminho do nosso endpoint de retorno.
 *
 * Constante porque duas peças precisam concordar sobre ele: a rota que atende
 * (`app/api/webhooks/fal/route.ts`) e a **trava de forma** que confere se a
 * `FAL_WEBHOOK_URL` aponta mesmo para cá. Escrito duas vezes, seria escrito
 * diferente uma vez.
 */
export const FAL_WEBHOOK_PATH = "/api/webhooks/fal";

export const VIDEO_GENERATE_ENDPOINT = "/api/generations/video";
export const VIDEO_RECONCILE_ENDPOINT = "/api/generations/video/reconcile";

/**
 * Um vídeo, pedido por HTTP. Nunca lança — mesma razão do contrato de imagem:
 * rede que caiu e provedor que recusou são o mesmo tipo de evento para a
 * caixinha que chamou, e não uma exceção para desenrolar.
 */
export async function requestVideoGeneration(
  request: VideoGenerationRequest | ClipGenerationRequest,
): Promise<VideoGenerationResult> {
  try {
    const response = await fetch(VIDEO_GENERATE_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      return { ok: false, reason: response.status === 401 ? "unauthenticated" : "error" };
    }

    return (await response.json()) as VideoGenerationResult;
  } catch {
    return { ok: false, reason: "error" };
  }
}

/** "Verificar agora" — o botão que impede um node de ficar Gerando para sempre. */
export async function reconcileVideo(generationId: string): Promise<VideoReconcileResult> {
  try {
    const response = await fetch(VIDEO_RECONCILE_ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ generationId }),
    });

    if (!response.ok) {
      return { ok: false, reason: response.status === 401 ? "unauthenticated" : "error" };
    }

    return (await response.json()) as VideoReconcileResult;
  } catch {
    return { ok: false, reason: "error" };
  }
}

export const VIDEO_WEBHOOK_ALIVE_ENDPOINT = "/api/generations/video/webhook-alive";

/**
 * O que o portão pergunta antes de autorizar o primeiro Spark.
 *
 * Nunca lança, como as duas acima. E o **fracasso conta como morto**: se nem
 * chegamos a perguntar, não há motivo para apostar que o retorno funcionaria —
 * a trava existe justamente para o caso em que ninguém vai descobrir o contrário
 * até a fatura chegar.
 */
export async function checkWebhookAlive(): Promise<WebhookAliveCheck> {
  try {
    const response = await fetch(VIDEO_WEBHOOK_ALIVE_ENDPOINT, { method: "POST" });

    if (!response.ok) return { vivo: false, motivo: "sem_resposta" };

    return (await response.json()) as WebhookAliveCheck;
  } catch {
    return { vivo: false, motivo: "sem_resposta" };
  }
}

export type WebhookAliveCheck =
  | { vivo: true }
  | {
      vivo: false;
      motivo: "nao_configurado" | "forma_invalida" | "sem_resposta" | "unauthenticated";
      status?: number;
    };
