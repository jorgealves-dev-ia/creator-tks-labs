import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isPlatformOwner } from "@/lib/system-map/owner";

import { takeAttempt } from "./attempts";
import { readTikTok } from "./tiktok";
import type { SocialRefusal } from "./types";

export type Entry = Exclude<Awaited<ReturnType<typeof enter>>, SocialRefusal>;

/** Who is asking, by the session the browser carries. */
export async function readSession() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? { supabase, userId: data.claims.sub, sessionId: data.claims.session_id } : null;
}

/**
 * The one way in, for every action and for the login callback: session, owner, server keys,
 * limit. An action is a public address and anyone may have an account, so whoever is not the
 * owner leaves here before a single write. docs/plano-tiktok-contas.md §6.3.
 */
export async function enter(action: Parameters<typeof takeAttempt>[2]) {
  const session = await readSession();
  if (!session) return "signed-out" satisfies SocialRefusal;

  const { supabase, userId, sessionId } = session;
  if (!(await isPlatformOwner(supabase, userId))) return "not-allowed" satisfies SocialRefusal;

  const tiktok = readTikTok();
  if (!tiktok) return "unavailable" satisfies SocialRefusal;
  if (!(await takeAttempt(userId, tiktok.environment, action))) return "too-many" satisfies SocialRefusal;

  return {
    supabase,
    admin: createSupabaseAdminClient(),
    userId,
    sessionId,
    tiktok,
  };
}

/** Is the flow of this project, and are both this person's? RLS hides the project of anyone else. */
export async function ownsClient({ supabase, userId }: Entry, projectId: string, flowId: string): Promise<boolean> {
  const { data } = await supabase
    .from("workflows")
    .select("id, projects!inner (id)")
    .match({ id: flowId, project_id: projectId, user_id: userId })
    .maybeSingle();
  return data !== null;
}
