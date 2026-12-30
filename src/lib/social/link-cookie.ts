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

/** Two trips, each with its own cookie: to the app that publishes and to the one of the shop. */
const LEGS = {
  publishing: { name: "__Host-tiktok-link", purpose: ["cookie"] },
  affiliate: { name: "__Host-tiktok-shop-link", purpose: ["affiliate-cookie"] },
} as const;
type Leg = keyof typeof LEGS;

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
  /**
   * «Ligar de novo»: the only account this login may come back with. On the affiliate trip, the
   * publishing account it started from.
   */
  accountId: z.string().optional(),
  expiresAt: z.number(),
});

export type PendingLink = z.infer<typeof linkSchema>;

const OPTIONS = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

export async function writeLinkCookie(link: Omit<PendingLink, "expiresAt">, leg: Leg = "publishing"): Promise<void> {
  const { name, purpose } = LEGS[leg];
  const value = seal(JSON.stringify({ ...link, expiresAt: Date.now() + VALID_MS }), purpose);
  // It outlives what it holds, so that a late return can still be told what happened.
  (await cookies()).set(name, value, { ...OPTIONS, maxAge: 3600 });
}

/** Reads it and throws it away: each one serves a single return. */
export async function takeLinkCookie(): Promise<PendingLink | null> {
  const sealed = (await cookies()).get(LEGS.publishing.name)?.value;
  if (!sealed) return null;
  await dropLinkCookie("publishing");
  return open(sealed, "publishing");
}

/** Only reads: a return that proves nothing must not spend somebody's login. */
export async function readLinkCookie(leg: Leg): Promise<PendingLink | null> {
  const sealed = (await cookies()).get(LEGS[leg].name)?.value;
  return sealed ? open(sealed, leg) : null;
}

export async function dropLinkCookie(leg: Leg): Promise<void> {
  (await cookies()).set(LEGS[leg].name, "", { ...OPTIONS, maxAge: 0 });
}

function open(sealed: string, leg: Leg): PendingLink | null {
  const text = unseal(sealed, LEGS[leg].purpose);
  return text ? (linkSchema.safeParse(JSON.parse(text)).data ?? null) : null;
}

export function sameState(expected: string, received: string | null): boolean {
  const [a, b] = [Buffer.from(expected), Buffer.from(received ?? "")];
  return a.length === b.length && timingSafeEqual(a, b);
}
