import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * The limits of signing in and signing up, for whoever has no session yet.
 *
 * The pair counts an e-mail at one address, never an e-mail alone: that would let anyone
 * lock the owner out from anywhere.
 */
const LIMITS = { address: 20, pair: 10 } as const;
const WINDOW_SECONDS = 900;
const TIMEOUT_MS = 5_000;

type Refusal = { status: "limited"; minutes: number } | { status: "unavailable" };

/**
 * `null` when the person may go on. The address goes first and stops everything when it refuses:
 * otherwise a blocked address could still write one row per invented e-mail.
 */
export async function takeLoginAttempt(email?: string): Promise<Refusal | null> {
  const address = await readAddress();
  if (!address) {
    console.error("Login attempts: the request came without an address");
    return { status: "unavailable" };
  }

  return (await take("address", address)) ?? (email === undefined ? null : take("pair", address, email));
}

/**
 * Read from Vercel's own header. Next fills `x-forwarded-for` by itself when it is missing, and
 * everyone would share one count. Outside Vercel there is no such header, so development is fixed.
 */
async function readAddress(): Promise<string | null> {
  const { NODE_ENV, VERCEL_ENV } = process.env;
  if (NODE_ENV === "development" && !VERCEL_ENV) return "localhost";
  return (await headers()).get("x-vercel-forwarded-for");
}

/** No answer from the database means no. */
async function take(kind: keyof typeof LIMITS, ...fields: string[]): Promise<Refusal | null> {
  try {
    const { data, error } = await createSupabaseAdminClient()
      .rpc("take_login_attempt", {
        p_key: keyOf(kind, fields),
        p_limit: LIMITS[kind],
        p_window_seconds: WINDOW_SECONDS,
      })
      .abortSignal(AbortSignal.timeout(TIMEOUT_MS));

    if (!error && data === 0) return null;
    if (!error && data > 0) return { status: "limited", minutes: Math.ceil(data / 60) };
  } catch {
    // The key is missing on the server: the same answer, and the same line below.
  }

  console.error("Login attempts: the counter did not answer");
  return { status: "unavailable" };
}

/**
 * Neither the address nor the e-mail reaches the database, only this digest. The secret is the
 * one the server already needs to write there; changing it only restarts the counts.
 */
function keyOf(kind: string, fields: string[]): string {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "")
    .update(JSON.stringify(["login-attempt:v1", kind, ...fields]))
    .digest("hex");
}
