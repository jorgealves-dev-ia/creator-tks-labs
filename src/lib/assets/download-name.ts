/**
 * The name a downloaded file gets — T1f, 16/12/2026.
 *
 * Until then the «Baixar» of the Result card named every file `.png`, whatever
 * it was: the 38 videos and 7 WebP pictures in the bank would all have left the
 * app with the wrong extension, and a video named `.png` does not open.
 *
 * The rule for the name is the owner's rule for every file the system makes:
 * short (up to 30 letters), lowercase, no accents, words joined by hyphens. The
 * extension comes from what the file IS (its mime type), never from a guess.
 *
 * Pure on purpose: the server action calls it, and the harness proves it.
 */

export const DOWNLOAD_NAME_MAX = 30;

const EXTENSIONS: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
};

/** The extension for a mime type; the subtype itself when it is a plain word. */
export function extensionFor(mimeType: string): string {
  const mime = mimeType.trim().toLowerCase().split(";")[0] ?? "";
  const known = EXTENSIONS[mime];

  if (known) return known;

  const subtype = mime.split("/")[1] ?? "";

  return /^[a-z0-9]{2,5}$/.test(subtype) ? subtype : "bin";
}

/** What to call a file with no usable label, by what it is. */
function fallbackFor(mimeType: string): string {
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";

  return "imagem";
}

/** `Blusa Azul-marinho, de manga bufante!` → `blusa-azul-marinho-de-manga`. */
export function slugForFile(label: string): string {
  const slug = label
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (slug.length <= DOWNLOAD_NAME_MAX) return slug;

  // Cut at a word when one ends close enough; a word cut in half reads worse
  // than a name a little shorter.
  const cut = slug.slice(0, DOWNLOAD_NAME_MAX);
  const lastHyphen = cut.lastIndexOf("-");

  return (lastHyphen >= 12 ? cut.slice(0, lastHyphen) : cut).replace(/-+$/g, "");
}

export function downloadFileName(label: string | null, mimeType: string): string {
  const name = slugForFile(label ?? "") || fallbackFor(mimeType.toLowerCase());

  return `${name}.${extensionFor(mimeType)}`;
}
