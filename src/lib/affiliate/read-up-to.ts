/** A whole body, or `null` past the limit, before any work is done on it. */
export async function readUpTo(limit: number, body: ReadableStream<Uint8Array> | null): Promise<Buffer | null> {
  const reader = body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (let part = await reader?.read(); part?.value; part = await reader?.read()) {
    size += part.value.length;
    if (size > limit) return null;
    chunks.push(part.value);
  }
  return Buffer.concat(chunks);
}
