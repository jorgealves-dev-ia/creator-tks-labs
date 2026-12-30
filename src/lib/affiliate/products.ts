import "server-only";

import { z } from "zod";

import { PRODUCT_NAME_MAX } from "@/lib/product-reading/limits";
import type { Entry } from "@/lib/social/entry";
import { seal, unseal } from "@/lib/social/seal";
import type { ProductSearchResult, TakeProductResult } from "@/lib/social/types";

import { openAccount } from "./accounts";
import { copyPhoto } from "./photo";
import { searchProducts, type ProductQuery, type Shop } from "./shop";

/** The product list and what comes out of it. docs/plano-tiktok-produtos.md. */

const HOUR_MS = 3600_000;

/** What the browser brings back is this, sealed, and never an address or a name of its own. */
const ticketSchema = z.object({
  id: z.string(),
  title: z.string(),
  shopName: z.string().nullable(),
  imageUrl: z.string().nullable(),
  expiresAt: z.number(),
});

/**
 * The same key as the tokens, under a purpose of its own. When other people come in, or the key
 * is changed, tickets get a derived key.
 */
const ticketFor = ({ userId, tiktok }: Entry, accountId: string) =>
  ["affiliate-product", tiktok.environment, userId, accountId] as const;

function openTicket(entry: Entry, accountId: string, ticket: string) {
  const text = unseal(ticket, ticketFor(entry, accountId));
  const product = text ? ticketSchema.parse(JSON.parse(text)) : null;
  return product && product.expiresAt > Date.now() ? product : null;
}

export async function search(
  entry: Entry,
  shop: Shop,
  { accountId, ...query }: ProductQuery & { accountId: string },
): Promise<ProductSearchResult> {
  const account = await openAccount(entry, shop, accountId);
  if (typeof account === "string") return { ok: false, reason: account };

  const [found] = await Promise.all([
    searchProducts(shop, account.accessToken, query),
    // The first page is the window opening.
    query.page ? null : account.refreshProfile(),
  ]);
  if (!found.ok) return found.reason === "needs-login" ? { ok: false, reason: await account.lost() } : found;

  const expiresAt = Date.now() + HOUR_MS;
  const purpose = ticketFor(entry, accountId);
  return {
    ...found,
    products: found.products.map((product) => {
      const { id, title, shopName, imageUrl } = product;
      return { ...product, ticket: seal(JSON.stringify({ id, title, shopName, imageUrl, expiresAt }), purpose) };
    }),
  };
}

/** «Usar produto»: what the card keeps, with the photo already in the person's gallery. */
export async function take(entry: Entry, accountId: string, ticket: string): Promise<TakeProductResult> {
  const product = openTicket(entry, accountId, ticket);
  if (!product) return { ok: false, reason: "expired" };

  const { id, shopName } = product;
  const title = cutToName(product.title);
  const assetId = await copyPhoto(entry, { ...product, title });
  return assetId ? { ok: true, product: { id, title, shopName, assetId } } : { ok: false, reason: "photo-failed" };
}

/** The card's Nome has a ceiling: cut after the last whole word, if there is one. */
function cutToName(title: string): string {
  if (title.length <= PRODUCT_NAME_MAX) return title;
  const cut = title.slice(0, PRODUCT_NAME_MAX + 1);
  const end = cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : PRODUCT_NAME_MAX;
  // An emoji is two units long: half of one is dropped.
  return cut.slice(0, end).replace(/\p{Cs}$/u, "").trim();
}
