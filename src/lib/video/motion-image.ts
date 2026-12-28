import "server-only";

import { openImage } from "@/lib/assets/open-image";
import type { ImagePayload } from "@/lib/providers/types";
import type { MotionModel } from "@/lib/video/motion-models";

const LONG_EDGE = 1920;

/**
 * The starting image as the chosen motion model takes it, or `null` when it does
 * not fit — refused before the translation and the balance.
 *
 * Runs AFTER the crop: a picture that is large enough whole may be too narrow
 * once it is cut to 9:16. It only re-encodes for a model that states a limit;
 * for the others the bytes go exactly as they came.
 */
export async function motionImage(
  image: ImagePayload,
  model: Pick<MotionModel, "minImageSide" | "maxImageBytes">,
): Promise<ImagePayload | null> {
  try {
    const bytes = Buffer.from(image.base64, "base64");
    const meta = await openImage(bytes).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const ratio = width / height;

    // Side and ratio are symmetric (0.4 is 1/2.5), so a sideways EXIF changes neither.
    if (Math.min(width, height) < model.minImageSide || ratio < 0.4 || ratio > 2.5) return null;

    const plain = image.mimeType === "image/jpeg" || image.mimeType === "image/png";

    if (model.maxImageBytes === undefined || (plain && bytes.length <= model.maxImageBytes)) return image;

    for (const quality of [92, 82, 70]) {
      const smaller = await openImage(bytes)
        .rotate()
        .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality })
        .toBuffer({ resolveWithObject: true });

      if (Math.min(smaller.info.width, smaller.info.height) < model.minImageSide) return null;
      if (smaller.data.length <= model.maxImageBytes) {
        return { mimeType: "image/jpeg", base64: smaller.data.toString("base64") };
      }
    }

    return null;
  } catch {
    return null;
  }
}
