import "server-only";

import phrases from "@/config/clip-phrases.json";
import type { ClipDirections, ClipReference, ClipSpeech } from "@/lib/generation/video-contract";
import { QUOTED_AS_WRITTEN_EN } from "@/lib/prompt/quoted";

/**
 * The English request of «Criar um clipe»: what each picture consulted is, the scene, the line to
 * be spoken, the music, then the «Ajustes». The screen sends keys and the sentences live in `config/clip-phrases.json`; changing one
 * means raising its `version`, which every generation records. With none, the scene goes as it is.
 *
 * Pure: no network, no clock.
 */

const PAIRS = [
  ['"', '"'],
  ["“", "”"],
  ["«", "»"],
] as const;

/** The line inside a pair of marks it does not use itself — or `null` when it uses all three. */
export function quoteSpeech(text: string): string | null {
  const pair = PAIRS.find((marks) => !marks.some((mark) => text.includes(mark)));

  return pair ? `${pair[0]}${text}${pair[1]}` : null;
}

/** One sentence, closed once. */
export function closed(sentence: string): string {
  const text = sentence.trim();

  return /[.!?]$/.test(text) ? text : `${text}.`;
}

export function composeClip(input: {
  /** Already in English, quoted passages back in place. `null` when the person wrote nothing. */
  sceneEn: string | null;
  /** What an image alone is sent with. It asks for stillness, so it leaves when there is a direction. */
  defaultEn: string;
  hasQuoted: boolean;
  directions: ClipDirections | undefined;
  speech: ClipSpeech | undefined;
  /** What each picture consulted is, in the order they are sent: the first is @Image1. */
  references?: readonly ClipReference["role"][];
  /** Already in English. */
  musicEn?: string;
}) {
  const { camera, pace, look } = input.directions ?? {};
  const line = input.speech ? quoteSpeech(input.speech.text) : null;
  const roles = input.references ?? [];
  const pictures = [
    ...roles.map((role, index) => phrases.references[role].replace("{image}", `@Image${index + 1}`)),
    ...(roles.includes("storyboard") ? [phrases.sheet] : []),
  ];
  const { musicEn } = input;
  const added = [
    // A function, so a `$` in the person's line is only a `$`.
    input.speech && line && phrases.speaker[input.speech.speaker].replace("{speech}", () => line),
    musicEn ? phrases.music.replace("{music}", () => musicEn) : roles.length > 0 && phrases.no_music,
    // The person's scene wins: a direction that contradicts it gives way. Last, so the line is not one of «the following».
    (look || camera || pace) && phrases.directions,
    look && phrases.look[look],
    camera && phrases.camera[camera],
    pace && phrases.pace[pace],
  ].filter((sentence) => typeof sentence === "string");
  // The sheet tells the story by itself: with pictures consulted, no scene is made up.
  const scene = input.sceneEn ?? (roles.length > 0 ? "" : added.length > 0 ? closed(phrases.scene) : input.defaultEn);
  const kept = input.hasQuoted || line ? [QUOTED_AS_WRITTEN_EN] : [];

  return {
    scene,
    text:
      pictures.length + kept.length + added.length > 0
        ? [...pictures, ...(scene ? [scene] : []), ...kept, ...added].map(closed).join(" ")
        : scene,
    audit:
      pictures.length + added.length > 0
        ? { frases_versao: phrases.version, ajustes: input.directions ?? null, fala: input.speech ?? null, frases: [...pictures, ...added] }
        : null,
  };
}
