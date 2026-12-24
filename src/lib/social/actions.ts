"use server";

import { randomBytes } from "node:crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import { loadAccount, unlink } from "./accounts";
import { enter, ownsClient } from "./entry";
import { writeLinkCookie } from "./link-cookie";
import { buildAuthorizeUrl } from "./tiktok";
import type { AccountsResult, StartLinkResult, UnlinkResult } from "./types";

const readSchema = z.object({ projectId: z.uuid() });
const startSchema = z.object({ projectId: z.uuid(), flowId: z.uuid(), accountId: z.uuid().optional() });
const unlinkSchema = z.object({ projectId: z.uuid(), accountId: z.uuid(), accessCut: z.boolean().optional() });

const NOT_FOUND = { ok: false, reason: "not-found" } as const;

/** The client's accounts, as we know them. It does not ask TikTok. */
export async function readTikTokAccounts(input: z.input<typeof readSchema>): Promise<AccountsResult> {
  const parsed = readSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("accounts");
  if (typeof entry === "string") return { ok: false, reason: entry };
  if (!(await ownsClient(entry, parsed.data.projectId))) return NOT_FOUND;

  const { data, error } = await entry.supabase
    .from("social_accounts")
    .select("id, display_name, username, status, delete_by, created_at")
    .eq("project_id", parsed.data.projectId)
    .eq("environment", entry.tiktok.environment)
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
    })),
  };
}

/** «Ligar», or «Ligar de novo» when `accountId` comes. Sends the person to TikTok. */
export async function startTikTokLink(input: z.input<typeof startSchema>): Promise<StartLinkResult> {
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const { projectId, flowId, accountId } = parsed.data;
  const entry = await enter("link");
  if (typeof entry === "string") return { ok: false, reason: entry };
  if (!(await ownsClient(entry, projectId, flowId))) return NOT_FOUND;

  if (accountId) {
    const { data: account, error } = await loadAccount(entry, accountId);
    if (error) return { ok: false, reason: "failed" };
    if (account?.project_id !== projectId) return NOT_FOUND;
    if (account.status === "revoking") return { ok: false, reason: "revoking" };
  }

  const state = randomBytes(32).toString("base64url");
  await writeLinkCookie({ state, userId: entry.userId, sessionId: entry.sessionId, projectId, flowId, accountId });
  redirect(buildAuthorizeUrl(entry.tiktok, state));
}

/** «Desligar» and «Tentar de novo»; with `accessCut`, «Já cortei o acesso no TikTok». */
export async function unlinkAccount(input: z.input<typeof unlinkSchema>): Promise<UnlinkResult> {
  const parsed = unlinkSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("unlink");
  if (typeof entry === "string") return { ok: false, reason: entry };
  if (!(await ownsClient(entry, parsed.data.projectId))) return NOT_FOUND;

  return unlink(entry, parsed.data);
}
