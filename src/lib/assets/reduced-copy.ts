import "server-only";

import { openImage } from "@/lib/assets/open-image";
import type { ImagePayload } from "@/lib/providers/types";

/**
 * A smaller copy of a stored image, for a model that only has to RECOGNISE what
 * is in it. The gallery holds pictures of several megabytes; a request that
 * carries three of them inside its body is slow to leave and gains nothing.
 *
 * On any failure the image goes as it came: heavier still beats missing.
 */
export async function reducedCopy(
  image: ImagePayload,
  { longEdge, quality }: { longEdge: number; quality: number },
): Promise<ImagePayload> {
  try {
    const bytes = await openImage(Buffer.from(image.base64, "base64"))
      .rotate()
      .resize({ width: longEdge, height: longEdge, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality })
      .toBuffer();

    return { mimeType: "image/jpeg", base64: bytes.toString("base64") };
  } catch {
    return image;
  }
}
