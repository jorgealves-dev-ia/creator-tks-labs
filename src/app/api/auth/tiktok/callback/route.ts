import type { NextRequest } from "next/server";

import { completeLink } from "@/lib/social/accounts";
import { takeOnce } from "@/lib/social/attempts";
import { enter, ownsClient, readSession } from "@/lib/social/entry";
import { type PendingLink, sameState, takeLinkCookie } from "@/lib/social/link-cookie";
import type { LinkOutcome } from "@/lib/social/types";

/** Up to three calls to TikTok in a row, of ten seconds each. */
export const maxDuration = 60;

/**
 * Where TikTok sends the person back after the login. Every answer is a redirect to a fixed
 * path of ours, and nothing here logs the address: it carries the one-time code.
 */
export async function GET(request: NextRequest) {
  let path = "/";
  try {
    path = await finishLogin(request.nextUrl.searchParams);
  } catch {
    console.error("TikTok login callback failed");
  }
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}

/** The order is part of the protection. docs/plano-tiktok-contas.md §6.4. */
async function finishLogin(params: URLSearchParams): Promise<string> {
  const entry = await enter("callback");
  if (entry === "signed-out") return "/login";
  if (typeof entry === "string" && entry !== "too-many") return "/";

  const link = await takeLinkCookie();
  // Only the sealed cookie says which screen, and only to the person and session that started it.
  const session = entry === "too-many" ? await readSession() : entry;
  if (!link || link.userId !== session?.userId || link.sessionId !== session.sessionId) {
    return entry === "too-many" ? "/conta?contas=too-many" : "/";
  }
  if (entry === "too-many") return backTo(link, "too-many");
  const { origin } = link;
  if (origin.screen === "flow" && !(await ownsClient(entry, origin.projectId, origin.flowId))) return "/";

  // Before the single use, always: that record is gone after ten minutes, and an old return
  // would pass for a new one.
  if (link.expiresAt <= Date.now()) return backTo(link, "expired");
  if (!sameState(link.state, params.get("state"))) return backTo(link, "failed");

  const code = params.get("code");
  if (!code || params.has("error")) return backTo(link, "denied");
  if (!(await takeOnce(entry.userId, entry.tiktok.environment, `${link.sessionId}:${link.state}`))) {
    return backTo(link, "expired");
  }

  try {
    return backTo(link, await completeLink(entry, link, code));
  } catch {
    // The code was already traded: TikTok may have given access that is not stored here.
    console.error("TikTok login callback failed after the exchange");
    return backTo(link, "unconfirmed");
  }
}

/** One of three fixed paths. The address carries a message to show, and never an order. */
function backTo({ origin }: PendingLink, outcome: LinkOutcome): string {
  switch (origin.screen) {
    case "flow":
      return `/studio?p=${origin.projectId}&f=${origin.flowId}&contas=${outcome}`;
    case "new-project":
      return `/?contas=${outcome}`;
    case "account":
      return `/conta?contas=${outcome}`;
  }
}
