import "server-only";

import { z } from "zod";

import type { SocialEnvironment } from "./seal";
import type { CreatorRefusal, PostState, TikTokCreator } from "./types";

/** Every call to TikTok. docs/plano-tiktok-contas.md §1 and §6.7. */

export type TikTok = {
  environment: SocialEnvironment;
  authorizeUrl: string;
  apiUrl: string;
  redirectUri: string;
  clientKey: string;
  clientSecret: string;
};

export const PUBLISH_SCOPE = "video.publish";
export const DRAFT_SCOPE = "video.upload";
export const CALLBACK_PATH = "/api/auth/tiktok/callback";
const TIMEOUT_MS = 10_000;
const INIT_TIMEOUT_MS = 20_000;

/**
 * The only place that decides the address and the environment, together, because it says
 * where the app secret goes. `null` refuses everything: a preview, or a machine without keys.
 */
export function readTikTok(): TikTok | null {
  const { NODE_ENV, VERCEL_ENV, TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, SOCIAL_TOKEN_KEY } = process.env;
  if (!TIKTOK_CLIENT_KEY || !TIKTOK_CLIENT_SECRET || !SOCIAL_TOKEN_KEY) return null;
  const app = { clientKey: TIKTOK_CLIENT_KEY, clientSecret: TIKTOK_CLIENT_SECRET };

  if (NODE_ENV === "development") {
    if (VERCEL_ENV) return null;
    const simulator = URL.parse(process.env.TIKTOK_SIMULATOR_URL ?? "");
    if (simulator?.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(simulator.hostname)) return null;
    return {
      ...app,
      environment: "simulated",
      authorizeUrl: `${simulator.origin}/v2/auth/authorize/`,
      apiUrl: simulator.origin,
      redirectUri: `http://localhost:5599${CALLBACK_PATH}`,
    };
  }

  if (VERCEL_ENV !== "production") return null;
  return {
    ...app,
    environment: "live",
    authorizeUrl: "https://www.tiktok.com/v2/auth/authorize/",
    apiUrl: "https://open.tiktokapis.com",
    redirectUri: `https://creatortkslabs.shop${CALLBACK_PATH}`,
  };
}

export function buildAuthorizeUrl(tiktok: TikTok, state: string): string {
  const url = new URL(tiktok.authorizeUrl);
  url.search = new URLSearchParams({
    client_key: tiktok.clientKey,
    response_type: "code",
    scope: `user.info.basic,${PUBLISH_SCOPE},${DRAFT_SCOPE}`,
    redirect_uri: tiktok.redirectUri,
    state,
    // Always show which account is being authorized.
    disable_auto_auth: "1",
  }).toString();
  return url.toString();
}

const tokensSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().positive(),
  refresh_token: z.string().min(1),
  refresh_expires_in: z.number().positive(),
  open_id: z.string().min(1),
  scope: z.string(),
});

export type TikTokTokens = z.infer<typeof tokensSchema>;

type Grant =
  | { grant_type: "authorization_code"; code: string; redirect_uri: string }
  | { grant_type: "refresh_token"; refresh_token: string };

/** `null` is silence, or any answer that is not clearly one of the other two. */
export async function requestTokens(tiktok: TikTok, grant: Grant): Promise<TikTokTokens | "invalid_grant" | null> {
  const reply = await postForm(tiktok, "/v2/oauth/token/", grant);
  const tokens = tokensSchema.safeParse(reply?.body);
  if (reply?.ok && !reply.error && tokens.success) return tokens.data;
  return reply?.error === "invalid_grant" ? "invalid_grant" : null;
}

/**
 * True only when TikTok confirms, in the one way it documents: success with nothing inside.
 * https://developers.tiktok.com/docs/en/oauth-revoke-a-user-access-token
 */
export async function revokeAccess(tiktok: TikTok, accessToken: string): Promise<boolean> {
  const reply = await postForm(tiktok, "/v2/oauth/revoke/", { token: accessToken });
  return reply !== null && reply.ok && JSON.stringify(reply.body) === "{}";
}

const nameSchema = z.object({ data: z.object({ user: z.object({ display_name: z.string().min(1) }) }) });
const usernameSchema = z.object({ data: z.object({ creator_username: z.string().min(1) }) });

export async function readDisplayName(tiktok: TikTok, accessToken: string): Promise<string | null> {
  const reply = await call(tiktok, "/v2/user/info/?fields=display_name", { headers: bearer(accessToken) });
  return nameSchema.safeParse(reply?.body).data?.data.user.display_name ?? null;
}

export async function readUsername(tiktok: TikTok, accessToken: string): Promise<string | null> {
  const reply = await postJson(tiktok, CREATOR_PATH, accessToken);
  return usernameSchema.safeParse(reply?.body).data?.data.creator_username ?? null;
}

const creatorSchema = z.object({
  data: z
    .object({
      creator_nickname: z.string(),
      creator_username: z.string().min(1),
      creator_avatar_url: z.string(),
      privacy_level_options: z.array(z.string()),
      comment_disabled: z.boolean(),
      duet_disabled: z.boolean(),
      stitch_disabled: z.boolean(),
      max_video_post_duration_sec: z.number(),
    })
    .transform(
      (data): TikTokCreator => ({
        nickname: data.creator_nickname,
        username: data.creator_username,
        avatarUrl: data.creator_avatar_url,
        privacyOptions: data.privacy_level_options,
        commentOff: data.comment_disabled,
        duetOff: data.duet_disabled,
        stitchOff: data.stitch_disabled,
        maxSeconds: data.max_video_post_duration_sec,
      }),
    ),
});

const CREATOR_REFUSALS = new Map<string | null, CreatorRefusal>([
  ["access_token_invalid", "needs-login"],
  ["scope_not_authorized", "needs-login"],
  ["rate_limit_exceeded", "later"],
  ["reached_active_user_cap", "later"],
  ["spam_risk_too_many_posts", "later"],
  ["spam_risk_user_banned_from_posting", "banned"],
]);

/** What the account allows now. It must be asked before every post. */
export async function readCreator(tiktok: TikTok, accessToken: string): Promise<TikTokCreator | CreatorRefusal> {
  const reply = await postJson(tiktok, CREATOR_PATH, accessToken);
  const creator = creatorSchema.safeParse(reply?.body);
  if (reply?.ok && !reply.error && creator.success) return creator.data.data;
  return CREATOR_REFUSALS.get(reply?.error ?? null) ?? "no-answer";
}

// TikTok's own code becomes one of our reasons, and goes no further.
const failed = (reason: Extract<PostState, { status: "failed" }>["reason"]): PostState => ({ status: "failed", reason });
const blocked = (reason: Extract<PostState, { status: "blocked" }>["reason"]): PostState => ({ status: "blocked", reason });

/**
 * Closed lists, read on 25/12/2026. Only what TikTok says to fix or try again is `failed`, which
 * lets the same video go again; «Don't retry», and any code that is not here, is `blocked`.
 * https://developers.tiktok.com/doc/content-posting-api-reference-direct-post
 * https://developers.tiktok.com/docs/en/content-posting-api-reference-upload-video
 */
const INIT_ENDS = new Map<string | null, PostState>([
  ["unaudited_client_can_only_post_to_private_accounts", failed("public-account")],
  ["rate_limit_exceeded", failed("later")],
  ["reached_active_user_cap", failed("later")],
  ["spam_risk_too_many_posts", failed("later")],
  // Five drafts of the last 24 hours still waiting for the person.
  ["spam_risk_too_many_pending_share", failed("later")],
  ["access_token_invalid", failed("login")],
  ["scope_not_authorized", failed("login")],
  ["url_ownership_unverified", failed("delivery")],
  ["invalid_param", failed("other")],
  ["privacy_level_option_mismatch", failed("other")],
  ["spam_risk_user_banned_from_posting", blocked("banned")],
]);

/** https://developers.tiktok.com/doc/content-posting-api-reference-get-video-status */
const FAIL_REASONS = new Map<string | undefined, PostState>([
  ["duration_check_failed", failed("video")],
  ["file_format_check_failed", failed("video")],
  ["frame_rate_check_failed", failed("video")],
  ["picture_size_check_failed", failed("video")],
  ["video_pull_failed", failed("delivery")],
  ["internal", failed("later")],
  ["spam_risk", blocked("spam")],
  ["spam_risk_text", blocked("spam")],
  ["spam_risk_too_many_posts", blocked("spam")],
  ["spam_risk_user_banned_from_posting", blocked("banned")],
  ["auth_removed", blocked("access-removed")],
]);

export type PostInfo = {
  title: string;
  privacy_level: "SELF_ONLY";
  disable_comment: boolean;
  disable_duet: boolean;
  disable_stitch: boolean;
  brand_content_toggle: false;
  brand_organic_toggle: boolean;
  is_aigc: boolean;
};

const startedSchema = z.object({ data: z.object({ publish_id: z.string().min(1) }) });

/**
 * The one call that sends. TikTok then fetches the video at `videoUrl` by itself. Without
 * `postInfo` it is a draft, which takes nothing but the video.
 */
export async function startPost(
  tiktok: TikTok,
  accessToken: string,
  postInfo: PostInfo | null,
  videoUrl: string,
): Promise<PostState & { publish_id?: string }> {
  const path = postInfo ? "/v2/post/publish/video/init/" : "/v2/post/publish/inbox/video/init/";
  const body = {
    ...(postInfo && { post_info: postInfo }),
    source_info: { source: "PULL_FROM_URL", video_url: videoUrl },
  };
  const reply = await postJson(tiktok, path, accessToken, body, INIT_TIMEOUT_MS);
  // Silence, or an error of theirs, says nothing about whether the post was created.
  if (!reply || reply.status >= 500) return { status: "unknown", reason: null };
  if (reply.error || !reply.ok) return INIT_ENDS.get(reply.error) ?? blocked("other");

  const started = startedSchema.safeParse(reply.body);
  return started.success
    ? { status: "processing", reason: null, publish_id: started.data.data.publish_id }
    : { status: "unknown", reason: null };
}

const statusSchema = z.object({
  data: z.object({
    status: z.enum(["PROCESSING_UPLOAD", "PROCESSING_DOWNLOAD", "SEND_TO_USER_INBOX", "PUBLISH_COMPLETE", "FAILED"]),
    fail_reason: z.string().optional(),
  }),
});

/** `null`: no answer that says where the post is. */
export async function readPost(tiktok: TikTok, accessToken: string, publishId: string): Promise<PostState | null> {
  const reply = await postJson(tiktok, "/v2/post/publish/status/fetch/", accessToken, { publish_id: publishId });
  const answer = statusSchema.safeParse(reply?.body);
  if (!reply?.ok || reply.error || !answer.success) return null;

  const { status, fail_reason } = answer.data.data;
  if (status === "PUBLISH_COMPLETE") return { status: "published", reason: null };
  if (status === "FAILED") return FAIL_REASONS.get(fail_reason) ?? blocked("other");
  if (status === "SEND_TO_USER_INBOX") return { status: "delivered", reason: null };
  return { status: "processing", reason: null };
}

const CREATOR_PATH = "/v2/post/publish/creator_info/query/";

const bearer = (accessToken: string) => ({ Authorization: `Bearer ${accessToken}` });

const postForm = (tiktok: TikTok, path: string, fields: Record<string, string>) =>
  call(tiktok, path, {
    method: "POST",
    // Written out: left to `fetch`, it gains «;charset=UTF-8», and TikTok calls that malformed.
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_key: tiktok.clientKey, client_secret: tiktok.clientSecret, ...fields }),
  });

const postJson = (tiktok: TikTok, path: string, accessToken: string, body?: object, timeoutMs?: number) =>
  call(
    tiktok,
    path,
    {
      method: "POST",
      headers: { ...bearer(accessToken), "Content-Type": "application/json; charset=UTF-8" },
      body: body && JSON.stringify(body),
    },
    timeoutMs,
  );

/** The login endpoints answer `error` as text; the others, as `{ code }`, where "ok" is success. */
const problemSchema = z.object({
  error: z.union([z.string(), z.object({ code: z.string(), log_id: z.string().optional() })]).optional(),
  log_id: z.string().optional(),
});

/** One attempt, never repeated. `null` when nothing readable came back. */
export async function call({ apiUrl }: Pick<TikTok, "apiUrl">, path: string, init: RequestInit, timeoutMs = TIMEOUT_MS) {
  try {
    const response = await fetch(apiUrl + path, {
      ...init,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await response.text();
    const body: unknown = text.trim() === "" ? {} : JSON.parse(text);
    const problem = problemSchema.parse(body);
    const code = typeof problem.error === "string" ? problem.error : problem.error?.code;
    const error = code && code !== "ok" ? code : null;

    if (error || !response.ok) {
      // Only what support asks for: the answer itself may carry a token.
      const logId = typeof problem.error === "object" ? problem.error.log_id : problem.log_id;
      console.error("TikTok refused", path.split("?")[0], response.status, forLog(error), forLog(logId));
    }
    return { ok: response.ok, status: response.status, error, body, retryAfter: response.headers.get("retry-after") };
  } catch {
    console.error("TikTok did not answer", path.split("?")[0]);
    return null;
  }
}

export const forLog = (value: string | null | undefined) => (value && /^[\w.-]{1,64}$/.test(value) ? value : "-");
