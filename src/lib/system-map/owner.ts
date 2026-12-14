import type { createSupabaseServerClient } from "@/lib/supabase/server";

type ServerClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

/**
 * Is this account an owner of the platform — allowed into the backstage screens
 * (the system map; later the model panel)?
 *
 * Answered by `platform_owners` under RLS: a user can read only their own row, so
 * the question needs no service role and reveals nobody else. Any error reads as
 * "no" — a backstage screen that fails closed costs a click, one that fails open
 * shows money paths to whoever asked.
 */
export async function isPlatformOwner(supabase: ServerClient, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("platform_owners")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  return !error && data !== null;
}
