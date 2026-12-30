import type { NextRequest } from "next/server";

import { completeLink } from "@/lib/affiliate/accounts";
import { readShop } from "@/lib/affiliate/shop";
import { takeOnce } from "@/lib/social/attempts";
import { enter, ownsClient, readSession } from "@/lib/social/entry";
import { dropLinkCookie, type PendingLink, readLinkCookie, sameState } from "@/lib/social/link-cookie";
import type { LinkOutcome } from "@/lib/social/types";

/** Two calls to TikTok in a row, of ten seconds each. */
export const maxDuration = 60;

/**
 * Where TikTok sends the person back after authorizing the shop's app. Every answer is a redirect
 * to a fixed path of ours: the code never goes to another address, and nothing here logs it.
 */
export async function GET(request: NextRequest) {
  let path = "/";
  try {
    path = await finishLogin(request.nextUrl.searchParams);
  } catch {
    console.error("TikTok Shop login callback failed");
  }
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}

/** The order is part of the protection, as in the publishing one. */
async function finishLogin(params: URLSearchParams): Promise<string> {
  const entry = await enter("affiliateCallback");
  if (entry === "signed-out") return "/login";
  if (typeof entry === "string" && entry !== "too-many") return "/";

  const link = await readLinkCookie("affiliate");
  const session = entry === "too-many" ? await readSession() : entry;
  if (!link?.accountId || link.userId !== session?.userId || link.sessionId !== session.sessionId) {
    return entry === "too-many" ? "/conta?contas=too-many" : "/";
  }
  if (entry === "too-many") return backTo(link, "too-many");
  const { origin } = link;
  if (origin.screen === "flow" && !(await ownsClient(entry, origin.projectId, origin.flowId))) return "/";

  const code = params.get("code");
  // A refusal comes with the word «null» in the place of the code.
  const denied = !code || code === "null" || params.has("error");
  // It may come without the state, and so may a link somebody else made: it only gets a message,
  // and the login under way stays as it was.
  if (!sameState(link.state, params.get("state"))) return backTo(link, denied ? "denied" : "failed");

  await dropLinkCookie("affiliate");
  if (link.expiresAt <= Date.now()) return backTo(link, "expired");
  if (!(await takeOnce(entry.userId, entry.tiktok.environment, `${link.sessionId}:${link.state}`))) {
    return backTo(link, "expired");
  }
  if (denied) return backTo(link, "denied");
  const shop = readShop(entry.tiktok);
  if (!shop) return backTo(link, "failed");

  try {
    return backTo(link, await completeLink(entry, shop, link.accountId, code));
  } catch {
    // The code was already traded: TikTok may have given access that is not stored here.
    console.error("TikTok Shop login callback failed after the exchange");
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
