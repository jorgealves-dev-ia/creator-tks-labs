import "server-only";

import { downloadFile, runDirect } from "@/lib/providers/fal-queue";
import {
  gptImageDimensions,
  isGptImageSize,
  type GptImageQuality,
} from "@/lib/providers/gpt-image";
import {
  ProviderError,
  type ImageGenerationInput,
  type ImageGenerationProvider,
  type ImageGenerationResult,
  type ImagePayload,
} from "@/lib/providers/types";

/**
 * The fal image adapter — fal's second capability here, after video (T2,
 * 17/12/2026).
 *
 * Its own file and not a section of fal.ts because the two share nothing but
 * the key: video goes through the queue with a webhook and comes back later;
 * an image goes through the direct door and comes back in the same request
 * (invariant 1, the image exception). What they do share — the key, the error
 * translation — lives in fal-queue.ts, used by both.
 */

const PROVIDER_SLUG = "fal";

/**
 * Under the route's `maxDuration` of 60, with room left for Storage and the
 * charge — the same ceiling the Google image adapter uses. A model that needs
 * longer says so in its shape (`timeoutMs`), and the route's clock is sized for
 * the longest of them.
 */
const IMAGE_TIMEOUT_MS = 50_000;

/**
 * GPT Image 2 in high quality can pass a minute, and fal's page states no time
 * (read on 19/12/2026). Under the canvas route's `maxDuration` of 300, with a
 * minute left for Storage and the charge. A wait cut short still costs us the
 * image at fal — never the user's wallet, which is only charged on success.
 */
const GPT_IMAGE_TIMEOUT_MS = 240_000;

/**
 * Every fal image model we know how to ask, by catalogue slug.
 *
 * A table and not a prefix match, on purpose: an image the catalogue cannot
 * describe exactly is an image we could not price exactly. A fal model that
 * reaches this adapter without a line here is refused **before** any call.
 */
type ImageModelShape = {
  /** Endpoint for a prompt alone. */
  textEndpoint: string;
  /** Endpoint when references travel; `null` if the model takes none. */
  editEndpoint: string | null;
  /** The sizes the model renders, in the catalogue's vocabulary. */
  sizes: readonly string[];
  /** How long to wait for one picture; `IMAGE_TIMEOUT_MS` when absent. */
  timeoutMs?: number;
  buildInput: (input: ImageGenerationInput, referenceUrls: readonly string[]) => Record<string, unknown>;
};

/**
 * OpenAI's GPT Image 2 through fal (A4, 19/12/2026, docs/plano-catalogo-aberto.md
 * §11): two endpoints, one quality per catalogue line. The size and the quality
 * come from gpt-image.ts, the rules every road to the model shares.
 */
function gptImageShape(quality: GptImageQuality): ImageModelShape {
  return {
    textEndpoint: "openai/gpt-image-2",
    editEndpoint: "openai/gpt-image-2/edit",
    sizes: ["1K", "2K", "4K"],
    timeoutMs: GPT_IMAGE_TIMEOUT_MS,
    buildInput: (input, referenceUrls) => {
      const dimensions = isGptImageSize(input.imageSize)
        ? gptImageDimensions(input.aspectRatio, input.imageSize)
        : null;

      if (dimensions === null) {
        throw new ProviderError(
          "provider",
          "this model cannot draw this size or ratio",
          `${input.aspectRatio} at ${input.imageSize}`,
        );
      }

      return {
        prompt: input.prompt,
        image_size: dimensions,
        quality,
        // One per call (invariant 12), PNG like the rest of the house, and the
        // picture back inside the answer — the same three as the Muse.
        num_images: 1,
        output_format: "png",
        sync_mode: true,
        ...(referenceUrls.length > 0 ? { image_urls: referenceUrls } : {}),
      };
    },
  };
}

const MODELS: Record<string, ImageModelShape> = {
  /**
   * Meta's Muse Image. Read on fal's pages on 17/12/2026: two endpoints, one
   * text-only and one that takes 1 to 10 images (HTTP or data URLs); a free
   * "width:height" ratio between 1:16 and 16:1; a fixed output of "roughly 2.5
   * megapixels"; webp by default; US$ 0.01 per image.
   */
  "meta/muse-image": {
    textEndpoint: "meta/muse-image/text-to-image",
    editEndpoint: "meta/muse-image/edit",
    // Its only size. The catalogue sells this one and greys out the others —
    // selling "4K" for a 2.5 MP picture would be naming a size we do not draw.
    sizes: ["2K"],
    buildInput: (input, referenceUrls) => ({
      prompt: input.prompt,
      aspect_ratio: input.aspectRatio,
      // One per call: quantity 1–4 is N independent requests, each charged and
      // each failing on its own (invariant 12) — never N images inside one.
      num_images: 1,
      // PNG, which is what the rest of the house stores. The default (webp)
      // would land in Storage fine, but it is the one format no other image
      // model here returns.
      output_format: "png",
      // The image comes back inside the answer and is not kept in fal's request
      // history — one download fewer and one copy fewer of the user's picture.
      sync_mode: true,
      ...(referenceUrls.length > 0 ? { image_urls: referenceUrls } : {}),
    }),
  },
  "openai/gpt-image-2": gptImageShape("high"),
  "openai/gpt-image-2-medium": gptImageShape("medium"),
};

function shapeFor(slug: string): ImageModelShape {
  const shape = MODELS[slug];

  if (!shape) {
    throw new ProviderError("provider", "this fal model has no image request shape here", slug);
  }

  return shape;
}

function toDataUri(payload: ImagePayload): string {
  return `data:${payload.mimeType};base64,${payload.base64}`;
}

/**
 * The endpoint and the body for one image — pure, so the harness can read it.
 */
function buildRequest(
  slug: string,
  input: ImageGenerationInput,
): { endpoint: string; body: Record<string, unknown>; timeoutMs: number } {
  const shape = shapeFor(slug);

  if (!shape.sizes.includes(input.imageSize)) {
    throw new ProviderError(
      "provider",
      "this model does not render this size",
      `asked ${input.imageSize}, renders ${shape.sizes.join(", ")}`,
    );
  }

  const references = input.references ?? [];

  if (references.length > 0 && shape.editEndpoint === null) {
    throw new ProviderError("provider", "this model takes no reference images");
  }

  const endpoint = references.length > 0 && shape.editEndpoint ? shape.editEndpoint : shape.textEndpoint;

  return {
    endpoint,
    body: shape.buildInput(input, references.map(toDataUri)),
    timeoutMs: shape.timeoutMs ?? IMAGE_TIMEOUT_MS,
  };
}

// [\s\S] and not the dotall flag: the project targets an ES level without it.
const DATA_URI = /^data:([^;,]+)((?:;[^;,]+)*?);base64,([\s\S]+)$/;

/**
 * The picture out of fal's answer: `images[0]`, either inline (sync mode) or,
 * if fal chose to host it anyway, at a URL we copy at once (invariant 3).
 */
async function readImage(payload: unknown): Promise<ImagePayload> {
  const images =
    typeof payload === "object" && payload !== null
      ? (payload as { images?: unknown }).images
      : undefined;

  const first = Array.isArray(images) ? (images[0] as unknown) : undefined;

  if (typeof first !== "object" || first === null) {
    // A completed call with no picture in it: the shape a safety block takes on
    // the image APIs we know, and how the Google adapter reads it too.
    throw new ProviderError("refused", "the provider returned no image");
  }

  const url = (first as { url?: unknown }).url;
  const declared = (first as { content_type?: unknown }).content_type;

  if (typeof url !== "string" || url === "") {
    throw new ProviderError("invalid_answer", "the provider returned an image without an address");
  }

  const inline = DATA_URI.exec(url);

  if (inline) {
    const mimeType = inline[1] ?? "";

    if (!mimeType.startsWith("image/")) {
      throw new ProviderError("invalid_answer", "the provider returned something that is not an image", mimeType);
    }

    return { mimeType, base64: inline[3] ?? "" };
  }

  if (!/^https:\/\//.test(url)) {
    throw new ProviderError("invalid_answer", "the provider returned an address we do not fetch", url.slice(0, 40));
  }

  const file = await downloadFile(url);
  const mimeType =
    typeof declared === "string" && declared.startsWith("image/") ? declared : file.mimeType;

  if (!mimeType.startsWith("image/")) {
    throw new ProviderError("invalid_answer", "the provider returned something that is not an image", mimeType);
  }

  return { mimeType, base64: Buffer.from(file.bytes).toString("base64") };
}

export const falImageProvider: ImageGenerationProvider = {
  slug: PROVIDER_SLUG,

  async generateImage({ model, input }): Promise<ImageGenerationResult> {
    // Built — and refused, if it must be — before the key is even read: a
    // request that cannot be priced exactly never leaves the server.
    const request = buildRequest(model.slug, input);

    const answer = await runDirect({
      endpoint: request.endpoint,
      input: request.body,
      timeoutMs: request.timeoutMs,
    });

    return {
      image: await readImage(answer),
      // fal bills these per image, not per token: there is nothing to report,
      // and the real cost comes from the per-image price in lib/ai/pricing.ts.
      usage: { inputTokens: 0, outputTokens: 0 },
    };
  },
};

/** For the harness only. */
export const FAL_IMAGE_INTERNALS = { buildRequest, readImage, MODELS, IMAGE_TIMEOUT_MS, GPT_IMAGE_TIMEOUT_MS };
