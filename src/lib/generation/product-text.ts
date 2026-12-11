import { findAudienceTerms } from "@/lib/product-reading/audience-terms";
import type { ProductTextOrigin } from "@/lib/prompt/canvas";

/**
 * Frente 1 · F2 — what a product card says, and in which English.
 *
 * Kept apart from the route, and pure, so every case of the decision can be
 * proved without a network, a wallet or a database (docs/plano-produto-diz.md,
 * F2). The route loads the readings, asks this module what to translate, and
 * hands the answer to the compiler — which only ever receives text.
 *
 * **The owner's condition, 02/10/2026:** *the text that reaches the prompt is
 * exactly what the card shows and the audience warning scans.* So the English a
 * reading wrote enters only when it is the faithful translation of a Portuguese
 * that is still, character for character, the one in the field — **and** the
 * warning's own function finds nothing in that English. Anything else, and the
 * route translates what is in the field. Nothing enters the prompt that did not
 * pass under the person's eye and under the warning.
 */

/** One reference as the route heard it — the fields this decision reads. */
export type HeardReferenceText = {
  instrucao: string;
  groupId: string | null;
  /** The card's Nome. Enters the prompt only when the Descrição is empty. */
  groupLabel: string;
  /** Which card handed it over. Only "input-product" has a Descrição. */
  inputType: string | null;
  /** The reading that wrote the Descrição, when one did — `extractions.id`. */
  readingId: string | null;
};

/** A reading's two texts, as `extractions.reading` holds them. */
export type ProductReadingText = { pt: string; en: string };

/** The product block's words, once the route has the English. */
export type ProductDescription = { pt: string; en: string; origem: ProductTextOrigin };

export type ReferenceTextPlan = {
  /** Which positions speak for their group — the first photo of each. */
  leaders: ReadonlySet<number>;
  /** What the translator receives, besides the scene. Ids: `ref.N` and `desc.N`. */
  items: { id: string; text: string }[];
  /** Per position of a product card's first photo: what its words are and where the English comes from. */
  products: ReadonlyMap<number, { pt: string; origem: ProductTextOrigin; en: string | null }>;
};

/** A product card's photos carry its Descrição in `instrucao`. Nothing else does. */
export function isProductCard(reference: Pick<HeardReferenceText, "inputType">): boolean {
  return reference.inputType === "input-product";
}

/**
 * Which photo speaks for each group, what has to be translated, and — for each
 * product card — which words enter and whose English they use.
 *
 * The three outcomes of a product card (resposta 9.2 and the 02/10 condition):
 *
 *   Descrição filled, identical to its reading, and the warning finds nothing in
 *   the reading's English               → the reading's English · `leitura`
 *   Descrição filled, any other case    → translate the field     · `traducao`
 *   Descrição empty, Nome filled        → translate the Nome      · `nome`
 *   both empty                          → nothing: the directive of today
 */
export function planReferenceTexts(
  heard: readonly HeardReferenceText[],
  readings: ReadonlyMap<string, ProductReadingText>,
): ReferenceTextPlan {
  const leaders = new Set<number>();
  const seenGroups = new Set<string>();

  heard.forEach((reference, index) => {
    if (!reference.groupId) {
      leaders.add(index);
      return;
    }

    if (seenGroups.has(reference.groupId)) return;

    seenGroups.add(reference.groupId);
    leaders.add(index);
  });

  const items: { id: string; text: string }[] = [];
  const products = new Map<number, { pt: string; origem: ProductTextOrigin; en: string | null }>();

  heard.forEach((reference, index) => {
    if (!leaders.has(index)) return;

    if (!isProductCard(reference)) {
      const text = reference.instrucao.trim();

      if (text !== "") items.push({ id: `ref.${index}`, text });
      return;
    }

    const descricao = reference.instrucao.trim();

    if (descricao !== "") {
      const reading = reference.readingId ? readings.get(reference.readingId) : undefined;
      const readingEn = reading?.en.trim() ?? "";

      if (
        reading &&
        reading.pt.trim() === descricao &&
        readingEn !== "" &&
        findAudienceTerms(readingEn).length === 0
      ) {
        products.set(index, { pt: descricao, origem: "leitura", en: readingEn });
        return;
      }

      products.set(index, { pt: descricao, origem: "traducao", en: null });
      items.push({ id: `desc.${index}`, text: descricao });
      return;
    }

    const nome = reference.groupLabel.trim();

    if (nome !== "") {
      products.set(index, { pt: nome, origem: "nome", en: null });
      items.push({ id: `desc.${index}`, text: nome });
    }
  });

  return { leaders, items, products };
}

/** The product block's words for one position, once the translations are back. */
export function productDescriptionAt(
  plan: ReferenceTextPlan,
  index: number,
  translations: Readonly<Record<string, string>>,
): ProductDescription | null {
  const product = plan.products.get(index);

  if (!product) return null;

  const en = (product.en ?? translations[`desc.${index}`] ?? "").trim();

  return en === "" ? null : { pt: product.pt, en, origem: product.origem };
}
