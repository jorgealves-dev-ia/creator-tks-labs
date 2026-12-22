"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { clipPath, savedSchema, type SavedMotion } from "./motion-control-model";

// O bucket privado já limita a sessão ao prefixo do usuário. O Canvas
// persiste só o id do trecho e uma cópia da ficha, nunca a URL assinada.
async function session() {
  const client = await createSupabaseServerClient();
  const uid = (await client.auth.getClaims()).data?.claims.sub;
  if (!uid) throw Error("Sessão expirada");
  return { uid, bucket: client.storage.from("assets"), folder: uid + "/modelos-movimento" };
}

export async function motionPreviewUrl(id: string) {
  const { uid, bucket } = await session();
  return (await bucket.createSignedUrl(clipPath(uid, id), 3600)).data?.signedUrl ?? null;
}

export async function storeMotion(input: SavedMotion) {
  const item = savedSchema.parse(input);
  const { uid, bucket, folder } = await session();
  if (!(await bucket.exists(clipPath(uid, item.clipId))).data) return false;
  const { error } = await bucket.upload(folder + "/" + item.id + ".json", JSON.stringify(item), {
    contentType: "application/json",
    cacheControl: "0",
    upsert: true,
  });
  return error == null;
}

export async function forgetMotion(id: string) {
  const { bucket, folder } = await session();
  return !(await bucket.remove([folder + "/" + z.uuid().parse(id) + ".json"])).error;
}

export async function listMotions() {
  const { bucket, folder } = await session();
  const items: SavedMotion[] = [];
  for (let offset = 0; ; offset += 20) {
    const { data, error } = await bucket.list(folder, {
      limit: 20,
      offset,
      sortBy: { column: "created_at", order: "desc" },
    });
    if (error) throw error;
    const rows = await Promise.all(
      data.map(async (file) => {
        if (
          !file.name.endsWith(".json") ||
          !z.uuid().safeParse(file.name.slice(0, -5)).success ||
          (file.metadata?.size ?? 0) > 16000
        )
          return;
        const result = await bucket.download(folder + "/" + file.name);
        if (result.error) throw result.error;
        const parsed = savedSchema.safeParse(
          await result.data
            .text()
            .then((text) => JSON.parse(text))
            .catch(() => null),
        );
        if (parsed.success && parsed.data.id + ".json" === file.name) return parsed.data;
      }),
    );
    for (const row of rows) if (row) items.push(row);
    if (data.length < 20) return items;
  }
}
