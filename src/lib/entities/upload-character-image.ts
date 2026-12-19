import { storeThumbnailInBrowser } from "@/lib/assets/thumbnail-client";
import { IMMUTABLE_CACHE_CONTROL } from "@/lib/assets/thumbnail-path";
import type { ImagemCanonicaSlot } from "@/lib/character-sheet/dictionary";
import {
  attachCanonicalImage,
  type AttachImageResult,
  type VisualImageRole,
} from "@/lib/entities/image-actions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export const MAX_CANONICAL_BYTES = 10 * 1024 * 1024;

/** One storage path for the wizard and the editor. Both save the asset id in the draft. */
export async function uploadCharacterImage(
  entityId: string,
  slot: ImagemCanonicaSlot | VisualImageRole,
  file: File,
): Promise<AttachImageResult> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;

  if (!userId) return { ok: false, reason: "error" };

  // The first folder segment is the owner — the convention the bucket
  // policies of 20260807140500 rely on.
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const storagePath = `${userId}/entities/${entityId}/${slot}-${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("assets")
    .upload(storagePath, file, { contentType: file.type, cacheControl: IMMUTABLE_CACHE_CONTROL });

  if (uploadError) return { ok: false, reason: "error" };

  // The EXIF-corrected dimensions from the thumbnail avoid a second decode.
  const size = (await storeThumbnailInBrowser(storagePath, file)) ?? (await readDimensions(file));

  return attachCanonicalImage({
    entityId,
    slot,
    storagePath,
    mimeType: file.type,
    byteSize: file.size,
    width: size?.width ?? null,
    height: size?.height ?? null,
  });
}

/**
 * The stored dimensions come from the file itself. Best effort: a format the
 * browser cannot decode simply leaves the columns null rather than failing an
 * upload over metadata.
 */
async function readDimensions(file: File): Promise<{ width: number; height: number } | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return null;
  }
}
