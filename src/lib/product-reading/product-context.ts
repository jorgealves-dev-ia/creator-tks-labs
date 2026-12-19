/** P6.1. Only visible fields, never a file name or a guessed category. */
export function productContext(name: string, description: string) {
  const title = name.trim();
  const details = description.trim();
  const status = title ? (details ? "both" : "name") : (details ? "description" : "empty");
  const words = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const label = words(title);
  // Ignore case and punctuation but preserve numbers, accents and word boundaries.
  const repeated = !!label && (" " + words(details) + " ").includes(" " + label + " ");
  return { title, details, status, repeated } as const;
}
