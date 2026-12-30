import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { once } from "node:events";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";

import { z } from "zod";

import { call, forLog, type TikTok } from "@/lib/social/tiktok";
import type { ProductSearchResult, ProductSort, ShopProduct } from "@/lib/social/types";

/**
 * Every call to TikTok Shop, whose app is not the one that publishes: other keys, other
 * addresses and a signature on each call. docs/plano-tiktok-produtos.md.
 */

export type Shop = {
  authorizeUrl: string;
  authUrl: string;
  apiUrl: string;
  appKey: string;
  appSecret: string;
};

/** The access the product search needs. The others matter only to whatever comes to use them. */
export const SEARCH_SCOPE = "creator.affiliate_collaboration.read";
const PROFILE_PATH = "/affiliate_creator/202508/profiles";
const SEARCH_PATH = "/affiliate_creator/202405/open_collaborations/products/search";

/** `readTikTok` has already decided between production and this machine's simulator. */
export function readShop(tiktok: TikTok): Shop | null {
  const { TIKTOK_SHOP_APP_KEY: appKey, TIKTOK_SHOP_APP_SECRET: appSecret } = process.env;
  if (!appKey || !appSecret) return null;

  const simulator = tiktok.environment === "simulated" ? tiktok.apiUrl : null;
  return {
    appKey,
    appSecret,
    authorizeUrl: `${simulator ?? "https://shop.tiktok.com"}/alliance/creator/auth`,
    authUrl: simulator ?? "https://auth.tiktok-shops.com",
    apiUrl: simulator ?? "https://open-api.tiktokglobalshop.com",
  };
}

/** The way back is written in TikTok's panel, one for the whole app: it does not go here. */
export function buildAuthorizeUrl(shop: Shop, state: string): string {
  return `${shop.authorizeUrl}?${new URLSearchParams({ app_key: shop.appKey, state })}`;
}

const tokensSchema = z.object({
  access_token: z.string().min(1),
  /** The moment it expires, in seconds, and not how long it lasts. */
  access_token_expire_in: z.number().positive(),
  refresh_token: z.string().min(1),
  refresh_token_expire_in: z.number().positive(),
  open_id: z.string().min(1),
  /** A creator. A store's token does not open the creator's calls. */
  user_type: z.literal(1),
  /** The person may leave some out: each use checks the one it needs. */
  granted_scopes: z.array(z.string()),
});

export type ShopTokens = z.infer<typeof tokensSchema>;

/** The code expired or was used, or the keys are not of this app: TikTok does not tell which. */
const CODE_REFUSED = 36004004;

/** `null` is silence, or any answer that is not clearly one of the other two. */
export async function requestTokens(shop: Shop, code: string): Promise<ShopTokens | "refused" | null> {
  const answer = await askWithSecret(shop, "/api/v2/token/get", { auth_code: code, grant_type: "authorized_code" });
  if (answer?.code === CODE_REFUSED) return "refused";
  return answer?.code === 0 ? (tokensSchema.safeParse(answer.data).data ?? null) : null;
}

/** Each field on its own: one that is missing or odd does not take the other with it. */
const profileSchema = z.object({
  username: z
    .string()
    .min(1)
    .transform((name) => name.replace(/^@/, ""))
    .nullable()
    .catch(null),
  permissions: z.array(z.string()).nullable().catch(null),
});

export type ShopProfile = z.infer<typeof profileSchema>;

/** The access was taken back, or the token was never good. Only this asks for a new login. */
const LOGIN_GONE = 105001;
/** Too many calls, an error of theirs, or a slow answer: nothing about the login. */
const PASSING = [36009002, 36009003, 36009007];

/**
 * New tokens for the old ones, which stop working. `refused` is certain; `unclear` is a no that
 * TikTok does not explain, and `null` is silence.
 */
export async function renewTokens(shop: Shop, refreshToken: string): Promise<ShopTokens | "refused" | "unclear" | null> {
  const params = { refresh_token: refreshToken, grant_type: "refresh_token" };
  const answer = await askWithSecret(shop, "/api/v2/token/refresh", params);
  if (!answer || PASSING.includes(answer.code)) return null;
  if (answer.code === LOGIN_GONE) return "refused";
  return (answer.code === 0 && tokensSchema.safeParse(answer.data).data) || "unclear";
}

/** No region to sell in, or the shop is not open to this creator. */
const NOT_RELEASED = [16015006, 16015007, 16504002];

/** `null`: no answer that says anything about the account. */
export async function readProfile(shop: Shop, accessToken: string): Promise<ShopProfile | null> {
  const { answer } = await ask(shop, PROFILE_PATH, accessToken);
  if (!answer) return null;
  if (NOT_RELEASED.includes(answer.code)) return { username: null, permissions: [] };
  return answer.code === 0 ? (profileSchema.safeParse(answer.data).data ?? null) : null;
}

const SORTS = {
  "best-sellers": { sort_field: "units_sold", sort_order: "DESC" },
  "highest-commission": { sort_field: "commission", sort_order: "DESC" },
  "lowest-price": { sort_field: "product_sales_price", sort_order: "ASC" },
} satisfies Record<ProductSort, object>;

/** Seller's text: one line, and nothing that does not show. */
const line = z
  .string()
  .transform((text) => text.replace(/[\p{C}\s]+/gu, " ").trim())
  .pipe(z.string().min(1));
const count = z.int().nonnegative();
/** «59.9» is 5990. Empty, zero or another currency: TikTok is not saying. */
const cents = z
  .string()
  .regex(/^\d{1,9}(\.\d+)?$/)
  .transform((amount) => Math.round(Number(amount) * 100))
  .pipe(z.int().positive());
const currency = z.literal("BRL");

/** Only TikTok's image servers, by the name already taken out of the address. */
export function photoAddress(address: string | null): URL | null {
  if (!address || !URL.canParse(address)) return null;
  const url = new URL(address);
  const plain = url.protocol === "https:" && !url.port && !url.username && !url.password;
  return plain && url.hostname.endsWith(".ibyteimg.com") ? url : null;
}

/** As much as can be read, each field on its own. Without a number or a name it is not a product. */
const productSchema = z
  .object({
    id: z.string().regex(/^\d{1,25}$/),
    title: line,
    shop: z.object({ name: line }).nullable().catch(null),
    main_image_url: z.string().refine(photoAddress).nullable().catch(null),
    original_price: z.object({ currency, minimum_amount: cents, maximum_amount: cents }).nullable().catch(null),
    commission: z
      .object({
        rate: count.positive().nullable().catch(null),
        amount: cents.nullable().catch(null),
        currency: currency.nullable().catch(null),
      })
      .nullable()
      .catch(null),
    units_sold: count.nullable().catch(null),
  })
  .transform(
    (product): Omit<ShopProduct, "ticket"> => ({
      id: product.id,
      title: product.title,
      shopName: product.shop?.name ?? null,
      imageUrl: product.main_image_url,
      price: product.original_price && {
        minCents: product.original_price.minimum_amount,
        maxCents: product.original_price.maximum_amount,
      },
      commissionBps: product.commission?.rate ?? null,
      commissionCents: product.commission?.currency ? product.commission.amount : null,
      unitsSold: product.units_sold,
    }),
  );

const searchSchema = z.object({
  products: z.array(z.unknown()).nullish(),
  next_page_token: z.string().min(1).nullable().catch(null),
});

export type ProductQuery = { query: string; sort: ProductSort; page?: string };
type Found = { ok: true; products: Omit<ShopProduct, "ticket">[]; nextPage: string | null };

export async function searchProducts(
  shop: Shop,
  accessToken: string,
  { query, sort, page }: ProductQuery,
): Promise<Found | Extract<ProductSearchResult, { ok: false }>> {
  // TikTok takes up to twenty words of 255 bytes, and the name has to match all of them. `stream`
  // leaves out a letter that was cut in half.
  const cut = (word: string) => new TextDecoder().decode(Buffer.from(word).subarray(0, 255), { stream: true });
  const words = query.split(/\s+/).filter(Boolean).slice(0, 20).map(cut);
  const { answer, status, retryAfter } = await ask(
    shop,
    SEARCH_PATH,
    accessToken,
    { page_size: "20", ...SORTS[sort], ...(page && { page_token: page }) },
    words.length ? { title_keywords: words } : {},
  );

  if (status === 429 || answer?.code === 36009002) {
    return { ok: false, reason: "slow-down", seconds: count.positive().safeParse(Number(retryAfter)).data ?? null };
  }
  if (answer?.code === LOGIN_GONE) return { ok: false, reason: "needs-login" };
  if (answer?.code === 105005) return { ok: false, reason: "missing-permission" };
  if (answer && NOT_RELEASED.includes(answer.code)) return { ok: false, reason: "not-released" };

  const found = answer?.code === 0 ? searchSchema.safeParse(answer.data).data : null;
  const listed = found?.products ?? [];
  const products = listed.flatMap((product) => productSchema.safeParse(product).data ?? []);
  // A list we can no longer read is not «nothing found».
  if (!found || (listed.length > 0 && products.length === 0)) return { ok: false, reason: "no-answer" };
  return { ok: true, products, nextPage: found.next_page_token };
}

/** One signed call. With a `body` it is a POST, and the text that is signed is the one that goes. */
async function ask(
  shop: Shop,
  path: string,
  accessToken: string,
  extra: Record<string, string> = {},
  body?: object,
) {
  const text = body && JSON.stringify(body);
  const params = { ...extra, app_key: shop.appKey, timestamp: String(Math.floor(Date.now() / 1000)) };
  const query = new URLSearchParams({ ...params, sign: sign(shop.appSecret, path, params, text) });
  const reply = await call(shop, `${path}?${query}`, {
    method: text ? "POST" : "GET",
    headers: { "Content-Type": "application/json", "x-tts-access-token": accessToken },
    body: text,
  });
  return { answer: readAnswer(path, reply?.body), status: reply?.status, retryAfter: reply?.retryAfter };
}

/** https://partner.tiktokshop.com/docv2/page/sign-your-api-request */
export function sign(secret: string, path: string, params: Record<string, string>, body = ""): string {
  const text = Object.keys(params)
    .sort()
    .map((name) => name + params[name])
    .join("");
  return createHmac("sha256", secret).update(secret + path + text + body + secret).digest("hex");
}

/** Notices have a signature of their own, over the exact bytes that came. */
export function isFromShop({ appKey, appSecret }: Shop, body: Buffer, signature: string | null): boolean {
  const expected = createHmac("sha256", appSecret).update(appKey).update(body).digest();
  const given = Buffer.from(signature ?? "", "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * The calls that TikTok only takes with the app's secret in the address. Next writes the address
 * of every `fetch` in its traces, so these go around it: one attempt, no redirects.
 */
async function askWithSecret(shop: Shop, path: string, params: Record<string, string>) {
  try {
    const query = new URLSearchParams({ app_key: shop.appKey, app_secret: shop.appSecret, ...params });
    const url = new URL(`${shop.authUrl}${path}?${query}`);
    // Only this machine's simulator is not https.
    const request = (url.protocol === "http:" ? http : https).get(url, { signal: AbortSignal.timeout(10_000) });
    // It may still fail once the answer has begun, when nobody else is listening.
    request.on("error", () => {});
    const [response]: IncomingMessage[] = await once(request, "response");

    let text = "";
    for await (const chunk of response.setEncoding("utf8")) {
      text += chunk;
      if (text.length > 64 * 1024) throw new Error("Answer too long");
    }
    return readAnswer(path, JSON.parse(text));
  } catch {
    // Never the error itself: it may carry the address.
    console.error("TikTok Shop did not answer", path);
    return null;
  }
}

/** A refusal comes without `data`, or with it null. */
const answerSchema = z.object({
  code: z.number(),
  request_id: z.string().optional().catch(undefined),
  data: z.unknown().optional(),
});

/** The shop puts its refusals in `code`, often with HTTP 200. */
function readAnswer(path: string, body: unknown) {
  const answer = answerSchema.safeParse(body).data ?? null;
  if (answer && answer.code !== 0) {
    console.error("TikTok Shop refused", path, answer.code, forLog(answer.request_id));
  }
  return answer;
}
