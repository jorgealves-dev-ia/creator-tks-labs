import "server-only";

import { z } from "zod";

import type { SocialEnvironment } from "./seal";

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
export const CALLBACK_PATH = "/api/auth/tiktok/callback";
const TIMEOUT_MS = 10_000;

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
    scope: `user.info.basic,${PUBLISH_SCOPE}`,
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
  const reply = await call(tiktok, "/v2/post/publish/creator_info/query/", {
    method: "POST",
    headers: { ...bearer(accessToken), "Content-Type": "application/json; charset=UTF-8" },
  });
  return usernameSchema.safeParse(reply?.body).data?.data.creator_username ?? null;
}

const bearer = (accessToken: string) => ({ Authorization: `Bearer ${accessToken}` });

const postForm = (tiktok: TikTok, path: string, fields: Record<string, string>) =>
  call(tiktok, path, {
    method: "POST",
    body: new URLSearchParams({ client_key: tiktok.clientKey, client_secret: tiktok.clientSecret, ...fields }),
  });

/** The login endpoints answer `error` as text; the others, as `{ code }`, where "ok" is success. */
const problemSchema = z.object({
  error: z.union([z.string(), z.object({ code: z.string(), log_id: z.string().optional() })]).optional(),
  log_id: z.string().optional(),
});

/** One attempt, never repeated. `null` when nothing readable came back. */
async function call(tiktok: TikTok, path: string, init: RequestInit) {
  try {
    const response = await fetch(tiktok.apiUrl + path, {
      ...init,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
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
    return { ok: response.ok, error, body };
  } catch {
    console.error("TikTok did not answer", path.split("?")[0]);
    return null;
  }
}

const forLog = (value: string | null | undefined) => (value && /^[\w.-]{1,64}$/.test(value) ? value : "-");
