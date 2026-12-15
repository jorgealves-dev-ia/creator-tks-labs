"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  deleteSavedStyle,
  publishStyle,
  readLibrary,
  saveStyleFromVideo,
  type SaveStyleResult,
  type StyleLibrary,
} from "@/lib/styles/library";
import { isPlatformOwner } from "@/lib/system-map/owner";

/**
 * As portas da biblioteca de estilos. Só autenticam e chamam: a regra mora em
 * `library.ts`, e o que cada conta pode fazer, no banco (RLS e
 * `set_style_published`). 0 ⚡ em todas.
 */

async function session() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;

  return { supabase, userId };
}

export async function loadStyleLibrary(): Promise<StyleLibrary | null> {
  const { supabase, userId } = await session();

  if (!userId) return null;

  return readLibrary(supabase, userId, await isPlatformOwner(supabase, userId));
}

export async function saveVideoAsStyle(input: unknown): Promise<SaveStyleResult> {
  const { supabase, userId } = await session();

  if (!userId) return { ok: false, reason: "not_found" };

  return saveStyleFromVideo(supabase, userId, input);
}

export async function setSavedStylePublished(input: unknown): Promise<boolean> {
  const { supabase, userId } = await session();

  if (!userId) return false;

  return publishStyle(supabase, input);
}

export async function removeSavedStyle(input: unknown): Promise<boolean> {
  const { supabase, userId } = await session();

  if (!userId) return false;

  return deleteSavedStyle(supabase, userId, input);
}
