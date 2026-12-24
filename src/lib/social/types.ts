/** What the accounts window receives and may be refused. Types only: safe to import in the browser. */

export type LinkedAccount = {
  id: string;
  /** Both stay null until TikTok answers them: the account is linked all the same. */
  displayName: string | null;
  username: string | null;
  /** `needs_login`: link again. `revoking`: unlinking is not confirmed yet. */
  status: "active" | "needs_login" | "revoking";
  /** Only while `revoking`: when the data must be gone. */
  deleteBy: string | null;
  linkedAt: string;
};

/**
 * Why any of the three actions says no.
 * - `signed-out`: no session
 * - `not-allowed`: not the owner's account
 * - `unavailable`: this server has no TikTok keys, or may not use them
 * - `too-many`: over the limit
 * - `not-found`: the client, the flow or the account is not this person's
 * - `failed`: our database did not answer
 */
export type SocialRefusal = "signed-out" | "not-allowed" | "unavailable" | "too-many" | "not-found" | "failed";

type Refused<Reason> = { ok: false; reason: Reason };

export type AccountsResult = { ok: true; accounts: LinkedAccount[] } | Refused<SocialRefusal>;

/** It only returns when refused: otherwise the server redirects to TikTok. */
export type StartLinkResult = Refused<SocialRefusal | "revoking">;

export type UnlinkResult =
  | { ok: true; outcome: "unlinked" }
  /** TikTok did not confirm: nothing was deleted. */
  | { ok: true; outcome: "pending"; deleteBy: string | null }
  /** `sending`: a video is on its way to this account right now. */
  | Refused<SocialRefusal | "sending">;

/**
 * How a login ended, in `/studio?p=…&f=…&contas=<this>`.
 * - `denied`: the person, or TikTok, said no
 * - `expired`: more than ten minutes, or an answer that was already used
 * - `too-many`: over the limit; nothing was linked
 * - `missing-permission`: publishing, or a permission it already had, was left out. A new
 *   account is in the list as `revoking`: finish unlinking it, then link again
 * - `other-account`: «Ligar de novo» came back with a different account, or the one expected is
 *   no longer here. TikTok keeps the new access: same instruction as `unconfirmed`
 * - `other-client`: the account is linked to another client
 * - `revoking`: finish unlinking first
 * - `unconfirmed`: TikTok may have given access that is not stored here. Check the list; if the
 *   account is not there, link again or take the access away in TikTok
 * - `failed`: nothing changed; try again
 */
export type LinkOutcome =
  | "linked"
  | "denied"
  | "expired"
  | "too-many"
  | "missing-permission"
  | "other-account"
  | "other-client"
  | "revoking"
  | "unconfirmed"
  | "failed";
