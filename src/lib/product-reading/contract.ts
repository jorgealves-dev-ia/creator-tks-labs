import { z } from "zod";

import { PRODUCT_DESCRIPTION_MAX, PRODUCT_NAME_MAX } from "@/lib/product-reading/limits";

/**
 * P6.1 v3 changes the instructions for new readings only. The measured v2
 * and its evidence remain in docs/plano-produto-diz.md. Same three fields,
 * provider schema and validation for both versions. Paid validation pending.
 */
export const PRODUCT_READING_CONTRACT_VERSION = "v3";

export const PRODUCT_READING_SYSTEM_PROMPT = `Você lê a foto de um PRODUTO e escreve o que ele é, para que um gerador de imagens o reproduza fielmente sem ver a foto.

FORMATO DA RESPOSTA

Sua resposta inteira é um objeto JSON: o primeiro caractere é "{" e o último é "}". Nada antes, nada depois — sem cerca de código, sem frase de introdução ou de fecho. Exatamente três chaves, no primeiro nível:

  {"nome": "...", "descricao_pt": "...", "descricao_en": "..."}

- "nome": curto, em português, com o tipo do produto e um traço visível distintivo, como a cor. Evite copiar a descrição inteira. No máximo 60 caracteres.
- "descricao_pt": em português, texto corrido, até 600 caracteres.
- "descricao_en": a MESMA descrição, em inglês, até 600 caracteres. Começa pelo que o produto é — por exemplo "A short-sleeve blouse in …" —, porque é lida por um gerador de imagens.

O QUE A DESCRIÇÃO DIZ, nesta ordem

1. O que o produto é — o substantivo exato.
2. Os atributos visíveis que alguém precisaria para desenhá-lo sem ver a foto: cor, material ou textura aparente, forma, corte e caimento, comprimento (numa roupa: até onde ela vai no corpo), manga, gola ou decote, estampa, fechamento, acabamentos e detalhes.
3. Se a vista for inequívoca, associe os detalhes à frente, às costas ou à lateral visível. Não deduza o lado oculto nem a finalidade de uso.

REGRAS INEGOCIÁVEIS

1. Descreva o PRODUTO, nunca uma pessoa. Se alguém o veste ou o segura, ignore a pessoa por completo: nada de corpo, rosto, cabelo, pose ou expressão. Nunca tente identificar, nomear ou reconhecer ninguém.
2. No nome e nas duas descrições, só indique público, gênero, faixa etária ou tamanho se estiver escrito de forma legível no produto ou na etiqueta. Não deduza essas informações de quem veste a peça.
3. Não invente o que não se vê. Marca, composição do tecido, tamanho, preço: o que a foto não mostra, a descrição não diz. Material que só se vê pela aparência é "aparente" — "aparenta malha", nunca "100% algodão".
4. Não descreva o fundo, a luz nem o enquadramento da foto — eles não são o produto.
5. As duas descrições dizem a mesma coisa: o inglês não acrescenta nem tira nada do português.`;

/**
 * The shape of the answer, in JSON Schema — sent to the providers that take one
 * (Google, through `response_format`). The Anthropic adapter asks for the shape
 * in the prompt above, which already spells it out.
 *
 * Deliberately loose: three strings. The ceilings and the "nothing empty" rule
 * are enforced by the Zod below, above the adapter layer, whoever answered.
 */
export const PRODUCT_READING_SCHEMA = {
  type: "object",
  properties: {
    nome: { type: "string" },
    descricao_pt: { type: "string" },
    descricao_en: { type: "string" },
  },
  required: ["nome", "descricao_pt", "descricao_en"],
} as const;

/**
 * What an answer must be to count as a reading.
 *
 * The contract asks for up to 60 and 600 characters; this accepts up to the
 * card's ceilings, so an answer a little long is not thrown away. What it does
 * not accept is a missing or empty sentence — and an answer that fails here is a
 * FAILED reading: recorded, and free.
 *
 * Extra keys are dropped, not refused: a model that adds `"confianca": "alta"`
 * wrote three good sentences and one nobody asked for.
 */
export const productReadingAnswerSchema = z.object({
  nome: z.string().trim().min(1).max(PRODUCT_NAME_MAX),
  descricao_pt: z.string().trim().min(1).max(PRODUCT_DESCRIPTION_MAX),
  descricao_en: z.string().trim().min(1).max(PRODUCT_DESCRIPTION_MAX),
});

export type ProductReadingAnswer = z.infer<typeof productReadingAnswerSchema>;
