import { extensionFor, sniffImageType, SNIFF_BYTES } from "@/lib/assets/image-bytes";
import { MAX_CANONICAL_BYTES } from "@/lib/entities/upload-character-image";

export type PreparedImage = { ok: true; file: File } | { ok: false; reason: "invalid" | "too_large" };

/**
 * A character image as the browser picked it, made safe to upload: the type is
 * read from the bytes, never from the name — marketplace images are often saved
 * under the wrong extension —, and a file the browser cannot decode is refused
 * before it reaches Storage. Shared by the photo step and the looks editor.
 */
export async function prepareImageFile(file: File): Promise<PreparedImage> {
  if (file.size < 1) return { ok: false, reason: "invalid" };
  if (file.size > MAX_CANONICAL_BYTES) return { ok: false, reason: "too_large" };
  const type = sniffImageType(new Uint8Array(await file.slice(0, SNIFF_BYTES).arrayBuffer()));
  if (!type) return { ok: false, reason: "invalid" };
  const photo = new File([file], "photo." + extensionFor(type), { type });
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(photo).catch(() => null);
    if (!bitmap) return { ok: false, reason: "invalid" };
    bitmap.close();
  }
  return { ok: true, file: photo };
}
