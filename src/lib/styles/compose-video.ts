import "server-only";

import { STYLE_MENU, type VideoStyleChoice } from "@/lib/styles/menu";
import { STYLE_RECIPES, type StyleCatalogue } from "@/lib/styles/recipes";

/**
 * The video request, composed from a style — docs/plano-estilos-video.md §4.4.
 *
 * A pure function: no network, no clock, no randomness. Same choice, same clip,
 * same text — which is what makes a recipe something that can be improved on
 * purpose instead of by luck.
 *
 * The order of the parts is normative:
 *
 *   opening → camera → movement timeline → fidelity locks → ambience →
 *   movement quality → one take, and the face out of frame → no speech →
 *   what the person wrote, translated.
 *
 * With no style chosen this file is never called, and the request stays the one
 * of always, byte for byte.
 */

/**
 * The shortest text ceiling among the video models of the catalogue.
 *
 * Read from fal's own schemas on 15/12/2026: Kling 2.1 and the two Kling 3.0 stop
 * at 2500 characters; the others take from 20 000 up. One ceiling for every model
 * rather than one per model: the same choice must not say less on a cheaper one.
 */
export const VIDEO_PROMPT_LIMIT = 2500;

/** The pace of the house timeline: one gesture every two seconds or so. */
const SECONDS_PER_BEAT = 2;
const MIN_BEATS = 2;

/** One piece of the request, and who decided it. */
export type StylePiece = {
  campo: string;
  /** The option that named it, or null when the phrase is the style's own. */
  chave: string | null;
  /** «diretor»: the detail locks the Diretor named for this product (E3). */
  origem: "estilo" | "pessoa" | "diretor";
  frase: string;
};

/**
 * What the Diretor wrote for this clip, already checked (lib/styles/director.ts):
 * one gesture per step, in the order they happen, and the small details of the
 * product the clip must keep. Text in English, never re-translated.
 */
export type DirectorTimeline = { gestos: readonly string[]; detalhes: readonly string[] };

export type VideoTimelineStep = { de: number; ate: number; gesto: string };

/** What goes into `prompt_compiled.structure.receita` of a video (decision 5). */
export type VideoRecipeAudit = {
  versao: string;
  estilo: string;
  pecas: StylePiece[];
  linha_do_tempo: VideoTimelineStep[];
  /** Who wrote the gestures: the house recipe, or the Diretor for this product. */
  linha_do_tempo_origem: "casa" | "diretor";
  /** Gestures left out because the text would not fit the model's ceiling. */
  gestos_cortados: number;
  /**
   * The Diretor answered, passed its checks, and the request with its timeline
   * still did not fit the ceiling — so the house one went. Absent otherwise.
   */
  diretor_descartado?: "nao_coube";
};

export type ComposedVideoPrompt =
  | { ok: true; text: string; audit: VideoRecipeAudit }
  | { ok: false; reason: "too_long" };

export type ComposeVideoInput = {
  choice: VideoStyleChoice;
  durationSeconds: number;
  /** "9:16", or null when the model follows the image. */
  aspectRatio: string | null;
  withAudio: boolean;
  /** «Dizer algo a mais», already in English. Empty is the normal case. */
  extraEn: string;
  /** The Diretor's timeline, when it answered and passed. Absent = the house's. */
  director?: DirectorTimeline | null;
  /**
   * The back of the outfit is visible in the first frame — in its mirror (E5b).
   * The video model receives that frame and nothing else, so a back that is not
   * in it would be invented. Absent reads as «not visible».
   */
  backVisible?: boolean;
  /**
   * How the video model names the person whose back a second image shows (E5c) —
   * «@Element1» in Kling 3.0, said by the adapter. Absent: there is no second
   * image, and the request is the one of always.
   */
  secondView?: string | null;
};

/** What the request says about the second image, in the words of that model. */
export function secondViewSentence(
  subject: string,
  catalogue: StyleCatalogue = STYLE_RECIPES,
): string {
  return catalogue.videoLocks.secondView.replaceAll("{subject}", subject);
}

/** True when this style, given a picture of her back, turns her to show it. */
export function turnsAround(
  choice: VideoStyleChoice,
  secondView: boolean,
  catalogue: StyleCatalogue = STYLE_RECIPES,
): boolean {
  return secondView && catalogue.styles[choice.key].video.backBeats !== null;
}

export function composeVideoPrompt(
  input: ComposeVideoInput,
  catalogue: StyleCatalogue = STYLE_RECIPES,
): ComposedVideoPrompt {
  const { choice, durationSeconds } = input;
  const menu = STYLE_MENU[choice.key];
  const recipe = catalogue.styles[choice.key].video;
  const finish = choice.finish ?? menu.finish;
  const camera = choice.camera ?? menu.cameras[0];
  const movement = choice.movement ?? recipe.movement;
  const locks = catalogue.videoLocks;
  const piece = (
    campo: string,
    frase: string,
    chave: string | null = null,
    chosen = false,
  ): StylePiece => ({ campo, chave, origem: chosen ? "pessoa" : "estilo", frase });

  const before: StylePiece[] = [
    piece("abertura", opening(durationSeconds, input.aspectRatio, recipe.opening), choice.key, true),
    piece("acabamento", catalogue.finishes[finish].video, finish, choice.finish !== null),
    piece("trava_de_camera", recipe.cameraLock),
    piece("camera", catalogue.cameras[camera], camera, choice.camera !== null),
  ];

  const extra = input.extraEn.replace(/\s+/g, " ").trim();
  const backVisible = input.backVisible === true;
  const secondView = input.secondView ?? null;

  // The person's own words win: «ela vira de costas», written by them, turns her.
  const backLock: StylePiece[] = backVisible || secondView !== null
    ? [
        ...(secondView !== null ? [piece("costas", secondViewSentence(secondView, catalogue))] : []),
        ...(backVisible ? [piece("espelho", locks.mirror)] : []),
      ]
    : recipe.guardsBack
      ? [
          piece(
            "sem_costas",
            extra ? `Unless the extra direction below says otherwise, ${locks.noBack}` : locks.noBack,
          ),
        ]
      : [];

  const after: StylePiece[] = [
    piece("trava_do_produto", locks.product),
    piece("trava_da_pessoa", locks.person),
    ...backLock,
    piece("ambiente", locks.ambience),
    piece("movimento", catalogue.movements[movement], movement, choice.movement !== null),
    piece("plano_unico", locks.take),
    ...(recipe.faceLock ? [piece("rosto_fora", recipe.faceLock)] : []),
    piece("sem_fala", menu.showsFace ? locks.silentFace : locks.silentNoFace),
    // Only a clip with sound can be told which sound: on a silent one the
    // sentence would be an instruction about something that does not exist.
    ...(input.withAudio ? [piece("som", locks.sound)] : []),
    ...(extra
      ? [piece("algo_a_mais", `Extra direction, to be combined with the above: ${extra}`, null, true)]
      : []),
  ];

  // The Diretor first, when there is one: its gestures, at the same even pace,
  // and its details as one more lock right after the product's. It is tried
  // whole — a Diretor timeline cut short would be neither its own nor the house's.
  const director = input.director ?? null;

  if (director && director.gestos.length >= MIN_BEATS) {
    const steps = evenly(director.gestos, durationSeconds);
    const details = director.detalhes.map((detail) => detail.replace(/\s+/g, " ").trim()).filter(Boolean);
    const detailPiece: StylePiece[] =
      details.length > 0
        ? [
            {
              campo: "travas_de_detalhe",
              chave: null,
              origem: "diretor",
              frase: catalogue.director.detailLock.replace("{details}", details.join("; ")),
            },
          ]
        : [];
    const withDetails = [after[0], ...detailPiece, ...after.slice(1)];
    const text = render(before, steps, withDetails);

    if (text.length <= VIDEO_PROMPT_LIMIT) {
      return {
        ok: true,
        text,
        audit: {
          versao: catalogue.version,
          estilo: choice.key,
          pecas: [...before, ...withDetails],
          linha_do_tempo: steps,
          linha_do_tempo_origem: "diretor",
          gestos_cortados: 0,
        },
      };
    }
  }

  const beats = beatsFor(recipe, backVisible, secondView !== null);
  const wanted = beatCount(durationSeconds, beats.length);

  // The gestures are what gives way when the text does not fit — never a lock.
  // A clip with one gesture fewer is a calmer clip; a clip without the lock on
  // the product is the wrong product.
  for (let count = wanted; count >= MIN_BEATS; count -= 1) {
    const steps = timeline(beats, durationSeconds, count);
    const text = render(before, steps, after);

    if (text.length <= VIDEO_PROMPT_LIMIT) {
      return {
        ok: true,
        text,
        audit: {
          versao: catalogue.version,
          estilo: choice.key,
          pecas: [...before, ...after],
          linha_do_tempo: steps,
          linha_do_tempo_origem: "casa",
          gestos_cortados: wanted - count,
          ...(director && director.gestos.length >= MIN_BEATS
            ? { diretor_descartado: "nao_coube" as const }
            : {}),
        },
      };
    }
  }

  return { ok: false, reason: "too_long" };
}

/** "8-second vertical 9:16 video that starts exactly on the given image: a …". */
function opening(seconds: number, aspectRatio: string | null, style: string): string {
  return `${seconds}-second${aspectPhrase(aspectRatio)} video that starts exactly on the given image: ${style}`;
}

function aspectPhrase(aspectRatio: string | null): string {
  if (aspectRatio === null) return "";

  const [width, height] = aspectRatio.split(":").map(Number);

  if (!width || !height) return "";

  const shape = width === height ? "square" : width < height ? "vertical" : "horizontal";

  return ` ${shape} ${aspectRatio}`;
}

type Beat = { text: string; rank: number; back: boolean };

/**
 * The gestures this clip may draw from. With a second image, the timeline that
 * turns her around; without a back to show, the gesture that shows it leaves and
 * the ranks close up.
 */
function beatsFor(
  recipe: { beats: readonly Beat[]; backBeats: readonly Beat[] | null },
  backVisible: boolean,
  secondView: boolean,
): readonly Beat[] {
  if (secondView && recipe.backBeats !== null) return recipe.backBeats;

  const { beats } = recipe;

  if (backVisible || !beats.some((beat) => beat.back)) return beats;

  const kept = beats.filter((beat) => !beat.back);

  return kept.map((beat) => ({
    ...beat,
    rank: kept.filter((other) => other.rank <= beat.rank).length,
  }));
}

function beatCount(seconds: number, available: number): number {
  return Math.min(available, Math.max(MIN_BEATS, Math.round(seconds / SECONDS_PER_BEAT)));
}

/**
 * The house timeline this clip would get — what the Diretor is shown as the
 * pattern, and how many gestures it is asked for. The same function the composer
 * uses, so the two cannot disagree on the count.
 */
export function houseTimeline(
  choice: VideoStyleChoice,
  durationSeconds: number,
  catalogue: StyleCatalogue = STYLE_RECIPES,
  backVisible = false,
  secondView = false,
): VideoTimelineStep[] {
  const beats = beatsFor(catalogue.styles[choice.key].video, backVisible, secondView);

  return timeline(beats, durationSeconds, beatCount(durationSeconds, beats.length));
}

/** The gestures in their order, filling the clip from zero with no gap. */
function evenly(gestures: readonly string[], seconds: number): VideoTimelineStep[] {
  const count = gestures.length;

  return gestures.map((gesto, index) => ({
    de: Math.round((index * seconds) / count),
    ate: Math.round(((index + 1) * seconds) / count),
    gesto: gesto.replace(/\s+/g, " ").trim().replace(/\.$/, ""),
  }));
}

function render(
  before: readonly StylePiece[],
  steps: readonly VideoTimelineStep[],
  after: readonly StylePiece[],
): string {
  return closeSentences([
    ...before.map((entry) => entry.frase),
    `Movement timeline: ${steps.map((step) => `${step.de}-${step.ate}s, ${step.gesto}`).join("; ")}`,
    ...after.map((entry) => entry.frase),
  ]);
}

/**
 * The `count` most important gestures, in the order they happen, filling the clip
 * from zero to its last second with no gap and no overlap.
 */
function timeline(
  beats: readonly { text: string; rank: number }[],
  seconds: number,
  count: number,
): VideoTimelineStep[] {
  return beats
    .filter((beat) => beat.rank <= count)
    .map((beat, index) => ({
      de: Math.round((index * seconds) / count),
      ate: Math.round(((index + 1) * seconds) / count),
      gesto: beat.text,
    }));
}

/** Sentences without their full stop in, one paragraph out. */
function closeSentences(sentences: readonly string[]): string {
  return `${sentences
    .map((sentence) => sentence.trim().replace(/\.$/, ""))
    .filter((sentence) => sentence !== "")
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1))
    .join(". ")}.`;
}
