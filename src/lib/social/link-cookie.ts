import "server-only";

import { timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { z } from "zod";

import { seal, unseal } from "./seal";
import type { LinkOrigin } from "./types";

/**
 * What the login must still know when TikTok sends the person back: who started it, in which
 * session, from which screen. Sealed, so the browser carries it without reading or changing it.
 */

const NAME = "__Host-tiktok-link";
const VALID_MS = 10 * 60_000;

/** A closed list, checked on the way out and again on the way back: it decides an address. */
export const originSchema: z.ZodType<LinkOrigin, LinkOrigin> = z.discriminatedUnion("screen", [
  z.object({ screen: z.literal("flow"), projectId: z.uuid(), flowId: z.uuid() }),
  z.object({ screen: z.literal("new-project") }),
  z.object({ screen: z.literal("account") }),
]);

const linkSchema = z.object({
  state: z.string(),
  userId: z.string(),
  sessionId: z.string(),
  origin: originSchema,
  /** «Ligar de novo»: the only account this login may come back with. */
  accountId: z.string().optional(),
  expiresAt: z.number(),
});

export type PendingLink = z.infer<typeof linkSchema>;

const OPTIONS = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

export async function writeLinkCookie(link: Omit<PendingLink, "expiresAt">): Promise<void> {
  const value = seal(JSON.stringify({ ...link, expiresAt: Date.now() + VALID_MS }), ["cookie"]);
  // It outlives what it holds, so that a late return can still be told what happened.
  (await cookies()).set(NAME, value, { ...OPTIONS, maxAge: 3600 });
}

/** Reads it and throws it away: each one serves a single return. */
export async function takeLinkCookie(): Promise<PendingLink | null> {
  const jar = await cookies();
  const sealed = jar.get(NAME)?.value;
  if (!sealed) return null;
  jar.set(NAME, "", { ...OPTIONS, maxAge: 0 });

  const text = unseal(sealed, ["cookie"]);
  return text ? (linkSchema.safeParse(JSON.parse(text)).data ?? null) : null;
}

export function sameState(expected: string, received: string | null): boolean {
  const [a, b] = [Buffer.from(expected), Buffer.from(received ?? "")];
  return a.length === b.length && timingSafeEqual(a, b);
}
