/** What the accounts and publish windows send, receive and may be refused. Types only: safe to import in the browser. */

export type LinkedAccount = {
  id: string;
  /** Both stay null until TikTok answers them: the account is linked all the same. */
  displayName: string | null;
  username: string | null;
  /** `needs_login`: link again. `revoking`: unlinking is not confirmed yet. */
  status: "active" | "needs_login" | "revoking";
  /** Only while `revoking`: when the data must be gone. */
  deleteBy: string | null;
  /** The first time: linking again does not change it. */
  linkedAt: string;
  /** What the person let us do in TikTok, as we last knew: it may still say no. */
  canPublish: boolean;
  canDraft: boolean;
  /** The projects that chose it. Unlinking leaves all of them without an account. */
  projects: { id: string; name: string }[];
};

/** The screen a login starts from, and the only places it may come back to. */
export type LinkOrigin =
  | { screen: "flow"; projectId: string; flowId: string }
  | { screen: "new-project" }
  | { screen: "account" };

/**
 * Why any of the actions says no.
 * - `signed-out`: no session
 * - `not-allowed`: not the owner's account
 * - `unavailable`: this server has no TikTok keys, or may not use them
 * - `too-many`: over the limit
 * - `not-found`: the project, the flow or the account is not this person's
 * - `failed`: our database did not answer
 */
export type SocialRefusal = "signed-out" | "not-allowed" | "unavailable" | "too-many" | "not-found" | "failed";

type Refused<Reason> = { ok: false; reason: Reason };

export type AccountsResult = { ok: true; accounts: LinkedAccount[] } | Refused<SocialRefusal>;

/** It only returns when refused: otherwise the server redirects to TikTok. */
export type StartLinkResult = Refused<SocialRefusal | "revoking">;

export type ChooseResult = { ok: true } | Refused<SocialRefusal | "revoking">;

export type UnlinkResult =
  | { ok: true; outcome: "unlinked" }
  /** TikTok did not confirm: nothing was deleted. */
  | { ok: true; outcome: "pending"; deleteBy: string | null }
  /** `sending`: a video is on its way to this account right now. */
  | Refused<SocialRefusal | "sending">;

/**
 * The account that promotes stores' products. TikTok authorizes it apart from the publishing one,
 * so it is linked on a second trip, from a publishing account that is already linked.
 */
export type AffiliateAccount = {
  id: string;
  /** Without «@». Null until TikTok answers: the account is linked all the same. */
  username: string | null;
  /**
   * - `needs-login`: link again. The publishing account is not affected
   * - `missing-permission`: the person left out the access to search products. They link again and
   *   leave everything on
   * - `not-released`: TikTok does not let this account promote products yet
   * - `unknown`: TikTok did not say. Never show it as «not an affiliate»
   */
  status: "ready" | "needs-login" | "missing-permission" | "not-released" | "unknown";
  /** The publishing account it goes with, never guessed by the @. Null once that one is unlinked. */
  publishingAccountId: string | null;
  linkedAt: string;
};

export type AffiliateAccountsResult = { ok: true; accounts: AffiliateAccount[] } | Refused<SocialRefusal>;

/** Everything of it here is deleted at once. The person still takes the access away in TikTok. */
export type AffiliateUnlinkResult = { ok: true } | Refused<SocialRefusal>;

/** TikTok orders by the promotional price, which it does not show us. */
export type ProductSort = "best-sellers" | "highest-commission" | "lowest-price";

/** A product to promote, as TikTok lists it. Whatever it did not say, or said oddly, is `null`. */
export type ShopProduct = {
  /** Text: its 19 digits do not fit a number. */
  id: string;
  title: string;
  shopName: string | null;
  /** TikTok's own address, which expires: to show in the list, and never to keep. */
  imageUrl: string | null;
  /** The original price. TikTok does not tell us the promotional one. */
  price: { minCents: number; maxCents: number } | null;
  /** 1500 is 15%. */
  commissionBps: number | null;
  /** TikTok's own estimate for each sale: never one of ours. */
  commissionCents: number | null;
  unitsSold: number | null;
  /** What `takeShopProduct` asks for. It opens only for this person and account, for an hour. */
  ticket: string;
};

/**
 * Why the shop did not answer with what was asked.
 * - `needs-login`: link the affiliate account again
 * - `missing-permission`: the person left the product search out. Link again, with everything on
 * - `not-released`: TikTok has not opened the shop to this account
 * - `slow-down`: too many searches for TikTok. `seconds` when it said how long to wait
 * - `no-answer`: TikTok did not answer, or not in a way we can read. Trying again is safe
 */
export type ProductSearchResult =
  /** `nextPage` goes back with the same `query` and `sort`; `null` is the end. */
  | { ok: true; products: ShopProduct[]; nextPage: string | null }
  | { ok: false; reason: "slow-down"; seconds: number | null }
  | Refused<SocialRefusal | "needs-login" | "missing-permission" | "not-released" | "no-answer">;

/**
 * - `expired`: over an hour since the search. Search again
 * - `photo-failed`: the photo did not come, and nothing was kept. Trying again is safe
 */
export type TakeProductResult =
  | { ok: true; product: { id: string; title: string; shopName: string | null; assetId: string } }
  | Refused<SocialRefusal | "expired" | "photo-failed">;

/**
 * How a login ended, in `?contas=<this>` of the screen it started from: `/studio?p=…&f=…`, `/`
 * or `/conta`. `linked` stands even when the project could not choose the account: the list
 * tells, because the project is not among the account's `projects`.
 * - `denied`: the person, or TikTok, said no
 * - `expired`: more than ten minutes, or an answer that was already used
 * - `too-many`: over the limit; nothing was linked
 * - `missing-permission`: neither publishing nor sending drafts was allowed, or a permission it
 *   already had, other than drafts, was left out. A new account is in the list as `revoking`:
 *   finish unlinking it, then link again
 * - `other-account`: «Ligar de novo» came back with a different account, or the one expected is
 *   no longer here. TikTok keeps the new access: same instruction as `unconfirmed`
 * - `revoking`: finish unlinking first
 * - `unconfirmed`: TikTok may have given access that is not stored here. Check the list; if the
 *   account is not there, link again or take the access away in TikTok
 * - `failed`: nothing changed; try again
 * The affiliate account ends only as `linked`, `denied`, `expired`, `too-many`, `unconfirmed` or
 * `failed`.
 */
export type LinkOutcome =
  | "linked"
  | "denied"
  | "expired"
  | "too-many"
  | "missing-permission"
  | "other-account"
  | "revoking"
  | "unconfirmed"
  | "failed";

/** Everything `?contas=` may say. `not-chosen`: the new project was born without its account. */
export type AccountsMessage = LinkOutcome | "not-chosen";

/** The account's own answers, asked now: name, photo and what it allows. The photo's address dies in two hours. */
export type TikTokCreator = {
  nickname: string;
  username: string;
  avatarUrl: string;
  /** In TikTok's words and order. Only `SELF_ONLY` publishes; without it, the account cannot now. */
  privacyOptions: string[];
  commentOff: boolean;
  duetOff: boolean;
  stitchOff: boolean;
  maxSeconds: number;
};

/** Measured from the file that will be sent, never from the database. */
export type CopyMeasures = { seconds: number; width: number; height: number; fps: number; hasSound: boolean };

/** `size` is about the sides of the picture, and never the weight of the file. */
export type VideoProblem = "format" | "codec" | "size" | "fps" | "duration";

/**
 * - `sending`: on its way, for two minutes at most
 * - `delivered`: only a draft. TikTok told the person, in its app, to finish and publish it
 * - `failed`: nothing was published, and another click may try again, with a new preview
 * - `blocked`: refused for good
 * - `unknown`: TikTok did not answer. It may still appear
 * Only `failed` lets this video go again to this account while it is linked, as a post or as a draft.
 */
export type PostState =
  | { status: "sending" | "processing" | "delivered" | "published" | "unknown"; reason: null }
  | { status: "failed"; reason: "public-account" | "later" | "login" | "video" | "delivery" | "other" }
  | { status: "blocked"; reason: "spam" | "banned" | "access-removed" | "other" };

export type TikTokPost = PostState & {
  id: string;
  assetId: string;
  accountId: string;
  username: string | null;
  /** Sent as a draft: the person publishes it, or not, in TikTok's app. */
  draft: boolean;
  createdAt: string;
  /** When the state was last heard from TikTok, or written here. */
  checkedAt: string;
};

/** `copy` is the ticket: it opens only here, for an hour, and serves a single send. */
export type OpenPublishResult =
  | { ok: true; previewUrl: string; copy: string; video: CopyMeasures }
  /** `video` is null when the file could not be read. */
  | { ok: false; reason: "video-unfit"; problems: VideoProblem[]; video: CopyMeasures | null }
  | Refused<SocialRefusal | "not-a-video">;

/**
 * Why an account cannot publish, or send a draft, now. Nothing was sent.
 * - `needs-permission`: linked without the permission for this. Linking again asks for it
 * - `later`: over TikTok's limit
 * - `banned`: TikTok does not let it publish
 * - `no-answer`: TikTok did not answer, or not in a way we can read
 */
export type CreatorRefusal = "needs-login" | "needs-permission" | "revoking" | "later" | "banned" | "no-answer";

export type CreatorResult = { ok: true; creator: TikTokCreator } | Refused<SocialRefusal | CreatorRefusal>;

export type PublishInput = {
  accountId: string;
  copy: string;
  /** The @ that was on the screen: if it is another one by now, nothing is sent. */
  username: string;
  /** Up to 2,200, counted as `.length` does. */
  caption: string;
  privacy: "SELF_ONLY";
  allowComment: boolean;
  allowDuet: boolean;
  allowStitch: boolean;
  /** The switch. On, it needs `ownBrand`: there is no other brand in a private post. */
  commercial: boolean;
  ownBrand: boolean;
  aiLabel: boolean;
};

/** Only the video goes: caption, audience and the AI label are chosen in TikTok's app. */
export type DraftInput = Pick<PublishInput, "accountId" | "copy">;

/** Of a post and of a draft. */
export type PublishResult =
  /** The click was sent, or may have been: `post.status` tells. */
  | { ok: true; post: TikTokPost }
  /** This video already went to this account; `post` is that one. */
  | { ok: false; reason: "already-sent"; post: TikTokPost }
  /**
   * Nothing was sent.
   * - `preview-expired`: over an hour, already used, or the copy is gone
   * - `private-off`: the account does not offer `SELF_ONLY` now
   */
  | Refused<SocialRefusal | CreatorRefusal | "preview-expired" | "account-changed" | "too-long" | "private-off">;

/** When TikTok does not answer, the post comes as it was, with the old `checkedAt`. */
export type PostStatusResult = { ok: true; post: TikTokPost } | Refused<SocialRefusal>;

/**
 * For when the answer to a click never reached the screen.
 * - `not-sent`: said once. That ticket will never send, so opening again is safe
 * - `unsure`: do not offer another send
 */
export type CheckSendResult =
  | { ok: true; result: "found"; post: TikTokPost }
  | { ok: true; result: "not-sent" | "unsure" }
  | Refused<SocialRefusal>;
