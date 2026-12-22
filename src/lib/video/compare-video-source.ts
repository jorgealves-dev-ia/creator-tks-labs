"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { clipPath } from "./motion-control-model";

// Resolve against the result's own history, even if the Canvas has since been rewired.
export async function comparisonSources(assetId: string) {
  const id = z.uuid().parse(assetId);
  const db = await createSupabaseServerClient();
  const user = (await db.auth.getClaims()).data?.claims.sub;
  if (!user) throw Error("session");
  const { data: current, error } = await db
    .from("generations")
    .select("workflow_id,project_id,created_at,params")
    .eq("user_id", user)
    .eq("media_kind", "video")
    .eq("status", "succeeded")
    .eq("result_asset_id", id)
    .maybeSingle();
  if (error) throw error;
  let previousId: string | null = null;
  if (current?.project_id) {
    const query = db
      .from("generations")
      .select("result_asset_id")
      .eq("user_id", user)
      .eq("project_id", current.project_id)
      .eq("status", "succeeded")
      .eq("media_kind", "video")
      .lt("created_at", current.created_at)
      .not("result_asset_id", "is", null)
      .neq("result_asset_id", id)
      .order("created_at", { ascending: false })
      .limit(1);
    const prev = await (current.workflow_id
      ? query.eq("workflow_id", current.workflow_id)
      : query.is("workflow_id", null));
    if (prev.error) throw prev.error;
    previousId = prev.data[0]?.result_asset_id ?? null;
  }
  const { data: assets, error: assetError } = await db
    .from("assets")
    .select("id,storage_path")
    .eq("user_id", user)
    .eq("kind", "video")
    .in("id", previousId ? [id, previousId] : [id]);
  if (assetError) throw assetError;
  if (!assets?.some((asset) => asset.id === id)) throw Error("missing");
  const clip = z.object({ motion_clip_id: z.uuid() }).safeParse(current?.params);
  const paths = assets.map((a) => a.storage_path).filter((path) => path.startsWith(user + "/"));
  const referencePath = clip.success ? clipPath(user, clip.data.motion_clip_id) : null;
  if (referencePath) paths.push(referencePath);
  if (!paths.length) throw Error("missing");
  const { data } = await db.storage.from("assets").createSignedUrls(paths, 3600);
  const signed = (path?: string | null) =>
    path ? (data?.find((row) => row.path === path)?.signedUrl ?? null) : null;
  const result = signed(assets?.find((a) => a.id === id)?.storage_path);
  if (!result) throw Error("missing");
  return {
    result,
    previous: signed(assets?.find((a) => a.id === previousId)?.storage_path),
    reference: signed(referencePath),
  };
}
