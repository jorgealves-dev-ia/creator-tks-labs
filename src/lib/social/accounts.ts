import "server-only";

import { randomUUID } from "node:crypto";

import { createSupabaseServerClient } from "@/lib/supabase/server";

import type { Entry } from "./entry";
import { seal, unseal } from "./seal";
import {
  DRAFT_SCOPE,
  PUBLISH_SCOPE,
  readDisplayName,
  readTikTok,
  readUsername,
  requestTokens,
  revokeAccess,
  type TikTok,
  type TikTokTokens,
} from "./tiktok";
import type { ChooseResult, LinkOrigin, LinkOutcome, UnlinkResult } from "./types";

/**
 * Linking, choosing, renewing and unlinking a TikTok account, which belongs to the person.
 * docs/plano-tiktok-contas.md §13, and §6.4, §6.5 and §8 where §13 does not change them.
 *
 * The rule behind every branch: only an account stored here is ever revoked, and only when the
 * person asks. A good link, of this person or of another, is never lost to a doubt.
 */

const RENEW_BEFORE_MS = 5 * 60_000;
const RENEWAL_LOCK_MS = 30_000;

const fromNow = (ms: number) => new Date(Date.now() + ms).toISOString();

/** The account and its tokens, read in one statement so that they belong together. */
export function loadAccount({ admin, userId, tiktok }: Entry, accountId: string) {
  return admin
    .from("social_accounts")
    .select(
      "id, status, scopes, delete_by, social_account_tokens (access_token, refresh_token, access_expires_at)",
    )
    .match({ id: accountId, user_id: userId, environment: tiktok.environment })
    .maybeSingle();
}

type Account = NonNullable<Awaited<ReturnType<typeof loadAccount>>["data"]>;

function sealTokens(tiktok: TikTok, accountId: string, tokens: TikTokTokens) {
  return {
    access_token: seal(tokens.access_token, ["token", tiktok.environment, accountId, "access"]),
    refresh_token: seal(tokens.refresh_token, ["token", tiktok.environment, accountId, "refresh"]),
    access_expires_at: fromNow(tokens.expires_in * 1000),
    refresh_expires_at: fromNow(tokens.refresh_expires_in * 1000),
  };
}

/** A read changes nothing: when it fails, it is worth asking once more. */
async function readTwice<Result extends { error: unknown }>(read: () => PromiseLike<Result>): Promise<Result> {
  const first = await read();
  return first.error ? read() : first;
}

/**
 * The second half of the login: trades the code and stores the link before anything else.
 *
 * It never revokes. «Nobody else has this account» and the revocation are two steps, and in
 * between somebody could link the same account and lose it. What is not stored here ends as
 * `unconfirmed`, and the screen tells the person what to check.
 */
export async function completeLink(
  entry: Entry,
  link: { origin: LinkOrigin; accountId?: string },
  code: string,
): Promise<LinkOutcome> {
  const { admin, userId, tiktok } = entry;
  const tokens = await requestTokens(tiktok, {
    grant_type: "authorization_code",
    code,
    redirect_uri: tiktok.redirectUri,
  });
  if (tokens === "invalid_grant") return "failed";
  // Silence is not a refusal: TikTok may have granted access and the answer got lost.
  if (!tokens) return "unconfirmed";

  const { data: before, error: readError } = await readTwice(() =>
    admin
      .from("social_accounts")
      .select("id")
      .match({ user_id: userId, environment: tiktok.environment, open_id: tokens.open_id })
      .maybeSingle(),
  );
  if (readError) return "unconfirmed";

  // Also a login finished after its account was deleted here: it must not bring it back.
  if (link.accountId && before?.id !== link.accountId) return "other-account";

  const accountId = before?.id ?? randomUUID();
  const sealed = sealTokens(tiktok, accountId, tokens);
  const scopes = tokens.scope.split(",").map((scope) => scope.trim());
  const { data: result } = await admin.rpc("save_social_account", {
    p_account_id: accountId,
    p_user_id: userId,
    p_environment: tiktok.environment,
    p_open_id: tokens.open_id,
    p_scopes: scopes,
    p_access_token: sealed.access_token,
    p_refresh_token: sealed.refresh_token,
    p_access_expires_at: sealed.access_expires_at,
    p_refresh_expires_at: sealed.refresh_expires_at,
    p_relink: before !== null,
  });
  if (result === "revoking" || result === "missing-permission") return result;

  if (result !== "saved") {
    // No answer, or the link changed after it was read: what is stored decides.
    const { data: after, error } = await readTwice(() => loadAccount(entry, accountId));
    if (error || !after) return "unconfirmed";
    if (after.social_account_tokens?.access_token !== sealed.access_token) return "failed";
  }

  // Stored as `revoking`, with its token: «Tentar de novo» in the list takes the access away.
  if (!scopes.includes(PUBLISH_SCOPE) && !scopes.includes(DRAFT_SCOPE)) return "missing-permission";

  // Only «Ligar» chooses, and never over a choice already made. The login is done either way:
  // when this fails, the list shows the account without the project.
  if (link.origin.screen === "flow" && !link.accountId) {
    try {
      await admin
        .from("project_social_accounts")
        .upsert(choiceOf(entry, link.origin.projectId, accountId), { ...ONE_PER_PROJECT, ignoreDuplicates: true })
        .throwOnError();
    } catch {
      console.error("Choosing the linked account failed");
    }
  }

  const [displayName, username] = await Promise.all([
    readDisplayName(tiktok, tokens.access_token),
    readUsername(tiktok, tokens.access_token),
  ]);
  if (displayName || username) {
    await admin
      .from("social_accounts")
      .update({ ...(displayName && { display_name: displayName }), ...(username && { username }) })
      .match({ id: accountId, user_id: userId });
  }
  return "linked";
}

const ONE_PER_PROJECT = { onConflict: "project_id,environment" };

/** The database refuses it unless project and account are of this person and environment. */
const choiceOf = ({ userId, tiktok }: Entry, projectId: string, accountId: string) => ({
  project_id: projectId,
  user_id: userId,
  environment: tiktok.environment,
  account_id: accountId,
});

/** The account a project publishes to; `null` leaves it without one. */
export async function chooseAccount(
  entry: Entry,
  projectId: string,
  accountId: string | null,
): Promise<ChooseResult> {
  const { admin, userId, tiktok } = entry;
  const choices = admin.from("project_social_accounts");

  if (accountId === null) {
    // No key of the database protects a DELETE: these three are what keeps it here.
    const { error } = await choices
      .delete()
      .match({ project_id: projectId, user_id: userId, environment: tiktok.environment });
    return error ? { ok: false, reason: "failed" } : { ok: true };
  }

  const { data: account, error } = await loadAccount(entry, accountId);
  if (error) return { ok: false, reason: "failed" };
  if (!account) return { ok: false, reason: "not-found" };
  if (account.status === "revoking") return { ok: false, reason: "revoking" };

  const { error: refused } = await choices.upsert(choiceOf(entry, projectId, accountId), ONE_PER_PROJECT);
  if (!refused) return { ok: true };
  // 23503: the project is not this person's, or one of the two is gone.
  return { ok: false, reason: refused.code === "23503" ? "not-found" : "failed" };
}

/** For a page, not an action: it costs no attempt, and without keys nothing is linked. */
export async function loadProjectsWithAccount(userId: string): Promise<string[]> {
  const environment = readTikTok()?.environment;
  if (!environment) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("project_social_accounts")
    .select("project_id")
    .match({ user_id: userId, environment });
  return data?.map((choice) => choice.project_id) ?? [];
}

/** Tokens, posts and the projects' choices go along, in cascade. Only an account already in `revoking` can go. */
async function deleteAccount({ admin, userId, tiktok }: Entry, accountId: string): Promise<boolean> {
  const { error } = await admin
    .from("social_accounts")
    .delete()
    .match({ id: accountId, user_id: userId, environment: tiktok.environment, status: "revoking" });
  return !error;
}

/**
 * An access token good for five more minutes, renewed if needed; `null` when there is none.
 *
 * A renewal kills the previous refresh token, so only one request may do it: it takes a lock
 * on the row, and writes only while the lock is still its own.
 */
export async function openAccessToken({ admin, tiktok }: Entry, account: Account): Promise<string | null> {
  const stored = account.social_account_tokens;
  if (!stored) return null;
  const access = unseal(stored.access_token, ["token", tiktok.environment, account.id, "access"]);
  const refresh = unseal(stored.refresh_token, ["token", tiktok.environment, account.id, "refresh"]);
  if (!access || !refresh) return null;
  if (Date.parse(stored.access_expires_at) > Date.now() + RENEW_BEFORE_MS) return access;

  const owner = randomUUID();
  const { data: locked } = await admin
    .from("social_account_tokens")
    .update({ renewal_owner: owner, renewal_until: fromNow(RENEWAL_LOCK_MS) })
    .eq("account_id", account.id)
    // Still the tokens read above, and not newer ones from another renewal or a new login.
    .eq("access_expires_at", stored.access_expires_at)
    .or(`renewal_until.is.null,renewal_until.lt.${fromNow(0)}`)
    .select("account_id");
  if (!locked?.length) return null;

  const tokens = await requestTokens(tiktok, { grant_type: "refresh_token", refresh_token: refresh });
  // Silence changes nothing: the lock runs out by itself.
  if (!tokens) return null;
  if (tokens === "invalid_grant") {
    // Asks for a new login and lets go of the lock in one step, if the lock is still ours.
    await admin.rpc("refuse_social_renewal", { p_account_id: account.id, p_owner: owner });
    return null;
  }

  const { data: kept, error } = await admin
    .from("social_account_tokens")
    .update({ ...sealTokens(tiktok, account.id, tokens), renewal_owner: null, renewal_until: null })
    .eq("account_id", account.id)
    .eq("renewal_owner", owner)
    .gt("renewal_until", fromNow(0))
    .select("account_id");

  return error || kept.length ? tokens.access_token : null;
}

/**
 * Stops publishing, revokes at TikTok and only then deletes. Two things allow deleting: TikTok
 * confirming, or the person saying they cut the access there, once we have already tried.
 */
export async function unlink(
  entry: Entry,
  { accountId, accessCut }: { accountId: string; accessCut?: boolean },
  readCopies: () => Promise<(() => Promise<void>) | null>,
): Promise<UnlinkResult> {
  const { admin, userId, tiktok } = entry;
  const { data: before, error } = await loadAccount(entry, accountId);
  if (error) return { ok: false, reason: "failed" };
  if (!before) return { ok: false, reason: "not-found" };

  const begin = await admin.rpc("begin_social_unlink", {
    p_user_id: userId,
    p_environment: tiktok.environment,
    p_account_id: accountId,
  });
  if (begin.error) return { ok: false, reason: "failed" };
  if (!begin.data) return { ok: false, reason: "sending" };

  const { data: account } = await loadAccount(entry, accountId);
  // Only now, when no other send can start: the posts go with the account, and with them the
  // only record of which copies are theirs.
  const removeCopies = await readCopies();
  if (!account || !removeCopies) return { ok: false, reason: "failed" };

  let confirmed = accessCut === true && before.status === "revoking";
  if (!confirmed) {
    const token = await openAccessToken(entry, account);
    confirmed = token !== null && (await revokeAccess(tiktok, token));
  }
  // Before the account: its answer may get lost, and then there would be no second chance.
  if (confirmed) await removeCopies();
  return confirmed && (await deleteAccount(entry, accountId))
    ? { ok: true, outcome: "unlinked" }
    : { ok: true, outcome: "pending", deleteBy: account.delete_by };
}
