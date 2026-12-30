"use server";

import { randomBytes } from "node:crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import { loadAccount } from "@/lib/social/accounts";
import { enter, ownsClient } from "@/lib/social/entry";
import { originSchema, writeLinkCookie } from "@/lib/social/link-cookie";
import type {
  AffiliateAccountsResult,
  AffiliateUnlinkResult,
  ProductSearchResult,
  StartLinkResult,
  TakeProductResult,
} from "@/lib/social/types";

import { listAccounts, unlink } from "./accounts";
import { search, take } from "./products";
import { buildAuthorizeUrl, readShop } from "./shop";

const startSchema = z.object({ origin: originSchema, publishingAccountId: z.uuid() });
const unlinkSchema = z.object({ accountId: z.uuid() });
const takeSchema = z.object({ accountId: z.uuid(), ticket: z.string().min(1).max(10_000) });
const searchSchema = z.object({
  accountId: z.uuid(),
  query: z.string().max(200),
  sort: z.enum(["best-sellers", "highest-commission", "lowest-price"]),
  page: z.string().min(1).max(2000).optional(),
});

const NOT_FOUND = { ok: false, reason: "not-found" } as const;

/** The person's affiliate accounts, as we know them. It does not ask TikTok. */
export async function readAffiliateAccounts(): Promise<AffiliateAccountsResult> {
  const entry = await enter("affiliateAccounts");
  if (typeof entry === "string") return { ok: false, reason: entry };
  if (!readShop(entry.tiktok)) return { ok: false, reason: "unavailable" };

  const accounts = await listAccounts(entry);
  return accounts ? { ok: true, accounts } : { ok: false, reason: "failed" };
}

/** «Ligar» and «Ligar de novo», from a publishing account. Sends the person to TikTok. */
export async function startAffiliateLink(input: z.input<typeof startSchema>): Promise<StartLinkResult> {
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const { origin, publishingAccountId } = parsed.data;
  const entry = await enter("affiliateLink");
  if (typeof entry === "string") return { ok: false, reason: entry };
  const shop = readShop(entry.tiktok);
  if (!shop) return { ok: false, reason: "unavailable" };
  if (origin.screen === "flow" && !(await ownsClient(entry, origin.projectId, origin.flowId))) return NOT_FOUND;

  const { data: publishing, error } = await loadAccount(entry, publishingAccountId);
  if (error) return { ok: false, reason: "failed" };
  if (!publishing) return NOT_FOUND;
  if (publishing.status === "revoking") return { ok: false, reason: "revoking" };

  const state = randomBytes(32).toString("base64url");
  await writeLinkCookie(
    { state, userId: entry.userId, sessionId: entry.sessionId, origin, accountId: publishing.id },
    "affiliate",
  );
  redirect(buildAuthorizeUrl(shop, state));
}

/** «Desligar». It deletes here at once; TikTok offers no way to revoke it from our side. */
export async function unlinkAffiliateAccount(input: z.input<typeof unlinkSchema>): Promise<AffiliateUnlinkResult> {
  const parsed = unlinkSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("affiliateUnlink");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return unlink(entry, parsed.data.accountId);
}

/** Products to promote, twenty at a time. Only when the person asks: TikTok counts every search. */
export async function searchShopProducts(input: z.input<typeof searchSchema>): Promise<ProductSearchResult> {
  const parsed = searchSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("affiliateSearch");
  if (typeof entry === "string") return { ok: false, reason: entry };
  const shop = readShop(entry.tiktok);
  if (!shop) return { ok: false, reason: "unavailable" };

  return search(entry, shop, parsed.data);
}

/** «Usar produto», from a list of the last hour. It costs nothing. */
export async function takeShopProduct(input: z.input<typeof takeSchema>): Promise<TakeProductResult> {
  const parsed = takeSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("affiliateProduct");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return take(entry, parsed.data.accountId, parsed.data.ticket);
}
