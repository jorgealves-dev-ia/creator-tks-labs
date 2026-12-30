import "server-only";

import { randomUUID } from "node:crypto";

import type { Entry } from "@/lib/social/entry";
import { seal, unseal, type SocialEnvironment } from "@/lib/social/seal";
import type { AffiliateAccount, AffiliateUnlinkResult, LinkOutcome } from "@/lib/social/types";
import type { Tables } from "@/lib/supabase/database.types";

import { readProfile, renewTokens, requestTokens, SEARCH_SCOPE, type Shop, type ShopTokens } from "./shop";

/** Linking, listing and unlinking the affiliate account. docs/plano-tiktok-produtos.md. */

const PROMOTE = "ADD_AFFILIATE_PERMISSION";

const DAY_MS = 24 * 3600_000;
const RENEWAL_LOCK_MS = 30_000;

const fromNow = (ms: number) => new Date(Date.now() + ms).toISOString();
const instant = (seconds: number) => new Date(seconds * 1000).toISOString();

const tokenPurpose = (environment: SocialEnvironment, userId: string, creatorId: string) =>
  ["affiliate-token", environment, userId, creatorId] as const;

function sealTokens(tokens: ShopTokens, purpose: ReturnType<typeof tokenPurpose>) {
  return {
    access_token: seal(tokens.access_token, [...purpose, "access"]),
    refresh_token: seal(tokens.refresh_token, [...purpose, "refresh"]),
    access_expires_at: instant(tokens.access_token_expire_in),
    refresh_expires_at: instant(tokens.refresh_token_expire_in),
  };
}

/** The second half of the login. What is not surely stored here ends as `unconfirmed`. */
export async function completeLink(
  { admin, userId, tiktok: { environment } }: Entry,
  shop: Shop,
  publishingAccountId: string,
  code: string,
): Promise<LinkOutcome> {
  const tokens = await requestTokens(shop, code);
  if (tokens === "refused") return "failed";
  if (!tokens) return "unconfirmed";

  const sealed = sealTokens(tokens, tokenPurpose(environment, userId, tokens.open_id));
  const { data: account } = await admin.rpc("save_affiliate_account", {
    p_user_id: userId,
    p_environment: environment,
    p_creator_open_id: tokens.open_id,
    p_social_account_id: publishingAccountId,
    p_scopes: tokens.granted_scopes,
    p_access_token: sealed.access_token,
    p_refresh_token: sealed.refresh_token,
    p_access_expires_at: sealed.access_expires_at,
    p_refresh_expires_at: sealed.refresh_expires_at,
  });
  if (!account) return "unconfirmed";

  await refreshProfile(admin, shop, account, tokens.access_token);
  return "linked";
}

/** `linked_at` goes back to the database as it came: a `Date` would drop its last digits. */
type Linked = Pick<Tables<"affiliate_accounts">, "id" | "linked_at">;

/** What it reads only counts for the login that read it: it may arrive after a newer one. */
async function refreshProfile(admin: Entry["admin"], shop: Shop, { id, linked_at }: Linked, accessToken: string) {
  const profile = await readProfile(shop, accessToken);
  if (!profile) return;
  // Only an update: an account unlinked in the meantime does not come back.
  const { error } = await admin
    .from("affiliate_accounts")
    .update({
      ...(profile.username && { username: profile.username }),
      permissions: profile.permissions,
      profile_read_at: new Date().toISOString(),
    })
    .match({ id, linked_at });
  if (error) console.error("Storing the affiliate profile failed");
}

/**
 * What a call needs: a token good for this account, and `lost`, for when TikTok answers that the
 * login is over. The profile is read again once a day, beside the call.
 */
export async function openAccount({ admin, userId, tiktok: { environment } }: Entry, shop: Shop, accountId: string) {
  const { data: account, error } = await admin
    .from("affiliate_accounts")
    .select(
      "id, linked_at, creator_open_id, scopes, profile_read_at, affiliate_account_tokens (access_token, refresh_token, access_expires_at, refresh_expires_at)",
    )
    .match({ id: accountId, user_id: userId, environment })
    .maybeSingle();
  if (error) return "failed";
  if (!account) return "not-found";
  const stored = account.affiliate_account_tokens;
  if (!stored || !(Date.parse(stored.refresh_expires_at) > Date.now())) return "needs-login";

  const { id, linked_at, creator_open_id } = account;
  // These tokens and no others: a late refusal must not take the ones that came after, nor send
  // the person to log in again because of it.
  const used = { account_id: id, linked_at, access_expires_at: stored.access_expires_at };
  // Nor these, while another request renews them: it may already hold the ones that replace them.
  const owner = randomUUID();
  const free = () => `renewal_until.is.null,renewal_until.lt.${fromNow(0)},renewal_owner.eq.${owner}`;
  const lost = async () => {
    const removal = admin.from("affiliate_account_tokens").delete().match(used).or(free());
    const { data } = await removal.select("account_id");
    return data?.length ? "needs-login" : "no-answer";
  };

  const purpose = tokenPurpose(environment, userId, creator_open_id);
  const access = unseal(stored.access_token, [...purpose, "access"]);
  const refresh = unseal(stored.refresh_token, [...purpose, "refresh"]);
  if (!access || !refresh) return "failed";

  const left = Date.parse(stored.access_expires_at) - Date.now();
  const renewed = left < DAY_MS ? await renew() : null;
  if (renewed === "refused") return lost();
  if (!account.scopes.includes(SEARCH_SCOPE)) return "missing-permission";
  // There is a whole day to renew: until it is over, the old token still serves.
  const accessToken = renewed && renewed !== "unclear" ? renewed : left > 60_000 ? access : null;
  if (!accessToken) return renewed ? "needs-login" : "no-answer";

  const profileIsOld = !(Date.parse(account.profile_read_at ?? "") > Date.now() - DAY_MS);
  return {
    accessToken,
    lost,
    refreshProfile: async () => {
      if (profileIsOld) await refreshProfile(admin, shop, account, accessToken);
    },
  };

  /** One request at a time: a renewal kills the token it was made with. */
  async function renew(): Promise<string | "refused" | "unclear" | null> {
    const { data: locked } = await admin
      .from("affiliate_account_tokens")
      .update({ renewal_owner: owner, renewal_until: fromNow(RENEWAL_LOCK_MS) })
      .match(used)
      .or(free())
      .select("account_id");
    if (!locked?.length) return null;

    const tokens = await renewTokens(shop, refresh!);
    // Silence changes nothing: the lock runs out by itself.
    if (!tokens || tokens === "refused" || tokens === "unclear") return tokens;
    if (tokens.open_id !== creator_open_id) return "unclear";

    const fresh = sealTokens(tokens, purpose);
    const { data: kept, error } = await admin
      .from("affiliate_account_tokens")
      .update({ ...fresh, renewal_owner: null, renewal_until: null })
      .match({ ...used, renewal_owner: owner })
      .gt("renewal_until", fromNow(0))
      .select("account_id");
    if (error || !kept.length) return null;
    used.access_expires_at = fresh.access_expires_at;
    account!.scopes = tokens.granted_scopes;

    await admin.from("affiliate_accounts").update({ scopes: tokens.granted_scopes }).match({ id, linked_at });
    return tokens.access_token;
  }
}

/**
 * Somebody removed our access in TikTok: every person here who linked that creator has to log in
 * again. The hour goes in the delete itself, so an old notice never takes a newer login.
 */
export async function dropTokensCutAt(
  admin: Entry["admin"],
  environment: SocialEnvironment,
  creatorId: string,
  cutAt: number,
): Promise<boolean> {
  const { data: accounts, error } = await admin
    .from("affiliate_accounts")
    .select("id")
    .match({ environment, creator_open_id: creatorId });
  if (error) return false;
  if (!accounts.length) return true;

  const ids = accounts.map(({ id }) => id);
  const removal = admin.from("affiliate_account_tokens").delete().in("account_id", ids).lt("linked_at", instant(cutAt));
  return !(await removal).error;
}

/** `null` when the database does not answer. */
export async function listAccounts({ admin, userId, tiktok }: Entry): Promise<AffiliateAccount[] | null> {
  const { data } = await admin
    .from("affiliate_accounts")
    .select(
      "id, username, scopes, permissions, social_account_id, linked_at, affiliate_account_tokens (refresh_expires_at)",
    )
    .match({ user_id: userId, environment: tiktok.environment })
    .order("created_at");

  return (
    data?.map((row) => ({
      id: row.id,
      username: row.username,
      status: statusOf(row.scopes, row.permissions, row.affiliate_account_tokens?.refresh_expires_at),
      publishingAccountId: row.social_account_id,
      linkedAt: row.linked_at,
    })) ?? null
  );
}

function statusOf(scopes: string[], permissions: string[] | null, validUntil = ""): AffiliateAccount["status"] {
  // No tokens at all is how a refused or withdrawn authorization is kept.
  if (!(Date.parse(validUntil) > Date.now())) return "needs-login";
  if (!scopes.includes(SEARCH_SCOPE)) return "missing-permission";
  if (!permissions) return "unknown";
  return permissions.includes(PROMOTE) ? "ready" : "not-released";
}

/** One delete, and the tokens go along in cascade. The publishing account stays. */
export async function unlink({ admin, userId, tiktok }: Entry, accountId: string): Promise<AffiliateUnlinkResult> {
  const { data, error } = await admin
    .from("affiliate_accounts")
    .delete()
    .match({ id: accountId, user_id: userId, environment: tiktok.environment })
    .select("id");
  if (error) return { ok: false, reason: "failed" };
  return data.length ? { ok: true } : { ok: false, reason: "not-found" };
}
