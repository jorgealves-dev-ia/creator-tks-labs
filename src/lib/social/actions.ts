"use server";

import { randomBytes } from "node:crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import { chooseAccount, loadAccount, unlink } from "./accounts";
import { enter, ownsClient } from "./entry";
import { originSchema, writeLinkCookie } from "./link-cookie";
import { buildAuthorizeUrl } from "./tiktok";
import type { AccountsResult, ChooseResult, StartLinkResult, UnlinkResult } from "./types";

const startSchema = z.object({ origin: originSchema, accountId: z.uuid().optional() });
const chooseSchema = z.object({ projectId: z.uuid(), accountId: z.uuid().nullable() });
const unlinkSchema = z.object({ accountId: z.uuid(), accessCut: z.boolean().optional() });

const NOT_FOUND = { ok: false, reason: "not-found" } as const;

/** The person's accounts, as we know them. It does not ask TikTok. */
export async function readTikTokAccounts(): Promise<AccountsResult> {
  const entry = await enter("accounts");
  if (typeof entry === "string") return { ok: false, reason: entry };

  const { data, error } = await entry.supabase
    .from("social_accounts")
    .select(
      "id, display_name, username, status, delete_by, created_at, project_social_accounts (projects (id, name))",
    )
    .match({ user_id: entry.userId, environment: entry.tiktok.environment })
    .order("created_at");
  if (error) return { ok: false, reason: "failed" };

  return {
    ok: true,
    accounts: data.map((row) => ({
      id: row.id,
      displayName: row.display_name,
      username: row.username,
      status: z.enum(["active", "needs_login", "revoking"]).parse(row.status),
      deleteBy: row.delete_by,
      linkedAt: row.created_at,
      projects: row.project_social_accounts.map((choice) => choice.projects),
    })),
  };
}

/** «Ligar», or «Ligar de novo» when `accountId` comes. Sends the person to TikTok. */
export async function startTikTokLink(input: z.input<typeof startSchema>): Promise<StartLinkResult> {
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const { origin, accountId } = parsed.data;
  const entry = await enter("link");
  if (typeof entry === "string") return { ok: false, reason: entry };
  if (origin.screen === "flow" && !(await ownsClient(entry, origin.projectId, origin.flowId))) return NOT_FOUND;

  if (accountId) {
    const { data: account, error } = await loadAccount(entry, accountId);
    if (error) return { ok: false, reason: "failed" };
    if (!account) return NOT_FOUND;
    if (account.status === "revoking") return { ok: false, reason: "revoking" };
  }

  const state = randomBytes(32).toString("base64url");
  await writeLinkCookie({ state, userId: entry.userId, sessionId: entry.sessionId, origin, accountId });
  redirect(buildAuthorizeUrl(entry.tiktok, state));
}

/** The account this project publishes to; `null` leaves it without one. */
export async function chooseTikTokAccount(input: z.input<typeof chooseSchema>): Promise<ChooseResult> {
  const parsed = chooseSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("choose");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return chooseAccount(entry, parsed.data.projectId, parsed.data.accountId);
}

/** «Desligar» and «Tentar de novo»; with `accessCut`, «Já cortei o acesso no TikTok». */
export async function unlinkAccount(input: z.input<typeof unlinkSchema>): Promise<UnlinkResult> {
  const parsed = unlinkSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("unlink");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return unlink(entry, parsed.data);
}
