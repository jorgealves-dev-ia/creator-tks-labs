import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isPlatformOwner } from "@/lib/system-map/owner";

import { takeAttempt } from "./attempts";
import { readTikTok } from "./tiktok";
import type { SocialRefusal } from "./types";

export type Entry = Exclude<Awaited<ReturnType<typeof enter>>, SocialRefusal>;

/**
 * The one way in, for every action and for the login callback: session, owner, server keys,
 * limit. An action is a public address and anyone may have an account, so whoever is not the
 * owner leaves here before a single write. docs/plano-tiktok-contas.md §6.3.
 */
export async function enter(action: Parameters<typeof takeAttempt>[2]) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return "signed-out" satisfies SocialRefusal;

  const { sub: userId, session_id: sessionId } = data.claims;
  if (!(await isPlatformOwner(supabase, userId))) return "not-allowed" satisfies SocialRefusal;

  const tiktok = readTikTok();
  if (!tiktok) return "unavailable" satisfies SocialRefusal;
  if (!(await takeAttempt(userId, tiktok.environment, action))) return "too-many" satisfies SocialRefusal;

  return { supabase, admin: createSupabaseAdminClient(), userId, sessionId, tiktok };
}

/** Is the client this person's, and the flow, when given, this client's? Read under RLS. */
export async function ownsClient({ supabase, userId }: Entry, projectId: string, flowId?: string): Promise<boolean> {
  const project = await supabase.from("projects").select("id").eq("id", projectId).eq("user_id", userId).maybeSingle();
  if (!project.data) return false;
  if (!flowId) return true;

  const flow = await supabase.from("workflows").select("id").eq("id", flowId).eq("project_id", projectId).maybeSingle();
  return flow.data !== null;
}
