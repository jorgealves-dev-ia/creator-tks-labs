import "server-only";

import { z } from "zod";

import { textRealCostCents } from "@/lib/ai/pricing";
import { reducedCopy } from "@/lib/assets/reduced-copy";
import { isProviderConfigured } from "@/lib/providers/keys";
import { findTextProvider } from "@/lib/providers/registry";
import { ProviderError, type ImagePayload } from "@/lib/providers/types";
import { houseTimeline, turnsAround, type DirectorTimeline } from "@/lib/styles/compose-video";
import { STYLE_MENU, type VideoStyleChoice } from "@/lib/styles/menu";
import { STYLE_RECIPES, type StyleCatalogue } from "@/lib/styles/recipes";
import type { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * The Diretor — docs/plano-estilos-video.md §3.4, phase E3.
 *
 * At the Gerar Vídeo click, when a style is chosen, a text model looks at the
 * start frame (and reads the product's own text, when the image came from a
 * Product card) and writes the movement timeline for THAT piece, plus the small
 * details the clip must not spoil.
 *
 * **A helper, never a gate** (decision 9). Everything that can go wrong — no
 * model, no key, slow, refused, an answer that does not pass — ends in the
 * house timeline, recorded as such. This file never refuses a video, never
 * submits anything, and never touches the ledger: its cost is absorbed in the
 * video's price, like the translation's.
 *
 * Three parts, and only the last one talks to the network:
 *   buildDirectorRequest   pure — the instructions, from the recipe catalogue
 *   checkDirectorAnswer    pure — the answer, checked before it may be used
 *   runDirector            one call, with a ceiling, through the text adapter
 */

/**
 * The longest the Diretor may take. Measured on 15/12/2026 with the real model:
 * 12 to 21 seconds per answer (1 600 tokens in, ~140 out), whatever the image
 * size or the thinking level — the first ceiling, 15 s, cut 15 of 16. The video
 * action still has 60 seconds in all, so the caller gives the Diretor LESS than
 * this whenever the clock says so (`timeoutMs`): the fal submission after it is
 * never the one that runs out of time.
 */
export const DIRECTOR_TIMEOUT_MS = 30_000;

/** Less than this left on the clock, and the Diretor is not even called. */
export const DIRECTOR_MIN_MS = 5_000;

/** A second net, above the SDK's own timeout, so the race always ends. */
const HARD_CEILING_EXTRA_MS = 2_000;

/** How much of the product's text travels — the card holds up to 2000 characters. */
const PRODUCT_TEXT_LIMIT = 1_200;

/**
 * The size of the frame the Diretor looks at. Measured on 15/12/2026: with the
 * gallery images as stored (1856 × 2304 px, several MB), 10 of 11 real calls
 * passed 15 seconds. The Diretor names parts and gestures, not stitches — a
 * frame this size shows the sleeve, the buckle and the cap. The VIDEO still
 * receives the image as stored; only the Diretor's copy is reduced.
 */
const DIRECTOR_LONG_EDGE = 1024;
const DIRECTOR_JPEG_QUALITY = 85;

/**
 * The Diretor's copy of the start frame. On any failure the image goes as it
 * came: slower is still better than no Diretor.
 */
export async function frameForDirector(image: ImagePayload): Promise<ImagePayload> {
  return reducedCopy(image, { longEdge: DIRECTOR_LONG_EDGE, quality: DIRECTOR_JPEG_QUALITY });
}

export type DirectorFallback =
  | "sem_modelo"
  | "sem_chave"
  | "demorou"
  | "recusou"
  | "erro"
  | "resposta_invalida"
  | "fala"
  | "rosto"
  | "corte"
  | "atributo"
  | "costas"
  /** The clip has a picture of her back, and no gesture turns her to show it (E5c). */
  | "sem_costas"
  | "sem_saldo"
  | "sem_tempo";

export type DirectorOutcome =
  | {
      origem: "diretor";
      timeline: DirectorTimeline;
      modelo: string;
      ms: number;
      custo_real_centavos: number | null;
    }
  | {
      origem: "casa";
      motivo: DirectorFallback;
      modelo: string | null;
      ms: number;
      /** Which word or which rule, for whoever reads the record later. */
      detalhe?: string;
    };

// ---------------------------------------------------------------------------
// 1. The request — pure
// ---------------------------------------------------------------------------

export type DirectorRequestInput = {
  choice: VideoStyleChoice;
  durationSeconds: number;
  /** The product's text in English, from the generation that made the image. */
  productEn: string | null;
  /** «Dizer algo a mais», already in English. */
  extraEn: string;
  /** The back of the outfit can be seen in the first frame (E5b). */
  backVisible?: boolean;
  /** A second picture shows her from behind, and the video model receives it (E5c). */
  secondView?: boolean;
};

export type DirectorRequest = {
  count: number;
  systemPrompt: string;
  userPrompt: string;
  schema: unknown;
};

export function buildDirectorRequest(
  input: DirectorRequestInput,
  catalogue: StyleCatalogue = STYLE_RECIPES,
): DirectorRequest {
  const { choice, durationSeconds } = input;
  const menu = STYLE_MENU[choice.key];
  const recipe = catalogue.styles[choice.key].video;
  const turns = turnsAround(choice, input.secondView === true, catalogue);
  const house = houseTimeline(
    choice,
    durationSeconds,
    catalogue,
    input.backVisible === true,
    input.secondView === true,
  );
  const count = house.length;
  const director = catalogue.director;
  const camera = catalogue.cameras[choice.camera ?? menu.cameras[0]];
  const movement = catalogue.movements[choice.movement ?? recipe.movement];
  const beat = Math.max(1, Math.round(durationSeconds / count));

  const systemPrompt = fill(director.system, {
    opening: recipe.opening,
    seconds: String(durationSeconds),
    camera,
    movement,
    houseTimeline: house.map((step) => `- ${step.de}-${step.ate}s: ${step.gesto}`).join("\n"),
    count: String(count),
    beat: String(beat),
    faceRule: menu.showsFace ? director.faceShownRule : director.faceRule,
    backRule: turns
      ? director.backViewRule
      : input.backVisible === true
        ? director.backShownRule
        : director.backRule,
  });

  const product = clean(input.productEn ?? "").slice(0, PRODUCT_TEXT_LIMIT);
  const extra = clean(input.extraEn);

  const userPrompt = fill(director.user, {
    product: product || director.noProduct,
    extra: extra || director.noExtra,
    count: String(count),
  });

  return {
    count,
    systemPrompt,
    userPrompt,
    schema: {
      type: "object",
      properties: {
        gestos: {
          type: "array",
          items: { type: "string" },
          minItems: count,
          maxItems: count,
        },
        detalhes: { type: "array", items: { type: "string" }, maxItems: 3 },
      },
      required: ["gestos", "detalhes"],
    },
  };
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------------------
// 2. The answer — pure, and the only door into the request
// ---------------------------------------------------------------------------

const gestureSchema = z
  .string()
  .transform(clean)
  .pipe(
    z
      .string()
      .min(12)
      .max(220)
      .refine((text) => words(text) >= 4 && words(text) <= 32, "4 to 32 words"),
  );

const detailSchema = z.string().transform(clean).pipe(z.string().min(3).max(120));

function words(text: string): number {
  return text.split(" ").filter(Boolean).length;
}

/** Speech, narration, and text on screen — no style of the catalogue has any. */
const SPEECH =
  /\b(speak\w*|talk\w*|says?|saying|said|tells?|sings?|singing|whisper\w*|narrat\w*|voice\w*|lip[- ]?sync\w*|mouth(?:s|ing)? (?:the )?words|captions?|subtitles?|on[- ]screen text|text (?:on|appears)|title card|words? appear\w*)\b/i;

/** A faceless style never names what would bring the face into frame. */
const FACE =
  /\b(face|faces|facial|eyes?|eyebrows?|eyelash\w*|mouth|lips?|smil\w*|grin\w*|wink\w*|head|chin|cheeks?|forehead|gaze\w*|stares?|staring|looks? (?:at|into|up at) the (?:camera|lens|viewer))\b/i;

/** One single take: nothing that asks the model for an edit. */
const CUT = /\b(cuts? (?:to|away)|jump cut|transition\w*|new scene|scene changes?|fade\w* (?:in|out|to))\b/i;

/**
 * A gesture that would show a back nobody photographed (E5b). «Turns back to the
 * front» is not one, and neither is a hand going «back» to the waist.
 */
const BACK =
  /\b(?:(?:show\w*|reveal\w*|display\w*|present\w*|see\w*) (?:off )?(?:the|its|their|her|his) back(?! to\b)|back (?:view|side|panel|of the (?:product|piece|outfit|dress|garment|body))|from behind|full (?:turn|spin|rotation)|(?:turns?|turning|spins?|spinning|rotat\w*|twirl\w*) (?:all the way |completely |fully )?around|360|(?:her|his|their|the) back (?:to|toward|towards|facing) the camera)\b/i;

/** A gesture that does show it, in any of the ways a sentence says so (E5c). */
const SHOWS_BACK = /\b(?:back of|the back|(?:her|his|their) back|from behind|back view|back (?:faces|facing))\b/i;

/**
 * The colours a sentence can name. «Never invent an attribute» cannot be fully
 * checked without seeing the image — that is the model's job — but one kind of
 * invention can: when the product's own text names its colours, a GESTURE that
 * names a different colour is describing some other product. The details are
 * left out on purpose: measured on 15/12/2026, a navy blouse's «white inner
 * brand label» was true and was refused — a small part may have its own colour.
 */
const COLOURS = [
  "black", "white", "red", "blue", "green", "yellow", "orange", "purple", "violet", "pink",
  "brown", "beige", "grey", "gray", "gold", "golden", "silver", "navy", "cream", "ivory",
  "lilac", "lavender", "burgundy", "maroon", "teal", "turquoise", "coral", "khaki", "olive",
  "mustard", "nude", "rose", "fuchsia", "magenta", "caramel", "camel", "tan", "off-white",
];

function coloursIn(text: string): Set<string> {
  const lower = text.toLowerCase();

  return new Set(COLOURS.filter((colour) => new RegExp(`\\b${colour}\\b`).test(lower)));
}

export type CheckedAnswer =
  | { ok: true; timeline: DirectorTimeline }
  | { ok: false; motivo: Exclude<DirectorFallback, "sem_modelo" | "sem_chave" | "demorou" | "recusou" | "erro">; detalhe: string };

export function checkDirectorAnswer(
  raw: string,
  rules: {
    count: number;
    showsFace: boolean;
    productEn: string | null;
    allowBack?: boolean;
    /** The clip exists to show the back: an answer that never does is not usable. */
    needsBack?: boolean;
  },
): CheckedAnswer {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  let parsed: unknown = null;

  if (start !== -1 && end > start) {
    try {
      parsed = JSON.parse(raw.slice(start, end + 1));
    } catch {
      parsed = null;
    }
  }

  const shape = z
    .object({
      gestos: z.array(gestureSchema).length(rules.count),
      detalhes: z.array(detailSchema).max(3).default([]),
    })
    .safeParse(parsed);

  if (!shape.success) {
    return { ok: false, motivo: "resposta_invalida", detalhe: shape.error.issues[0]?.message ?? "forma" };
  }

  const { gestos, detalhes } = shape.data;

  if (new Set(gestos.map((gesture) => gesture.toLowerCase())).size !== gestos.length) {
    return { ok: false, motivo: "resposta_invalida", detalhe: "gesto repetido" };
  }

  const all = [...gestos, ...detalhes];

  for (const sentence of all) {
    const speech = sentence.match(SPEECH);

    if (speech) return { ok: false, motivo: "fala", detalhe: speech[0] };

    const cut = sentence.match(CUT);

    if (cut) return { ok: false, motivo: "corte", detalhe: cut[0] };

    if (!rules.showsFace) {
      const face = sentence.match(FACE);

      if (face) return { ok: false, motivo: "rosto", detalhe: face[0] };
    }
  }

  if (rules.allowBack === false) {
    const back = gestos.map((gesture) => gesture.match(BACK)).find((found) => found !== null);

    if (back) return { ok: false, motivo: "costas", detalhe: back[0] };
  }

  if (rules.needsBack === true && !gestos.some((gesture) => SHOWS_BACK.test(gesture))) {
    return { ok: false, motivo: "sem_costas", detalhe: "nenhum gesto mostra as costas" };
  }

  const known = coloursIn(rules.productEn ?? "");

  if (known.size > 0) {
    const named = coloursIn(gestos.join(" "));
    const foreign = [...named].filter((colour) => !known.has(colour));

    if (foreign.length > 0) return { ok: false, motivo: "atributo", detalhe: foreign.join(", ") };
  }

  return { ok: true, timeline: { gestos, detalhes } };
}

// ---------------------------------------------------------------------------
// 3. The call — one, with a ceiling, through the adapter
// ---------------------------------------------------------------------------

type SupabaseServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export type RunDirectorInput = DirectorRequestInput & {
  supabase: SupabaseServerClient;
  image: ImagePayload;
  /** The picture from behind. Looked at only when the style turns her around. */
  backImage?: ImagePayload | null;
  /** The time this call may take. Absent = `DIRECTOR_TIMEOUT_MS`; never more. */
  timeoutMs?: number;
};

/**
 * Never throws, never refuses: whatever happens, an outcome comes back, and the
 * caller composes with it.
 */
export async function runDirector(input: RunDirectorInput): Promise<DirectorOutcome> {
  const started = Date.now();
  const elapsed = () => Date.now() - started;
  const ceiling = Math.min(DIRECTOR_TIMEOUT_MS, input.timeoutMs ?? DIRECTOR_TIMEOUT_MS);

  if (ceiling < DIRECTOR_MIN_MS) return { origem: "casa", motivo: "sem_tempo", modelo: null, ms: 0 };

  try {
    const model = await pickTextModel(input.supabase);

    if (!model) return { origem: "casa", motivo: "sem_modelo", modelo: null, ms: elapsed() };

    if (!model.configured) {
      return { origem: "casa", motivo: "sem_chave", modelo: model.slug, ms: elapsed() };
    }

    const request = buildDirectorRequest(input);
    const turns = turnsAround(input.choice, input.secondView === true);
    const frames = await Promise.all(
      [input.image, ...(turns && input.backImage ? [input.backImage] : [])].map(frameForDirector),
    );
    let timer: ReturnType<typeof setTimeout> | undefined;

    // The race ends on the first of the two. The losing call is NOT awaited or
    // cancelled here: in the Next server an awaited cancel can hang
    // (docs/decisoes.md), and the SDK's own timeout already aborts it.
    const answer = await Promise.race([
      model.provider
        .generateText({
          model: { slug: model.slug },
          input: {
            systemPrompt: request.systemPrompt,
            userPrompt: request.userPrompt,
            schema: request.schema,
            images: frames,
            timeoutMs: ceiling,
            thinking: "low",
          },
        })
        .then((result) => ({ kind: "answer" as const, result }))
        .catch((error: unknown) => ({ kind: "error" as const, error })),
      new Promise<{ kind: "timeout" }>((resolve) => {
        timer = setTimeout(() => resolve({ kind: "timeout" }), ceiling + HARD_CEILING_EXTRA_MS);
      }),
    ]);

    clearTimeout(timer);

    if (answer.kind === "timeout") {
      return { origem: "casa", motivo: "demorou", modelo: model.slug, ms: elapsed() };
    }

    if (answer.kind === "error") {
      return {
        origem: "casa",
        motivo: fallbackFor(answer.error),
        modelo: model.slug,
        ms: elapsed(),
        detalhe: answer.error instanceof ProviderError ? answer.error.kind : "inesperado",
      };
    }

    const checked = checkDirectorAnswer(answer.result.text, {
      count: request.count,
      showsFace: STYLE_MENU[input.choice.key].showsFace,
      productEn: input.productEn,
      // What the person wrote may ask for the turn, and then it is theirs to ask.
      allowBack: input.backVisible === true || turns || input.extraEn.trim() !== "",
      // Their own words may also ask for a clip where she stays still.
      needsBack: turns && input.extraEn.trim() === "",
    });

    if (!checked.ok) {
      return {
        origem: "casa",
        motivo: checked.motivo,
        modelo: model.slug,
        ms: elapsed(),
        detalhe: checked.detalhe,
      };
    }

    const { usage } = answer.result;

    return {
      origem: "diretor",
      timeline: checked.timeline,
      modelo: model.slug,
      ms: elapsed(),
      custo_real_centavos: textRealCostCents(model.slug, {
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens + (usage.thoughtTokens ?? 0),
      }),
    };
  } catch {
    // A catalogue read that failed, or anything unforeseen: still the house's.
    return { origem: "casa", motivo: "erro", modelo: null, ms: elapsed() };
  }
}

function fallbackFor(error: unknown): DirectorFallback {
  if (!(error instanceof ProviderError)) return "erro";

  if (error.kind === "refused") return "recusou";
  if (error.kind === "invalid_answer") return "resposta_invalida";
  if (error.kind === "not_configured") return "sem_chave";

  // The SDK reports its own timeout as a provider error whose message says so.
  if (/time ?out|timed out|abort/i.test(`${error.message} ${error.detail ?? ""}`)) return "demorou";

  return "erro";
}

/**
 * The text model, from the catalogue: enabled, with an enabled provider that has
 * an adapter here — the default one first. The same catalogue the Roteiro reads
 * (invariant 2): changing the Diretor's model is a row, not a deploy.
 */
async function pickTextModel(supabase: SupabaseServerClient) {
  const { data } = await supabase
    .from("ai_models")
    .select("slug, enabled, is_default, sort_order, capabilities, ai_providers (slug, env_var_name, enabled)")
    .eq("enabled", true)
    .contains("capabilities", ["text_gen"]);

  const candidates = (data ?? [])
    .filter((row) => row.ai_providers?.enabled)
    .sort((a, b) => Number(b.is_default) - Number(a.is_default) || a.sort_order - b.sort_order);

  for (const row of candidates) {
    const providerRow = row.ai_providers;

    if (!providerRow) continue;

    const provider = findTextProvider(providerRow.slug);

    if (!provider) continue;

    return {
      slug: row.slug,
      provider,
      configured: isProviderConfigured(providerRow.env_var_name),
    };
  }

  return null;
}
