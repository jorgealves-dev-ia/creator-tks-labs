import "server-only";

import { randomUUID } from "node:crypto";

import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { lerClipe, TETO_DO_BUCKET_BYTES } from "@/lib/video/montagem";

import { loadAccount, openAccessToken } from "./accounts";
import { takeOnce } from "./attempts";
import type { Entry } from "./entry";
import { type SocialEnvironment, seal, unseal } from "./seal";
import { DRAFT_SCOPE, type PostInfo, PUBLISH_SCOPE, readCreator, readPost, readTikTok, startPost } from "./tiktok";
import type {
  CheckSendResult,
  CreatorRefusal,
  DraftInput,
  OpenPublishResult,
  PostState,
  PostStatusResult,
  PublishInput,
  PublishResult,
  SocialRefusal,
  TikTokCreator,
  TikTokPost,
} from "./types";

/**
 * Publishing a video, private, to a linked account (docs/plano-tiktok-contas.md §6.5), or sending
 * it there as a draft (§16).
 *
 * What is shown is what is sent: opening the window makes a copy that only this server can
 * write, and both the preview and TikTok read that copy. A ticket ties it to who opened it, and
 * serves one send. After the ticket is spent, no answer here may say that nothing was sent
 * unless that is certain.
 */

const HOUR = 3600;
const TICKET_SECONDS = HOUR;
/** Longer than the ticket plus the longest request, so that no late click finds the mark gone. */
const MARK_SECONDS = 2 * HOUR;
/** TikTok has up to an hour to fetch the video. */
const DELIVERY_SECONDS = 2 * HOUR;
const COPY_LIFE_SECONDS = 4 * HOUR;
/** A send still without an answer after this was cut in the middle. */
const SENDING_SECONDS = 120;

const ago = (seconds: number) => Date.now() - seconds * 1000;

// -- The copies ---------------------------------------------------------------

const EXTENSIONS = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" } as const;
const typeSchema = z.enum(["video/mp4", "video/webm", "video/quicktime"]);
const extensionSchema = z.enum(EXTENSIONS);

/** Everything below reads and deletes only through paths built here. */
const ROOT = "tiktok-entrega";
const folderOf = ({ userId, tiktok }: Entry) => `${ROOT}/${tiktok.environment}/${userId}`;
const bucketOf = ({ admin }: Entry) => admin.storage.from("assets");

const PAGE = 100;

/** Deletes this person's copies older than four hours: by then, nobody is reading them. */
async function sweepCopies(entry: Entry): Promise<void> {
  const folder = folderOf(entry);
  const old: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data } = await bucketOf(entry).list(folder, { limit: PAGE, offset });
    for (const file of data ?? []) {
      if (file.created_at && Date.parse(file.created_at) < ago(COPY_LIFE_SECONDS)) old.push(`${folder}/${file.name}`);
    }
    if (!data || data.length < PAGE) break;
  }
  if (old.length > 0) await bucketOf(entry).remove(old);
}

/** By post: the copy has the post's number. */
async function removeCopies(entry: Entry, postIds: string[]): Promise<void> {
  const paths = postIds.flatMap((id) => extensionSchema.options.map((end) => `${folderOf(entry)}/${id}.${end}`));
  if (paths.length > 0) await bucketOf(entry).remove(paths);
}

/**
 * Reads now which posts of an account may still have a copy, and hands back what deletes those
 * copies, to be called once the access is cut. `null` when they could not be read.
 */
export async function copiesOf(entry: Entry, accountId: string): Promise<(() => Promise<void>) | null> {
  const { data } = await postsOf(entry.admin, entry.userId, entry.tiktok.environment)
    .eq("account_id", accountId)
    .gt("created_at", new Date(ago(COPY_LIFE_SECONDS)).toISOString());
  if (!data) return null;
  return async () => {
    await removeCopies(entry, data.map((post) => post.id));
    await sweepCopies(entry);
  };
}

// -- The ticket ---------------------------------------------------------------

const ticketSchema = z.object({
  /** Of the copy, and of the post it may become. */
  id: z.uuid(),
  assetId: z.uuid(),
  extension: extensionSchema,
  seconds: z.number(),
  expiresAt: z.number(),
});

type Ticket = z.infer<typeof ticketSchema>;

const ticketFor = ({ userId, sessionId, tiktok }: Entry) => ["copy", tiktok.environment, userId, sessionId] as const;
const pathOf = (entry: Entry, { id, extension }: Pick<Ticket, "id" | "extension">) =>
  `${folderOf(entry)}/${id}.${extension}`;

function openTicket(entry: Entry, sealed: string): Ticket | null {
  const text = unseal(sealed, ticketFor(entry));
  return text ? (ticketSchema.safeParse(JSON.parse(text)).data ?? null) : null;
}

/** True once per ticket. By the number inside, because the same ticket can be spelled in other ways. */
const spend = ({ userId, tiktok }: Entry, { id }: Ticket) =>
  takeOnce(userId, tiktok.environment, `copy:${id}`, MARK_SECONDS);

// -- Opening ------------------------------------------------------------------

const refuse = <Reason extends string>(reason: Reason) => ({ ok: false, reason }) as const;
const UNREADABLE = { ok: false, reason: "video-unfit", problems: ["format"], video: null } satisfies OpenPublishResult;

/** Every codec TikTok reads: H.264, H.265, VP8 and VP9. */
const CODECS = /^(avc|hev|hvc|vp0?[89])/;

export async function openCopy(entry: Entry, assetId: string): Promise<OpenPublishResult> {
  const { data: asset, error } = await entry.supabase
    .from("assets")
    .select("kind, mime_type, storage_path")
    .match({ id: assetId, user_id: entry.userId, storage_bucket: "assets" })
    .maybeSingle();
  if (error) return refuse("failed");
  if (!asset) return refuse("not-found");
  if (asset.kind !== "video") return refuse("not-a-video");
  const type = typeSchema.safeParse(asset.mime_type).data;
  if (!type) return UNREADABLE;
  const [owner, ...rest] = asset.storage_path.split("/");
  const inside = rest.length > 0 && rest.every((part) => /^[\w-][\w.-]*$/.test(part));
  if (owner !== entry.userId || !inside) return refuse("not-found");

  await sweepCopies(entry);

  const copy = { id: randomUUID(), extension: EXTENSIONS[type] };
  const opened = await copyAndMeasure(entry, asset.storage_path, type, { ...copy, assetId });
  if (!opened.ok) await removeCopies(entry, [copy.id]);
  return opened;
}

async function copyAndMeasure(
  entry: Entry,
  from: string,
  type: z.infer<typeof typeSchema>,
  copy: Pick<Ticket, "id" | "assetId" | "extension">,
): Promise<OpenPublishResult> {
  const bucket = bucketOf(entry);
  const path = pathOf(entry, copy);
  const { error } = await bucket.copy(from, path);
  if (error) return refuse("failed");

  // The copy takes its type from the original, and from here on nobody else can change it.
  const { data: info } = await bucket.info(path);
  if (!info?.size || info.size > TETO_DO_BUCKET_BYTES) return refuse("failed");
  if (info.contentType !== type) return UNREADABLE;

  const { data: file } = await bucket.download(path);
  if (!file) return refuse("failed");
  const read = await lerClipe({ rotulo: "", arquivo: new Uint8Array(await file.arrayBuffer()) }, 1);
  if (!read.ok) return UNREADABLE;

  const { assinatura, formato, duracaoTotalSegundos: seconds } = read.clipe;
  const { largura: width, altura: height, temAudio: hasSound, fps } = assinatura;
  const video = { seconds, width, height, fps: Math.round(fps), hasSound };
  const checks = [
    ["format", formato === type],
    ["codec", CODECS.test(assinatura.codec)],
    ["size", Math.min(width, height) >= 360 && Math.max(width, height) <= 4096],
    // Measured from the timestamps, which are rounded: 60 can read as 60.06.
    ["fps", fps >= 22.9 && fps <= 60.1],
    ["duration", seconds <= 600],
  ] as const;
  const problems = checks.filter(([, fits]) => !fits).map(([problem]) => problem);
  if (problems.length > 0) return { ok: false, reason: "video-unfit", problems, video };

  const { data: preview } = await bucket.createSignedUrl(path, TICKET_SECONDS);
  if (!preview) return refuse("failed");
  const ticket: Ticket = { ...copy, seconds, expiresAt: Date.now() + TICKET_SECONDS * 1000 };
  return { ok: true, previewUrl: preview.signedUrl, copy: seal(JSON.stringify(ticket), ticketFor(entry)), video };
}

// -- The account --------------------------------------------------------------

/**
 * A good answer from TikTok shows the access still stands: «apagar até» counts from it. An error
 * here is let go on purpose: the date only stays older, and the next good answer moves it.
 */
async function markChecked({ admin, userId, tiktok }: Entry, accountId: string, username?: string): Promise<void> {
  await admin
    .from("social_accounts")
    .update({ checked_at: new Date().toISOString(), ...(username && { username }) })
    .match({ id: accountId, user_id: userId, environment: tiktok.environment });
}

/** An access token of an account that allowed this, or why there is none. */
async function openAccess(
  entry: Entry,
  accountId: string,
  scope: string,
): Promise<{ token: string } | SocialRefusal | CreatorRefusal> {
  const { data: account, error } = await loadAccount(entry, accountId);
  if (error) return "failed";
  if (!account) return "not-found";
  if (account.status === "revoking") return "revoking";
  if (account.status === "needs_login") return "needs-login";
  if (!account.scopes.includes(scope)) return "needs-permission";

  const token = await openAccessToken(entry, account);
  if (!token) {
    // Trying to renew it is what finds out that TikTok asks for a new login.
    const { data: after } = await loadAccount(entry, accountId);
    return after?.status === "needs_login" ? "needs-login" : "no-answer";
  }
  return { token };
}

/** An access token and what the account allows now, or why it cannot publish. */
export async function consult(
  entry: Entry,
  accountId: string,
): Promise<{ token: string; creator: TikTokCreator } | SocialRefusal | CreatorRefusal> {
  const access = await openAccess(entry, accountId, PUBLISH_SCOPE);
  if (typeof access === "string") return access;
  const { token } = access;

  const creator = await readCreator(entry.tiktok, token);
  if (typeof creator === "string") return creator;
  await markChecked(entry, accountId, creator.username);
  return { token, creator };
}

// -- The posts ----------------------------------------------------------------

const stateSchema: z.ZodType<PostState> = z.discriminatedUnion("status", [
  z.object({ status: z.enum(["sending", "processing", "delivered", "published", "unknown"]), reason: z.null() }),
  z.object({
    status: z.literal("failed"),
    reason: z.enum(["public-account", "later", "login", "video", "delivery", "other"]),
  }),
  z.object({ status: z.literal("blocked"), reason: z.enum(["spam", "banned", "access-removed", "other"]) }),
]);

const postsOf = (client: Entry["supabase"], userId: string, environment: SocialEnvironment) =>
  client
    .from("social_posts")
    .select(
      "id, asset_id, account_id, status, reason, publish_id, delivered_at, choices, created_at, updated_at, social_accounts!inner (username)",
    )
    .eq("user_id", userId)
    .eq("social_accounts.environment", environment);

type PostRow = NonNullable<Awaited<ReturnType<typeof postsOf>>["data"]>[number];

/** What a draft keeps as the choice made: everything else is chosen in TikTok's app. */
const DRAFT = { draft: true };
const isDraft = (choices: unknown) => z.object({ draft: z.literal(true) }).safeParse(choices).success;

/**
 * `delivered` is not a status of the table: the row stays `processing`, with the hour in
 * `delivered_at`. Code from before the drafts refuses a status it does not know, and would take
 * the whole studio down if it had to come back.
 */
function statusOf(row: PostRow): string {
  if (row.status === "sending" && Date.parse(row.created_at) < ago(SENDING_SECONDS)) return "unknown";
  return row.status === "processing" && row.delivered_at ? "delivered" : row.status;
}

function toPost(row: PostRow): TikTokPost {
  return {
    ...stateSchema.parse({ status: statusOf(row), reason: row.reason }),
    id: row.id,
    assetId: row.asset_id,
    accountId: row.account_id,
    username: row.social_accounts.username,
    draft: isDraft(row.choices),
    createdAt: row.created_at,
    checkedAt: row.updated_at,
  };
}

const findPost = ({ admin, userId, tiktok }: Entry, id: string) =>
  postsOf(admin, userId, tiktok.environment).eq("id", id).maybeSingle();

/** For the page: what the cards show, newest first. */
export async function loadTikTokPosts(userId: string): Promise<TikTokPost[]> {
  const environment = readTikTok()?.environment;
  if (!environment) return [];
  const { data } = await postsOf(await createSupabaseServerClient(), userId, environment).order("created_at", {
    ascending: false,
  });
  return data?.map(toPost) ?? [];
}

/** Moves a post on, only from the state it was read in: a late answer changes nothing. */
async function settle(
  entry: Entry,
  id: string,
  from: "sending" | "processing",
  state: PostState & { publish_id?: string },
): Promise<TikTokPost | null> {
  // First of all: neither the table nor the copy may see `delivered`. TikTok does not say that it
  // has already fetched the video by then, so the copy stays.
  const to =
    state.status === "delivered"
      ? { status: "processing", delivered_at: new Date().toISOString() }
      : state;
  const write = () => entry.admin.from("social_posts").update(to).match({ id, user_id: entry.userId, status: from });
  // Safe to write again: if the first one did go in, the state is no longer `from`.
  if ((await write()).error) await write();
  if (to.status !== "processing" && to.status !== "unknown") await removeCopies(entry, [id]);

  const { data } = await findPost(entry, id);
  return data && toPost(data);
}

/** A post: ask and check, and only then `deliver`. */
export async function publish(entry: Entry, input: PublishInput): Promise<PublishResult> {
  const { accountId } = input;
  const ticket = openTicket(entry, input.copy);
  if (!ticket || ticket.expiresAt <= Date.now()) return refuse("preview-expired");

  const answer = await consult(entry, accountId);
  if (typeof answer === "string") return refuse(answer);
  const { token, creator } = answer;
  if (creator.username !== input.username) return refuse("account-changed");
  if (!creator.privacyOptions.includes(input.privacy)) return refuse("private-off");
  if (ticket.seconds > creator.maxSeconds) return refuse("too-long");

  const postInfo: PostInfo = {
    title: input.caption,
    privacy_level: input.privacy,
    disable_comment: creator.commentOff || !input.allowComment,
    disable_duet: creator.duetOff || !input.allowDuet,
    disable_stitch: creator.stitchOff || !input.allowStitch,
    brand_content_toggle: false,
    brand_organic_toggle: input.commercial && input.ownBrand,
    is_aigc: input.aiLabel,
  };
  return deliver(entry, ticket, { accountId, token, username: creator.username, postInfo });
}

/** A draft: the account's answers are not asked, because TikTok gives them only to who can publish. */
export async function draft(entry: Entry, { accountId, copy }: DraftInput): Promise<PublishResult> {
  const ticket = openTicket(entry, copy);
  if (!ticket || ticket.expiresAt <= Date.now()) return refuse("preview-expired");

  const access = await openAccess(entry, accountId, DRAFT_SCOPE);
  if (typeof access === "string") return refuse(access);
  return deliver(entry, ticket, { accountId, token: access.token, username: null, postInfo: null });
}

/** The order is the protection: spend the ticket, reserve, and only then send. */
async function deliver(
  entry: Entry,
  ticket: Ticket,
  { accountId, token, username, postInfo }: {
    accountId: string;
    token: string;
    username: string | null;
    /** `null` is a draft. */
    postInfo: PostInfo | null;
  },
): Promise<PublishResult> {
  const { admin, userId, tiktok } = entry;
  const path = pathOf(entry, ticket);
  const { data: signed } = await bucketOf(entry).createSignedUrl(path, DELIVERY_SECONDS);
  if (!signed) return refuse("preview-expired");
  // TikTok only fetches from our own domain, where `/midia` stands for this folder.
  const videoUrl = new URL(`/midia${path.slice(ROOT.length)}`, tiktok.redirectUri);
  videoUrl.search = new URL(signed.signedUrl).search;

  if (!(await spend(entry, ticket))) return refuse("preview-expired");

  const { data: reserved } = await admin.rpc("reserve_social_post", {
    p_post_id: ticket.id,
    p_user_id: userId,
    p_environment: tiktok.environment,
    p_account_id: accountId,
    p_asset_id: ticket.assetId,
    p_choices: postInfo ?? DRAFT,
  });
  if (reserved === "duplicate") {
    const { data: sent } = await postsOf(admin, userId, tiktok.environment)
      .match({ account_id: accountId, asset_id: ticket.assetId })
      .neq("status", "failed")
      .maybeSingle();
    return sent ? { ok: false, reason: "already-sent", post: toPost(sent) } : refuse("failed");
  }
  if (reserved && reserved !== "reserved") return refuse("not-found");

  // A draft reads the account again: linking it in another tab may have just left this permission out.
  const access = reserved && !postInfo ? await openAccess(entry, accountId, DRAFT_SCOPE) : { token };
  const refused = typeof access === "string";
  // Without an answer nothing is sent, and a reservation that did go in is closed here, or it
  // would hold the video.
  const outcome: Parameters<typeof settle>[3] = reserved && !refused
    ? await startPost(tiktok, access.token, postInfo, videoUrl.href)
    : { status: "failed", reason: "other" };
  const post = await settle(entry, ticket.id, "sending", outcome);
  if (refused) return refuse(access);
  if (post) return { ok: true, post };
  // Our database does not confirm what is stored: never a refusal, which would offer another send.
  const now = new Date().toISOString();
  const { id, assetId } = ticket;
  const draft = postInfo === null;
  return { ok: true, post: { status: "unknown", reason: null, id, assetId, accountId, username, draft, createdAt: now, checkedAt: now } };
}

/** Asks TikTok about a post on its way, or a draft in the app. Without an answer, it comes back as it was. */
export async function refreshPost(entry: Entry, postId: string): Promise<PostStatusResult> {
  const { data: row, error } = await findPost(entry, postId);
  if (error) return refuse("failed");
  if (!row) return refuse("not-found");
  const post = toPost(row);
  // By the row, where a draft already in the app is still `processing`.
  if (row.status !== "processing" || !row.publish_id) return { ok: true, post };

  const { data: account } = await loadAccount(entry, post.accountId);
  const token = account && (await openAccessToken(entry, account));
  const state = token && (await readPost(entry.tiktok, token, row.publish_id));
  if (!state) return { ok: true, post };

  await markChecked(entry, post.accountId);
  return { ok: true, post: (await settle(entry, postId, "processing", state)) ?? post };
}

/**
 * Did that click go out? Without a post, this and the click dispute the same mark: whoever wins
 * makes the other impossible, and only then «not sent» is true.
 */
export async function checkTicket(entry: Entry, sealed: string): Promise<CheckSendResult> {
  const ticket = openTicket(entry, sealed);
  if (!ticket) return { ok: true, result: "unsure" };
  const { data: row, error } = await findPost(entry, ticket.id);
  if (row) return { ok: true, result: "found", post: toPost(row) };

  const won = !error && ticket.expiresAt > Date.now() && (await spend(entry, ticket));
  return { ok: true, result: won ? "not-sent" : "unsure" };
}
