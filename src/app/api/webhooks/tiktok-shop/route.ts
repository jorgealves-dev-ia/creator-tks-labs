import { z } from "zod";

import { dropTokensCutAt } from "@/lib/affiliate/accounts";
import { readUpTo } from "@/lib/affiliate/read-up-to";
import { isFromShop, readShop } from "@/lib/affiliate/shop";
import { readTikTok } from "@/lib/social/tiktok";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * TikTok Shop's notices. The only one that matters here is 20: a creator removed our access.
 * TikTok repeats a notice until it gets a 200. docs/plano-tiktok-produtos.md.
 */

const MAX_BYTES = 64 * 1024;
const ACCESS_REMOVED = 20;

const noticeSchema = z.object({ type: z.number() });
const removalSchema = z.object({
  creator_open_id: z.string().min(1),
  /** In seconds: a number in TikTok's example, text in its table. */
  data: z.object({ cancel_time: z.coerce.number().int().positive() }),
});

export async function POST(request: Request) {
  const tiktok = readTikTok();
  const shop = tiktok && readShop(tiktok);
  if (!shop) return reply(503);

  const body = await readUpTo(MAX_BYTES, request.body);
  if (!body) return reply(413);
  if (!isFromShop(shop, body, request.headers.get("authorization"))) return reply(401);

  let notice: unknown;
  try {
    notice = JSON.parse(body.toString("utf8"));
  } catch {
    return reply(400);
  }
  if (noticeSchema.safeParse(notice).data?.type !== ACCESS_REMOVED) return reply(200);

  const removal = removalSchema.safeParse(notice).data;
  // An hour still to come would also take the logins made until then.
  if (!removal || removal.data.cancel_time > Date.now() / 1000) {
    console.error("TikTok Shop removal notice without a usable hour");
    return reply(400);
  }

  const { creator_open_id: creatorId, data } = removal;
  const done = await dropTokensCutAt(createSupabaseAdminClient(), tiktok.environment, creatorId, data.cancel_time);
  return reply(done ? 200 : 500);
}

const reply = (status: number) => new Response(null, { status });
