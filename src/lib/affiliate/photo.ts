import "server-only";

import { createHash } from "node:crypto";

import { registerUploadedAsset } from "@/lib/assets/actions";
import { discardUnregisteredUpload } from "@/lib/assets/discard-upload";
import { sniffImageType, UPLOAD_IMAGE_TYPES } from "@/lib/assets/image-bytes";
import { storeThumbnail } from "@/lib/assets/thumbnail";
import { IMMUTABLE_CACHE_CONTROL } from "@/lib/assets/thumbnail-path";
import { uploadPath } from "@/lib/assets/upload-path";
import type { Entry } from "@/lib/social/entry";

import { readUpTo } from "./read-up-to";
import { photoAddress } from "./shop";

const MAX_BYTES = 10 * 1024 * 1024;
const TIMEOUT_MS = 10_000;

/**
 * Copies a listing's photo into the person's gallery, as if they had sent it. The path comes out
 * of the person, the product and the photo, so the same product again finds the copy it has.
 * Only the row in `assets` says a copy is ready: a file without one is left over, and is replaced.
 */
export async function copyPhoto(
  { supabase, userId }: Entry,
  product: { id: string; title: string; imageUrl: string | null },
): Promise<string | null> {
  const url = photoAddress(product.imageUrl);
  if (!url) return null;

  const hash = createHash("sha256").update(JSON.stringify([userId, product.id, url.pathname])).digest("hex");
  const name = hash.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, "$1-$2-$3-$4-$5");
  const paths = UPLOAD_IMAGE_TYPES.map((type) => uploadPath(userId, name, type));
  const findCopy = async () => supabase.from("assets").select("id").in("storage_path", paths).limit(1).maybeSingle();

  const ready = await findCopy();
  if (ready.data || ready.error) return ready.data?.id ?? null;

  const bytes = await download(url);
  const mimeType = bytes && sniffImageType(bytes);
  if (!mimeType) return null;

  const path = uploadPath(userId, name, mimeType);
  const send = (upsert: boolean) =>
    supabase.storage
      .from("assets")
      .upload(path, bytes, { contentType: mimeType, cacheControl: IMMUTABLE_CACHE_CONTROL, upsert });
  if ((await send(false)).error) {
    // Another click may have just finished it. What nobody registered is left over; what we could
    // not ask about is not.
    const finished = await findCopy();
    if (finished.data || finished.error) return finished.data?.id ?? null;
    if ((await send(true)).error) return null;
  }

  const size = await storeThumbnail(supabase, path, bytes);
  if (!size) {
    // It has the first bytes of a photo, and does not open.
    await discardUnregisteredUpload(supabase, userId, path);
    return null;
  }
  const registered = await registerUploadedAsset({
    storagePath: path,
    mimeType,
    byteSize: bytes.length,
    ...size,
    label: product.title,
  });
  // Refused because the other click wrote the row first: that copy is the one.
  return registered.ok ? registered.item.assetId : ((await findCopy()).data?.id ?? null);
}

async function download(url: URL): Promise<Buffer | null> {
  // Aborted, and never cancelled: inside Next, waiting for the cancel may hang (stored-head.ts).
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { cache: "no-store", redirect: "error", signal: controller.signal });
    return response.ok ? await readUpTo(MAX_BYTES, response.body) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}
