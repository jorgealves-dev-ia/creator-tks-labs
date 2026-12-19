"use server";

import { readCommercialPreview } from "@/lib/generation/canvas-generate";

/** Auth, owner check, validation and character resolution all run on the server. */
export async function previewCommercialPrompt(input: unknown) {
  try {
    return await readCommercialPreview(input);
  } catch {
    return { ok: false as const };
  }
}
