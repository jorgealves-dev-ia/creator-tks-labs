"use server";

import { redirect } from "next/navigation";

import { timedGenerations, type TimedGeneration } from "@/lib/generation/timing";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Enough to have a few of each model without reading a whole history. */
const ROWS = 200;

/** The times of this account's latest generations. RLS already limits it to them. */
export async function listGenerationTimes(): Promise<TimedGeneration[]> {
  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();

  if (!claims?.claims) {
    redirect("/login");
  }

  const { data } = await supabase
    .from("generations")
    .select("media_kind, model_id, created_at, completed_at, params")
    .eq("status", "succeeded")
    .order("created_at", { ascending: false })
    .limit(ROWS);

  return timedGenerations(data ?? []);
}
