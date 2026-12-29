import { holdQuoted } from "@/lib/prompt/quoted";

/**
 * «imagem 2», «fotos 1, 2 e 3»: a person naming a picture by the number on its card.
 *
 * One rule for the screen and the server: the screen turns the button off when a number has no
 * picture, the server swaps each citation for the picture's place in the request. What is between
 * quotation marks is a line to be spoken, never a citation (lib/prompt/quoted.ts).
 *
 * What is not plainly a citation is left alone: «imagem 4K», «foto 3x4», «imagem 16:9», «foto 2,5»,
 * ordinals, and the 3 of «imagem 2 e 3 pessoas».
 *
 * Pure: no network, no clock.
 */

const WORD = /(?<![\p{L}\p{N}_])(?:imagem|foto|(imagens|fotos))\s+/giu;

/** «2», «nº 2», «número 2», «#2»: standing alone, never part of a measure, a ratio or a decimal. */
const NUMBER =
  /(?:(?:n[úu]meros?|n\.?[º°]s?|n\.|#)\s*)?(0*[1-9]\d{0,2})(?![\p{L}\p{N}_%°])(?!\s*[/x×]\s*\d)(?!:\d|\s+:\s*\d)(?![.,]\d)/iuy;
const OF = /de\s+/iuy;
const TO = /\s+(?:a|até)\s+|[-–—]|\s+[-–—]\s+/iuy;
const NEXT = /\s*,\s+(e\s+|ou\s+)?|\s+(e|ou)\s+/iuy;
const GLUED = /[-–—]\d/y;
/** The sentence ends here, pauses, or goes on to another number. */
const CLOSED = /\s*(?:$|[.,;:!?)\]…\n])|\s+[-–—]\s|\s+(?:e|ou)\s+\d/iuy;
const UNIT = /\s+(?:segundos?|minutos?|horas?|dias?|anos?|metros?|cent[íi]metros?|vezes)(?![\p{L}])/iuy;
/** «1,2 e 3», «1,2,3»: a comma with no space is a list only with a joint or a second comma; «2,5» alone is a decimal. */
const TIGHT =
  /[1-9]\d?(?:(?:\s*,\s*[1-9]\d?)+\s+(?:e|ou)\s+[1-9]\d?|(?:\s*,\s*[1-9]\d?){2,})(?![\p{L}\p{N}_%°])(?!\s*[/x×:]\s*\d)(?![.,]\d)/iuy;

function at(pattern: RegExp, text: string, index: number) {
  pattern.lastIndex = index;
  return pattern.exec(text);
}

type Item = { start: number; end: number; numbers: number[]; joined: boolean };

function readNumber(text: string, start: number) {
  const found = at(NUMBER, text, start);
  return found && { value: Number(found[1]), end: start + found[0].length };
}

/** One number, or in the plural a whole range: «1 a 3», «1–3», «de 1 a 3». */
function readItem(text: string, start: number, plural: boolean, joined: boolean): Item | null {
  const of = plural ? (at(OF, text, start)?.[0].length ?? 0) : 0;
  const first = readNumber(text, start + of);
  if (!first) return null;

  const to = plural ? at(TO, text, first.end) : null;
  const last = to && readNumber(text, first.end + to[0].length);

  // «3 a 1», in words only: with a dash it may be a score or a ratio.
  if (last && last.value < first.value && /[aé]/i.test(to[0]) && !at(UNIT, text, last.end)) {
    const numbers = Array.from({ length: first.value - last.value + 1 }, (_, index) => first.value - index);
    return { start, end: last.end, numbers, joined };
  }

  if (last && last.value > first.value && !at(GLUED, text, last.end) && !(of > 0 && at(UNIT, text, last.end))) {
    // «imagens 1 - 3 pessoas»: a dash with spaces may open a caption.
    if (!/^\s+[-–—]/.test(to[0]) || at(CLOSED, text, last.end)) {
      const numbers = Array.from({ length: last.value - first.value + 1 }, (_, index) => first.value + index);
      return { start, end: last.end, numbers, joined };
    }
  }

  return of > 0 || at(GLUED, text, first.end) ? null : { start, end: first.end, numbers: [first.value], joined };
}

/** Reads all that looks like a list, then keeps what is certainly one. */
function readList(text: string, start: number, plural: boolean): Item[] {
  const tight = plural ? at(TIGHT, text, start)?.[0] : undefined;
  if (tight && /\d\s*,\d/.test(tight) && !at(UNIT, text, start + tight.length)) {
    return [...tight.matchAll(/\d+/g)].map((digits) => {
      const from = start + digits.index;
      return { start: from, end: from + digits[0].length, numbers: [Number(digits[0])], joined: false };
    });
  }

  const first = readItem(text, start, plural, false);
  if (!first) return [];

  const rest: Item[] = [];
  for (let end = first.end; ; end = rest[rest.length - 1].end) {
    const next = at(NEXT, text, end);
    const item = next && readItem(text, end + next[0].length, plural, Boolean(next[1] ?? next[2]));
    if (!item) break;
    rest.push(item);
  }

  // The list runs to its «e» or «ou». Where one number was already enough, its last must close the sentence.
  const joint = rest.findIndex((item) => item.joined);
  const list = joint < 0 ? rest : rest.slice(0, joint + 1);
  const expected = plural && first.numbers.length === 1;
  if (list.length === 0 || !(expected || at(CLOSED, text, list[list.length - 1].end))) return [first];

  for (const item of joint < 0 ? [] : rest.slice(joint + 1)) {
    if (!item.joined || !at(CLOSED, text, item.end)) break;
    list.push(item);
  }

  return [first, ...list];
}

const spell = (places: string[]) =>
  places.length > 1 ? `${places.slice(0, -1).join(", ")} e ${places[places.length - 1]}` : places[0];

/** Each citation becomes what `place` answers for its number; the word leaves with it: «fotos 1 e 3» → «A e C». */
export function replaceImageCitations(text: string, place: (number: number) => string): string {
  let written = "";
  let from = 0;

  for (const word of text.matchAll(WORD)) {
    const items = readList(text, word.index + word[0].length, word[1] !== undefined);
    if (items.length === 0) continue;

    written += text.slice(from, word.index);
    items.forEach((item, index) => {
      written += (index > 0 ? text.slice(from, item.start) : "") + spell(item.numbers.map(place));
      from = item.end;
    });
  }

  return written + text.slice(from);
}

/** The numbers a text cites, quoted passages left out, each once. Empty when the quotes cannot be told apart. */
export function citedImageNumbers(text: string): number[] {
  const numbers = new Set<number>();
  replaceImageCitations(holdQuoted(text)?.text ?? "", (number) => {
    numbers.add(number);
    return "";
  });

  return [...numbers];
}

const mark = (index: number) => `[[I${index + 1}]]`;
const ANY_MARK = /\[\[\s*I\s*(\d+)\s*\]\]/gi;

export type HeldCitations = { text: string; numbers: number[] };

/** Before the translation: each citation leaves as a mark of its own. `null` when the text already has one. */
export function holdImageCitations(text: string): HeldCitations | null {
  if (new RegExp(ANY_MARK.source, "i").test(text)) return null;

  const numbers: number[] = [];
  const held = replaceImageCitations(text, (number) => mark(numbers.push(number) - 1));

  return { text: held, numbers };
}

/**
 * After it: each mark becomes the picture it stands for, wherever the English put it — a sentence
 * may turn around, and each mark knows its own. `null` when one is missing, repeated or unknown.
 */
export function restoreImageCitations(
  translated: string,
  numbers: readonly number[],
  place: (number: number) => string,
): string | null {
  const seen: number[] = [];
  const text = translated.replace(ANY_MARK, (_, digits: string) => {
    const index = Number(digits) - 1;
    seen.push(index);
    return index in numbers ? place(numbers[index]) : "";
  });

  return seen.length === numbers.length && new Set(seen).size === seen.length && seen.every((index) => index in numbers)
    ? text
    : null;
}
