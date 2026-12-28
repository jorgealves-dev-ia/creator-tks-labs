import "server-only";

import { createHash } from "node:crypto";

import type { PasswordProblem } from "./form-state";

/** For a NEW password only. Whoever already has one keeps signing in with it. */
const MIN_CHARACTERS = 12;
/** Where Supabase stops, and it counts bytes: an accented letter takes two. */
const MAX_BYTES = 72;
const TIMEOUT_MS = 2_000;

export function findLengthProblem(password: string): PasswordProblem | undefined {
  if ([...password].length < MIN_CHARACTERS) return "too-short";
  if (Buffer.byteLength(password) > MAX_BYTES) return "too-long";
}

/**
 * Asks Pwned Passwords, which receives five characters of a digest and never the password.
 * No answer in time means the password is accepted: an outside service must not stop sign-ups.
 */
export async function isLeaked(password: string): Promise<boolean> {
  const digest = createHash("sha1").update(password).digest("hex").toUpperCase();

  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${digest.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = await response.text();

    if (response.ok && /^[0-9A-F]{35}:\d+/.test(body)) {
      // Padding lines come with a count of zero, and do not count.
      return new RegExp(`^${digest.slice(5)}:0*[1-9]`, "m").test(body);
    }
  } catch {
    // Same answer below. The error is not logged: it may carry the address, with the five characters.
  }

  console.error("Leaked password check did not answer; the password was accepted");
  return false;
}
