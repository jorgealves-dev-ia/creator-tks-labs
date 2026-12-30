import "server-only";

import { createHash } from "node:crypto";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

import type { SocialEnvironment } from "./seal";

/** The limits of docs/plano-tiktok-contas.md §6.3: how many times, in how many seconds. */
const LIMITS = {
  link: [10, 3600],
  // Its own count: linking must never lock the way out.
  unlink: [10, 3600],
  callback: [10, 3600],
  publish: [5, 600],
  panel: [20, 3600],
  status: [20, 60],
  // Below TikTok's own 20 a minute, because publishing asks it too.
  creator: [15, 60],
  // Its own count: checking a send must never use up the publishing ones.
  check: [20, 60],
  accounts: [30, 60],
  choose: [30, 600],
  // Counts of their own: the affiliate account never uses up the publishing one's.
  affiliateAccounts: [30, 60],
  affiliateLink: [10, 3600],
  affiliateCallback: [10, 3600],
  affiliateUnlink: [10, 3600],
  affiliateSearch: [40, 60],
  affiliateProduct: [30, 600],
} as const;

/** True while the person is within the limit. No answer from the database means no. */
export function takeAttempt(userId: string, environment: SocialEnvironment, action: keyof typeof LIMITS) {
  const [limit, seconds] = LIMITS[action];
  return take(userId, environment, action, limit, seconds);
}

/** True only the first time. The secret never reaches the database, only its digest. */
export function takeOnce(userId: string, environment: SocialEnvironment, secret: string, seconds = 600) {
  return take(userId, environment, once(secret), 1, seconds);
}

/** The same mark, for whoever must tell «already used» from «the database did not answer». */
export async function claimOnce(userId: string, environment: SocialEnvironment, secret: string, seconds: number) {
  const { data, error } = await ask(userId, environment, once(secret), 1, seconds);

  if (error || typeof data !== "boolean") return "unknown" as const;

  return data ? ("first" as const) : ("used" as const);
}

const once = (secret: string) => `once:${createHash("sha256").update(secret).digest("hex")}`;

async function take(userId: string, environment: SocialEnvironment, action: string, limit: number, seconds: number) {
  const { data, error } = await ask(userId, environment, action, limit, seconds);

  return !error && data === true;
}

function ask(userId: string, environment: SocialEnvironment, action: string, limit: number, seconds: number) {
  return createSupabaseAdminClient().rpc("take_action_attempt", {
    p_user_id: userId,
    p_environment: environment,
    p_action: action,
    p_limit: limit,
    p_window_seconds: seconds,
  });
}
