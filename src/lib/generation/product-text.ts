import { findAudienceTerms, removeAudienceTerm } from "@/lib/product-reading/audience-terms";
import { productContext } from "@/lib/product-reading/product-context";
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
 * route translates what is in the field.
 *
 * **Adjusted on 15/12/2026 (E5b), by the owner:** a reading's English is no longer
 * thrown away whole for one word of audience. «A beige women's short romper» was
 * refused for «women's», and the translation that took its place called the piece
 * a sweatshirt. The word goes, the sentence stays — and it still only enters when
 * the warning finds nothing left in it, and when the Portuguese has none either:
 * a word the person kept in the field is theirs, and is translated. Nothing enters the prompt that did not
 * pass under the person's eye and under the warning.
 */

/** One reference as the route heard it — the fields this decision reads. */
export type HeardReferenceText = {
  instrucao: string;
  groupId: string | null;
  /** Nome complements the description only in the fitting room. */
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
  /** Complementary titles keyed by group leader. */
  titles: ReadonlyMap<number, string>;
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
 *   Descrição filled, identical to its reading, and the reading's English is
 *   clean, or is once the audience words leave it
 *                                       → the reading's English · `leitura`
 *   Descrição filled, any other case    → translate the field     · `traducao`
 *   Descrição empty, Nome filled        → translate the Nome      · `nome`
 *   both empty                          → nothing: the directive of today
 */
export function planReferenceTexts(
  heard: readonly HeardReferenceText[],
  readings: ReadonlyMap<string, ProductReadingText>,
  fittingRoom = false,
): ReferenceTextPlan {
  const titles = new Map<number, string>();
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

    const { title: nome, details: descricao, repeated } = productContext(reference.groupLabel, reference.instrucao);
    if (fittingRoom && descricao && nome && !repeated) {
      titles.set(index, nome);
      items.push({ id: `name.${index}`, text: nome });
    }

    if (descricao !== "") {
      const reading = reference.readingId ? readings.get(reference.readingId) : undefined;
      const readingEn =
        reading && findAudienceTerms(descricao).length === 0 ? withoutAudience(reading.en) : "";

      if (
        reading &&
        reading.pt.trim() === descricao &&
        readingEn !== ""
      ) {
        products.set(index, { pt: descricao, origem: "leitura", en: readingEn });
        return;
      }

      products.set(index, { pt: descricao, origem: "traducao", en: null });
      items.push({ id: `desc.${index}`, text: descricao });
      return;
    }

    if (nome !== "") {
      products.set(index, { pt: nome, origem: "nome", en: null });
      items.push({ id: `desc.${index}`, text: nome });
    }
  });

  return { leaders, items, products, titles };
}

export function productTitleAt(plan: ReferenceTextPlan, index: number, translations: Record<string, string>) {
  const pt = plan.titles.get(index);
  if (!pt) return null;
  const en = translations[`name.${index}`]?.trim();
  if (!en) throw new Error("Missing product name translation");
  return { pt, en };
}

/** Enough for any description; a text that needs more is not a description. */
const MAX_AUDIENCE_REMOVALS = 40;

/** What only exists to introduce the audience: "made for a", "designed for", "and". */
const AUDIENCE_LEAD =
  /(?:\b(?:(?:made|designed|cut|intended|suitable|perfect|ideal|worn)\s+)?(?:for|by)\s+(?:(?:a|an|the|young)\s+)?|\b(?:and|or)\s+|&\s*)$/i;

/**
 * The text with every audience word taken out, by the same function the card's
 * one-click removal uses — plus the words that led to it, which would otherwise
 * stay hanging ("a dress for, with ruffles"). Nothing, when something is still
 * left to find or no word is left to send.
 */
function withoutAudience(english: string): string {
  let text = english.trim();

  for (let round = 0; round < MAX_AUDIENCE_REMOVALS; round += 1) {
    const [term] = findAudienceTerms(text);

    if (!term) return /\p{L}/u.test(text) ? text : "";

    const lead = AUDIENCE_LEAD.exec(text.slice(0, term.start));
    const shorter = removeAudienceTerm(text, {
      start: lead ? lead.index : term.start,
      end: term.end,
    }).trim();

    if (shorter === text) return "";

    text = shorter;
  }

  return "";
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
