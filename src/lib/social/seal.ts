import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Seals the social account tokens, the login-callback cookie and the ticket of a video about to
 * be published — AES-256-GCM, with the key only in the environment. docs/plano-tiktok-contas.md §7.
 *
 * The authenticated text says what each sealed value is for: a cookie does not open as a
 * token, nor one account's token in the place of another's.
 */

export type SocialEnvironment = "live" | "simulated";

export type SealPurpose =
  | readonly ["cookie"]
  | readonly ["copy", SocialEnvironment, userId: string, sessionId: string]
  | readonly ["token", SocialEnvironment, accountId: string, "access" | "refresh"]
  | readonly ["affiliate-cookie"]
  | readonly ["affiliate-token", SocialEnvironment, userId: string, creatorId: string, "access" | "refresh"]
  | readonly ["affiliate-product", SocialEnvironment, userId: string, accountId: string];

const ALGORITHM = "aes-256-gcm";
/** Goes first and is authenticated too: it is what lets the format change one day. */
const VERSION = 1;
const NONCE_BYTES = 12;
const TAG_BYTES = 16;
const HEADER_BYTES = 1 + NONCE_BYTES + TAG_BYTES;

function readKey(): Buffer {
  const key = Buffer.from(process.env.SOCIAL_TOKEN_KEY ?? "", "base64");
  if (key.length !== 32) throw new Error("SOCIAL_TOKEN_KEY is missing or is not 32 bytes in base64");
  return key;
}

const authenticated = (purpose: SealPurpose) => Buffer.from(JSON.stringify([VERSION, ...purpose]));

export function seal(text: string, purpose: SealPurpose): string {
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv(ALGORITHM, readKey(), nonce, { authTagLength: TAG_BYTES });
  cipher.setAAD(authenticated(purpose));
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);

  return Buffer.concat([Buffer.of(VERSION), nonce, cipher.getAuthTag(), body]).toString("base64url");
}

/** `null` when it does not open: the caller stops there, writing and deleting nothing (§6.5). */
export function unseal(sealed: string, purpose: SealPurpose): string | null {
  const key = readKey();
  const bytes = Buffer.from(sealed, "base64url");
  if (bytes[0] !== VERSION || bytes.length < HEADER_BYTES) return null;

  try {
    const decipher = createDecipheriv(ALGORITHM, key, bytes.subarray(1, 1 + NONCE_BYTES), {
      authTagLength: TAG_BYTES,
    });
    decipher.setAAD(authenticated(purpose));
    decipher.setAuthTag(bytes.subarray(1 + NONCE_BYTES, HEADER_BYTES));
    return Buffer.concat([decipher.update(bytes.subarray(HEADER_BYTES)), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
