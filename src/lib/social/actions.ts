"use server";

import { randomBytes } from "node:crypto";

import { redirect } from "next/navigation";
import { z } from "zod";

import { chooseAccount, loadAccount, unlink } from "./accounts";
import { enter, ownsClient } from "./entry";
import { originSchema, writeLinkCookie } from "./link-cookie";
import { checkTicket, consult, copiesOf, draft, openCopy, publish, refreshPost } from "./publish";
import { buildAuthorizeUrl, DRAFT_SCOPE, PUBLISH_SCOPE } from "./tiktok";
import type {
  AccountsResult,
  CheckSendResult,
  ChooseResult,
  CreatorResult,
  DraftInput,
  OpenPublishResult,
  PostStatusResult,
  PublishInput,
  PublishResult,
  StartLinkResult,
  UnlinkResult,
} from "./types";

const startSchema = z.object({ origin: originSchema, accountId: z.uuid().optional() });
const chooseSchema = z.object({ projectId: z.uuid(), accountId: z.uuid().nullable() });
const unlinkSchema = z.object({ accountId: z.uuid(), accessCut: z.boolean().optional() });

const openSchema = z.object({ assetId: z.uuid() });
const creatorSchema = z.object({ accountId: z.uuid() });
const statusSchema = z.object({ postId: z.uuid() });
const copySchema = z.string().max(1000);
const checkSchema = z.object({ copy: copySchema });
const draftSchema: z.ZodType<DraftInput> = z.object({ accountId: z.uuid(), copy: copySchema });
const publishSchema: z.ZodType<PublishInput> = z
  .object({
    accountId: z.uuid(),
    copy: copySchema,
    username: z.string(),
    caption: z.string().max(2200),
    privacy: z.literal("SELF_ONLY"),
    allowComment: z.boolean(),
    allowDuet: z.boolean(),
    allowStitch: z.boolean(),
    commercial: z.boolean(),
    ownBrand: z.boolean(),
    aiLabel: z.boolean(),
  })
  .refine((input) => !input.commercial || input.ownBrand);

const NOT_FOUND = { ok: false, reason: "not-found" } as const;

/** The person's accounts, as we know them. It does not ask TikTok. */
export async function readTikTokAccounts(): Promise<AccountsResult> {
  const entry = await enter("accounts");
  if (typeof entry === "string") return { ok: false, reason: entry };

  const { data, error } = await entry.supabase
    .from("social_accounts")
    .select(
      "id, display_name, username, status, scopes, delete_by, created_at, project_social_accounts (projects (id, name))",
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
      canPublish: row.scopes.includes(PUBLISH_SCOPE),
      canDraft: row.scopes.includes(DRAFT_SCOPE),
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

  return unlink(entry, parsed.data, () => copiesOf(entry, parsed.data.accountId));
}

/** Opens «Publicar no TikTok»: copies the video, measures the copy and shows it. Nothing is sent. */
export async function openPublish(input: z.input<typeof openSchema>): Promise<OpenPublishResult> {
  const parsed = openSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("panel");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return openCopy(entry, parsed.data.assetId);
}

/** What the account allows now, asked to TikTok. */
export async function readTikTokCreator(input: z.input<typeof creatorSchema>): Promise<CreatorResult> {
  const parsed = creatorSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("creator");
  if (typeof entry === "string") return { ok: false, reason: entry };

  const answer = await consult(entry, parsed.data.accountId);
  return typeof answer === "string" ? { ok: false, reason: answer } : { ok: true, creator: answer.creator };
}

/** The click. At most one post, and only visible to the account itself. */
export async function publishVideo(input: PublishInput): Promise<PublishResult> {
  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("publish");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return publish(entry, parsed.data);
}

/** The click of a draft: at most one video, in the inbox of the account's app. It never publishes. */
export async function sendDraft(input: DraftInput): Promise<PublishResult> {
  const parsed = draftSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("publish");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return draft(entry, parsed.data);
}

export async function readPostStatus(input: z.input<typeof statusSchema>): Promise<PostStatusResult> {
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) return NOT_FOUND;
  const entry = await enter("status");
  if (typeof entry === "string") return { ok: false, reason: entry };

  return refreshPost(entry, parsed.data.postId);
}

/** «Conferir o envio», when the answer to the click never came. */
export async function checkSend(input: z.input<typeof checkSchema>): Promise<CheckSendResult> {
  const parsed = checkSchema.safeParse(input);
  if (!parsed.success) return { ok: true, result: "unsure" };
  const entry = await enter("check");
  if (entry === "too-many") return { ok: true, result: "unsure" };
  if (typeof entry === "string") return { ok: false, reason: entry };

  return checkTicket(entry, parsed.data.copy);
}
