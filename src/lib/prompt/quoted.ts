/**
 * What the person put between quotation marks — a line to be spoken, a sign on a
 * wall — is theirs word for word, and never goes through the translator
 * (docs/plano-video-texto.md §3).
 *
 * The quoted passages leave the text before the translation, each one replaced by
 * a mark, and come back exactly as they were. A translator that loses, repeats or
 * reorders a mark is caught here — two people would end up with each other's lines:
 * `restoreQuoted` answers `null`, and the request is refused before a single Spark
 * is at risk.
 *
 * Pure: no network, no clock.
 */

/** Each pair opens and closes tight against a word: `5" e 7"` is not a quotation. */
const QUOTED = /"(?=\S)[^"]*?\S"|“[^“”]*”|«[^«»]*»/g;

const mark = (index: number) => `[[Q${index + 1}]]`;
const ANY_MARK = /\[\[\s*Q\s*(\d+)\s*\]\]/gi;

/** A quotation mark still there after the passages left: nested, or never closed. `5"` is a measure. */
const LEFT_OVER = /[“”«»]|(?<!\d)"/;

/** Sent once, when there is something quoted. It asks for fidelity, never for a scene. */
export const QUOTED_AS_WRITTEN_EN =
  "Keep the words in quotation marks exactly as written, in their original language.";

export type HeldText = { text: string; quoted: string[] };

/**
 * `null` when what is quoted cannot be told: marks nested or never closed, or a text that already
 * carries something shaped like ours. Guessing would send part of a line to the translator.
 */
export function holdQuoted(text: string): HeldText | null {
  const quoted: string[] = [];
  if (new RegExp(ANY_MARK.source, "i").test(text)) return null;

  const held = text.replace(QUOTED, (passage) => {
    if (passage.slice(1, -1).trim() === "") return passage;
    quoted.push(passage);
    return mark(quoted.length - 1);
  });

  return LEFT_OVER.test(held) ? null : { text: held, quoted };
}

/** The passages back in their places — or `null` when a mark is missing, repeated, unknown or out of order. */
export function restoreQuoted(translated: string, quoted: readonly string[]): string | null {
  if (quoted.length === 0) return translated;

  const order: number[] = [];
  const text = translated.replace(ANY_MARK, (_, digits: string) => {
    order.push(Number(digits) - 1);
    return quoted[Number(digits) - 1] ?? "";
  });

  return order.length === quoted.length && order.every((index, place) => index === place) ? text : null;
}

/** A pair around words. After a number it is a measure, and the passage may be anywhere. */
const PAIR = /(?<!\d)"(?=\S)([^"]*?\S)"|“([^“”]*)”|«([^«»]*)»/g;

/**
 * The text of a product card, which is never spoken: the marks around words leave and the words stay,
 * the mark after a number becomes the measure it is, and any other leaves with the `@`.
 */
export function withoutQuotes(text: string, inches: "polegadas" | "inches" = "polegadas"): string {
  return text
    .replace(PAIR, (_, straight, curly, angled) => straight ?? curly ?? angled)
    .replace(/(\d)\s?["”″](?=([\p{L}\d])?)/gu, (_, digit, next) => `${digit} ${inches}${next ? " " : ""}`)
    .replace(/["“”«»″@]/g, "")
    .replace(/ {2,}/g, " ")
    .trim();
}

/** Is anything left to translate, once the quoted passages are out? */
export function hasWordsOutsideQuotes(held: string): boolean {
  return /\p{L}/u.test(held.replace(ANY_MARK, ""));
}
