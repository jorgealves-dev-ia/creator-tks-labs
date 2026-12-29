/**
 * A proporção do vídeo é escolha de quem gera, em todo modelo (T1g, 17/12/2026).
 *
 * Decisão do dono: «não faz sentido eu ser obrigado a utilizar o da imagem». Só
 * que metade dos modelos não tem campo de proporção — o Kling e o Seedance 2.5
 * seguem a imagem de partida, e ponto. Então a casa se adapta ao modelo, em vez
 * de recusar a escolha:
 *
 *   nativa     o modelo tem o campo e aceita esta proporção: ela viaja no pedido
 *   recorte    o modelo segue a imagem: a IMAGEM DE PARTIDA é recortada para a
 *              proporção pedida antes de sair, e o modelo a segue
 *
 * Função pura, lida pela tela (para montar o menu e avisar do recorte) e pelo
 * servidor (para decidir o que fazer) — uma segunda maneira de decidir seria uma
 * segunda chance de as duas discordarem.
 */

/** What each route asks of a starting picture, read in fal's pages on 28/12/2026. Veo says 8 MB: ours stops a little before. */
const PICTURE_LIMITS: readonly { route: RegExp; minImageSide: number; maxImageBytes?: number }[] = [
  { route: /^kling\/v4/, minImageSide: 300, maxImageBytes: 30_000_000 },
  { route: /^fal-ai\/kling-video\/v3\//, minImageSide: 300 },
  { route: /^bytedance\/seedance-/, minImageSide: 0, maxImageBytes: 30_000_000 },
  { route: /^fal-ai\/veo3\.1/, minImageSide: 0, maxImageBytes: 7_500_000 },
];

/** O que o modelo aceita de uma foto: a tela avisa antes do botão, e o servidor confere de novo. */
export const pictureLimits = (slug: string) => PICTURE_LIMITS.find(({ route }) => route.test(slug)) ?? null;

/** As proporções que a casa sabe recortar, em qualquer modelo. */
export const REFRAME_RATIOS = ["9:16", "16:9", "1:1", "3:4", "4:3"] as const;

export type Framing =
  | { kind: "image" }
  | { kind: "native"; ratio: string }
  | { kind: "crop"; ratio: string };

/** Tudo o que o menu oferece para um modelo: as dele primeiro, depois as da casa. */
export function aspectChoices(native: readonly string[]): string[] {
  return [...native, ...REFRAME_RATIOS.filter((ratio) => !native.includes(ratio))];
}

/** O que fazer com a proporção escolhida. `null` = não é uma escolha que existe. */
export function resolveFraming(native: readonly string[], chosen: string | null): Framing | null {
  if (chosen === null) return { kind: "image" };
  if (native.includes(chosen)) return { kind: "native", ratio: chosen };
  if ((REFRAME_RATIOS as readonly string[]).includes(chosen)) return { kind: "crop", ratio: chosen };

  return null;
}

/** A proporção em que nasce um vídeo só de texto: não há imagem para seguir, e o feed é vertical. */
export const TEXT_DEFAULT_RATIO = "9:16";

/** Só com texto: vale a escolhida, se a rota a aceita; nunca recorte, porque não há o que recortar. */
export function textFraming(ratios: readonly string[], chosen: string | null): Framing | null {
  return chosen !== null && ratios.includes(chosen) ? { kind: "native", ratio: chosen } : null;
}

/** O que a tela mostra e manda: a escolha da pessoa quando a rota a aceita, senão a vertical. */
export function textRatio(ratios: readonly string[], chosen: string | null): string {
  if (chosen !== null && ratios.includes(chosen)) return chosen;

  return ratios.includes(TEXT_DEFAULT_RATIO) ? TEXT_DEFAULT_RATIO : ratios[0];
}

/** «9:16» → 0,5625. `null` para o que não é uma proporção. */
export function ratioValue(ratio: string): number | null {
  const match = /^(\d{1,2}):(\d{1,2})$/.exec(ratio);

  if (!match) return null;

  const width = Number(match[1]);
  const height = Number(match[2]);

  return width > 0 && height > 0 ? width / height : null;
}

/** A imagem já está nesta proporção? Dois por cento de folga: 1080×1920 e 1088×1920 são a mesma coisa. */
export function sameRatio(width: number, height: number, ratio: string): boolean {
  const wanted = ratioValue(ratio);

  if (wanted === null || width <= 0 || height <= 0) return false;

  return Math.abs(width / height - wanted) / wanted <= 0.02;
}

/**
 * O retângulo do recorte: o maior que cabe na imagem com a proporção pedida,
 * em pixels inteiros.
 */
export function cropSize(width: number, height: number, ratio: string): { width: number; height: number } | null {
  const wanted = ratioValue(ratio);

  if (wanted === null || width <= 0 || height <= 0) return null;

  return width / height > wanted
    ? { width: Math.max(1, Math.round(height * wanted)), height }
    : { width, height: Math.max(1, Math.round(width / wanted)) };
}
