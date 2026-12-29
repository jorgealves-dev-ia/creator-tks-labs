"use client";

import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref, type SyntheticEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { create } from "zustand";

import { InputsSwitch } from "@/components/nodes/reference-strip";
import { accountName, OPEN_ACCOUNTS, TripDialog, useTrip } from "@/components/social/tiktok-accounts";
import { Button } from "@/components/ui/button";
import { useCanvasStore } from "@/lib/canvas/store";
import { useLeaveCanvas } from "@/lib/canvas/use-autosave";
import { formatDayAndTime } from "@/lib/format/date";
import { t } from "@/lib/i18n/pt-BR";
import {
  checkSend,
  chooseTikTokAccount,
  openPublish,
  publishVideo,
  readPostStatus,
  readTikTokAccounts,
  readTikTokCreator,
  sendDraft,
} from "@/lib/social/actions";
import type { AccountsResult, LinkedAccount, PostState, TikTokPost } from "@/lib/social/types";

const copy = t.tiktokPublish;
/** The words of a draft: the direct ones, with what changes. */
const DRAFT = {
  ...copy,
  ...copy.draft,
  status: { ...copy.status, ...copy.draft.status },
  statusNote: { ...copy.statusNote, ...copy.draft.statusNote },
  failed: { ...copy.failed, ...copy.draft.failed },
};
const wordsOf = (draft: boolean) => (draft ? DRAFT : copy);
/** Every «no» of every action. A reason added on the server without a sentence fails the typecheck. */
const REFUSALS = { ...t.tiktokAccounts.refusals, ...copy.refusals };

/** Two choices the owner has not confirmed yet (25/12/2026). Change them here and nowhere else. */
const ASSUMED = {
  /** The caption is born empty. */
  caption: "",
  /** Changing the account in the window is for this video alone: the project keeps its own. */
  switchOnlyThisVideo: true,
};

/** A send whose answer the screen does not have. Kept by video, and lost on reload on purpose. */
type Send = { accountId: string; copy: string; draft: boolean; stage: "sending" | "lost" | "unsure" | "not-sent" };

const useTikTok = create<{ posts: TikTokPost[]; sends: Record<string, Send | undefined> }>(() => ({
  posts: [],
  sends: {},
}));

/** The posts the page read: one read for every card. */
export const seedTikTokPosts = (posts: TikTokPost[]) => useTikTok.setState({ posts });

/** How far a send has gone: it never goes back. A new state without a number fails the typecheck. */
const RANK: Record<PostState["status"], 0 | 1 | 2> = {
  sending: 0,
  processing: 0,
  delivered: 1,
  published: 2,
  failed: 2,
  blocked: 2,
  unknown: 2,
};
const underWay = (post: TikTokPost) => RANK[post.status] === 0;

const keep = (post: TikTokPost) =>
  useTikTok.setState((state) => {
    const known = state.posts.find((other) => other.id === post.id);
    // A late answer never takes back what was already read.
    if (known && RANK[post.status] < RANK[known.status]) return state;
    return { posts: [post, ...state.posts.filter((other) => other.id !== post.id)] };
  });

const setSend = (assetId: string, send?: Send) =>
  useTikTok.setState((state) => ({ sends: { ...state.sends, [assetId]: send } }));

const sendOf = (assetId: string) => useTikTok.getState().sends[assetId];

/**
 * Asks how a post on its way is going, every so often, until it ends. Past `limit` since the
 * send it stops asking: a page left open does not ask forever.
 */
function useFollow(post: TikTokPost | undefined, every: number, limit = Infinity) {
  const id = post && underWay(post) ? post.id : null;
  const since = post?.createdAt ?? "";

  useEffect(() => {
    if (!id) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const again = () => {
      if (Date.now() - Date.parse(since) > limit) return;
      timer = setTimeout(async () => {
        const result = await readPostStatus({ postId: id }).catch(() => null);
        if (stopped) return;
        if (result?.ok) keep(result.post);
        again();
      }, every);
    };
    again();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id, since, every, limit]);
}

/** A draft already in the app is asked about once, when the window shows it. */
function askIfDelivered(post: TikTokPost | undefined) {
  if (post?.status !== "delivered") return;
  void readPostStatus({ postId: post.id })
    .then((result) => {
      if (result.ok) keep(result.post);
    })
    .catch(() => {});
}

type PublishInput = Parameters<typeof publishVideo>[0];
type DraftInput = Parameters<typeof sendDraft>[0];
type Published = Awaited<ReturnType<typeof publishVideo>>;

/**
 * One click, one call. It lives outside the window, so closing or losing the card changes
 * nothing. After 60 s without an answer the window is released; it is never sent again.
 */
async function send(assetId: string, input: PublishInput | DraftInput): Promise<Extract<Published, { ok: false }> | null> {
  const mine = () => sendOf(assetId)?.copy === input.copy;
  const lose = () => {
    if (mine() && sendOf(assetId)?.stage === "sending") setSend(assetId, { ...sent, stage: "lost" });
  };

  const sent: Send = { accountId: input.accountId, copy: input.copy, draft: !("privacy" in input), stage: "sending" };
  setSend(assetId, sent);
  const timer = setTimeout(lose, 60_000);

  try {
    const result = await ("privacy" in input ? publishVideo(input) : sendDraft(input));
    // A post is a fact, however late it comes.
    if (result.ok) keep(result.post);
    else if (result.reason === "already-sent") keep(result.post);

    // A late refusal does not undo «não saiu».
    if (!mine() || (!result.ok && sendOf(assetId)?.stage === "not-sent")) return null;
    setSend(assetId);
    return result.ok ? null : result;
  } catch {
    lose();
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** «Conferir o envio»: the ticket goes, and only the server says which of the three it is. */
async function check(assetId: string) {
  const asked = sendOf(assetId);
  if (!asked) return;

  const result = await checkSend({ copy: asked.copy }).catch(() => null);

  // Answered meanwhile, or «não saiu» already said: it is said once and stays.
  const now = sendOf(assetId);
  if (now?.copy !== asked.copy || now.stage === "not-sent") return;

  if (result?.ok && result.result === "found") {
    keep(result.post);
    setSend(assetId);
  } else {
    setSend(assetId, { ...asked, stage: result?.ok && result.result === "not-sent" ? "not-sent" : "unsure" });
  }
}

const copying = new Map<string, Promise<Opened>>();

/** The copy being made of each video, so that a window opened meanwhile waits for it. */
function openCopy(assetId: string) {
  const running = openPublish({ assetId })
    .catch((): Opened => ({ ok: false, reason: "failed" }))
    .finally(() => copying.delete(assetId));
  copying.set(assetId, running);
  return running;
}

const latest = (posts: TikTokPost[], assetId: string, accountId?: string) =>
  posts
    .filter((post) => post.assetId === assetId && (!accountId || post.accountId === accountId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

const handle = (username: string | null) => (username ? `@${username}` : copy.unnamed);

const linked = (account: LinkedAccount) =>
  `${accountName(account)} · ${t.tiktokAccounts.linkedAt(formatDayAndTime(account.linkedAt))}`;

/** In the list: when the name is missing or repeats, the hour it was linked tells them apart. */
const called = (account: LinkedAccount, all: LinkedAccount[]) => {
  const name = accountName(account);
  const alike = all.some((other) => other.id !== account.id && accountName(other) === name);
  return alike || !(account.displayName || account.username) ? linked(account) : name;
};

/** «12 s», «11 min 40 s». */
function length(seconds: number) {
  const total = Math.ceil(seconds);
  return total < 60 ? `${total} s` : `${Math.floor(total / 60)} min ${total % 60} s`;
}

/** «TikTok @conta · processando · 25/12/2026, 14:02», or nothing before the first try. */
function cardLine(send: Send | undefined, post: TikTokPost | undefined) {
  if (send) {
    return { busy: send.stage === "sending", done: false, text: copy.card(wordsOf(send.draft).cardStage[send.stage]) };
  }
  if (!post) return null;
  return {
    busy: underWay(post),
    done: post.status === "published" || post.status === "delivered",
    text: copy.card(handle(post.username), wordsOf(post.draft).cardStatus[post.status], formatDayAndTime(post.checkedAt)),
  };
}

/** The green check. `size` is a Tailwind size. */
function Check({ size }: { size: string }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-positive text-canvas ${size}`}>
      <svg viewBox="0 0 12 12" className="size-[65%]">
        <path d="M2.5 6.5l2.3 2.3L9.5 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** It turns for exactly as long as the send is on its way. */
const Spin = ({ size }: { size: string }) => (
  <span aria-hidden className={`shrink-0 animate-spin rounded-full border-2 border-accent border-t-transparent ${size}`} />
);

const Warn = ({ size }: { size: string }) => (
  <svg viewBox="0 0 12 12" aria-hidden className={`shrink-0 ${size}`}>
    <path d="M6 1.5l5 9H1zM6 5v2.4M6 9v.1" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const STEPS = ["sending", "processing", "published"] as const;
type Step = (typeof STEPS)[number];

/**
 * The video and where it is. No percentage: TikTok gives none. The sentence drawn below says the
 * same to a screen reader.
 */
function Progress({ at, videoUrl, steps }: { at: Step; videoUrl: string; steps: Record<Step, string> }) {
  const now = STEPS.indexOf(at);
  const over = at === "published";

  return (
    <div aria-hidden className="flex items-center gap-4">
      <div className="relative shrink-0 overflow-hidden rounded-lg border border-line bg-canvas">
        <video
          src={`${videoUrl}#t=0.1`}
          muted
          playsInline
          preload="metadata"
          tabIndex={-1}
          className="pointer-events-none aspect-[9/16] w-24 object-contain"
        />
        {over ? null : <span className="animate-result-bar absolute bottom-0 left-0 h-[3px] w-1/3 bg-accent" />}
      </div>
      <ol className="min-w-0 space-y-3 text-[13px]">
        {STEPS.map((step, index) => (
          <li
            key={step}
            className={`flex items-center gap-2.5 transition-colors ${index === now ? "text-ink" : "text-ink-muted"}`}
          >
            {over || index < now ? (
              <span className={index === now ? "animate-result-in" : undefined}>
                <Check size="size-5" />
              </span>
            ) : index === now ? (
              <Spin size="size-5" />
            ) : (
              <span className="size-5 shrink-0 rounded-full border-2 border-line-strong" />
            )}
            {steps[step]}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Act({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <Button variant="ghost" className="border border-line px-3 py-1.5 text-xs" disabled={disabled} onClick={onClick}>
      {label}
    </Button>
  );
}

/** A native checkbox: `note` is what it does, `off` is why it cannot be ticked. */
function Box({
  label,
  note,
  checked,
  onChange,
  off,
}: {
  label: string;
  note?: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  off?: string;
}) {
  return (
    <label className={`flex items-start gap-2 ${off ? "text-ink-faint" : "text-ink"}`}>
      <input
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 accent-accent"
        checked={!off && checked}
        disabled={!!off}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>
        {label}
        {note || off ? (
          <span className="block text-[11px] text-ink-muted">{[note, off].filter(Boolean).join(" ")}</span>
        ) : null}
      </span>
    </label>
  );
}

/** A «no» takes the focus the moment it is drawn, which also brings it into view. Never from
 * someone writing the caption: the rest of what they type would be lost. */
const REFUSAL = {
  role: "alert",
  tabIndex: -1,
  ref: (element: HTMLElement | null) => {
    if (document.activeElement?.tagName !== "TEXTAREA") element?.focus();
  },
} as const;

/** The sentence about the send: it takes the focus when the button that was pressed is gone. */
function Say({ ref, text, note }: { ref: Ref<HTMLParagraphElement>; text: string; note?: string }) {
  return (
    <p ref={ref} tabIndex={-1} role="status" className="leading-relaxed text-ink focus:outline-none">
      {note ? (
        <>
          <span className="block text-sm font-medium">{text}</span>{" "}
          <span className="block text-ink-muted">{note}</span>
        </>
      ) : (
        text
      )}
    </p>
  );
}

/** The button on a ready video and its line. Drawn for the owner only. */
export function TikTokPublish({ assetId, videoUrl }: { assetId: string; videoUrl: string }) {
  const posts = useTikTok((state) => state.posts);
  const sent = useTikTok((state) => state.sends[assetId]);

  const [open, setOpen] = useState(false);
  const begin = useRef<() => void>(null);
  const last = latest(posts, assetId);
  const line = cardLine(sent, last);
  // «Pode fechar esta janela»: the card goes on asking, less often, for an hour. Open, the window asks.
  useFollow(open ? undefined : last, 30_000, 3_600_000);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        // The click itself starts the loading, never an effect: an effect runs twice in strict
        // mode. flushSync draws the window first, so there is something to start.
        onClick={() => {
          flushSync(() => setOpen(true));
          begin.current?.();
        }}
        className="nodrag w-full border-t border-line py-2 text-[11px] font-medium text-ink-muted hover:bg-surface-hover hover:text-ink"
      >
        {copy.button}
      </button>
      {open ? (
        <PublishWindow assetId={assetId} videoUrl={videoUrl} begin={begin} onClose={() => setOpen(false)} />
      ) : null}
      {line ? (
        <p
          className={`flex items-start gap-1.5 px-3 pb-1.5 text-[10px] leading-snug ${
            line.busy || line.done ? "text-ink-muted" : "text-warning"
          }`}
        >
          {line.busy ? <Spin size="size-3.5" /> : line.done ? <Check size="size-3.5" /> : <Warn size="size-3.5" />}
          <span className="min-w-0">{line.text}</span>
        </p>
      ) : null}
    </>
  );
}

type Opened = Awaited<ReturnType<typeof openPublish>>;
type Consulted = Awaited<ReturnType<typeof readTikTokCreator>>;
type Refused = Extract<Published, { ok: false }>;

/** What the person chooses. Changing the account clears it. */
const CHOICES = {
  privacy: "",
  comment: false,
  duet: false,
  stitch: false,
  commercial: false,
  ownBrand: false,
};

/** Lives only while open: closing forgets all of it. A send without an answer is kept outside. */
function PublishWindow({
  assetId,
  videoUrl,
  begin,
  onClose,
}: {
  assetId: string;
  videoUrl: string;
  begin: Ref<() => void>;
  onClose: () => void;
}) {
  const projectId = useCanvasStore((state) => state.projectId);
  const posts = useTikTok((state) => state.posts);
  const sent = useTikTok((state) => state.sends[assetId]);

  const [accounts, setAccounts] = useState<AccountsResult | null>(null);
  const [accountId, setAccountId] = useState("");
  const [preview, setPreview] = useState<Opened | null>(null);
  /** The answer about one account, or the «no» the click got: another account's is not shown. */
  const [consulted, setConsulted] = useState<{ accountId: string; result: Consulted | Refused } | null>(null);
  /** «Como enviar». Direct until the person says otherwise: nothing else changes it. */
  const [draft, setDraft] = useState(false);
  /** The same, for what is read after an answer arrives. */
  const drafting = useRef(false);
  const [choices, setChoices] = useState(CHOICES);
  const [caption, setCaption] = useState(ASSUMED.caption);
  const [aiLabel, setAiLabel] = useState(true);
  const [refused, setRefused] = useState<string | null>(null);
  const [retried, setRetried] = useState<string | null>(null);
  /** «Publicar em outra conta» was asked while this account was on the screen. */
  const [another, setAnother] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [loading, setLoading] = useState(false);
  /** Each loading, consultation and closing is a new turn: an answer of an older one is dropped. */
  const turn = useRef(0);
  const status = useRef<HTMLParagraphElement>(null);
  const home = useRef<HTMLDivElement>(null);
  const trip = useTrip();
  const leaveCanvas = useLeaveCanvas();
  const [saving, setSaving] = useState(false);

  const list = accounts?.ok ? accounts.accounts : null;
  const creator = consulted?.accountId === accountId ? consulted.result : null;
  const found = accountId ? latest(posts, assetId, accountId) : undefined;
  /** A post of this video in this account takes the place of the form. */
  const post = found && !(found.status === "failed" && retried === found.id) ? found : undefined;
  // Only once the list is in: before it there is no sentence to take the focus.
  const step = sent?.stage ?? (list && post?.status) ?? "";

  useFollow(post, 10_000);

  // The button that was pressed is gone: the sentence about the send takes the focus. A «no»
  // drawn with it keeps it.
  useEffect(() => {
    if (step && document.activeElement?.getAttribute("role") !== "alert") status.current?.focus();
  }, [step]);

  // What had the focus is gone and nothing else took it: it stays in the window.
  useEffect(() => {
    if (document.activeElement === document.body) home.current?.focus({ preventScroll: true });
  });

  async function consult(id: string) {
    const mine = ++turn.current;
    setConsulted(null);
    // A draft asks nothing about the account: TikTok only answers who can publish.
    if (drafting.current) return;
    const result = await readTikTokCreator({ accountId: id }).catch(
      (): Consulted => ({ ok: false, reason: "failed" }),
    );
    if (mine !== turn.current || drafting.current) return;
    setConsulted({ accountId: id, result });
    if (!result.ok) return;
    // What the account no longer offers is unticked for real, not just hidden.
    const now = result.creator;
    setChoices((made) => ({
      ...made,
      privacy: now.privacyOptions.includes(made.privacy) ? made.privacy : "",
      comment: made.comment && !now.commentOff,
      duet: made.duet && !now.duetOff,
      stitch: made.stitch && !now.stitchOff,
    }));
  }

  /** From a click: the accounts first, and the video is only copied for one that can publish. */
  async function load(wanted: string) {
    const mine = ++turn.current;
    // Read before asking anything: the answer may come while the accounts are being read.
    const pending = sendOf(assetId);
    // Also before: Next sends the actions one at a time, so the list only answers after the copy.
    const running = copying.get(assetId);
    // From the start, so that a list that fails, or «Abrir de novo» before it, stays there.
    if (pending) setAccountId(pending.accountId);
    setRefused(null);
    setPreview(null);
    setConsulted(null);
    // A list that failed goes too, so that the same «no» is drawn, and read, again.
    setAccounts((was) => (was?.ok ? was : null));
    setLoading(true);

    const read = await readTikTokAccounts().catch((): AccountsResult => ({ ok: false, reason: "failed" }));
    if (mine !== turn.current) return;
    setAccounts(read);
    if (!read.ok) return setLoading(false);

    const active = read.accounts.filter((account) => account.status === "active");
    // A send without an answer holds the window to its account. Else the account asked for, and
    // if it stopped being valid, none: never another in its place. With none asked, the project's.
    const id =
      pending?.accountId ??
      active.find((account) =>
        wanted ? account.id === wanted : account.projects.some((used) => used.id === projectId),
      )?.id ??
      "";
    setAccountId(id);
    if (id !== wanted) setChoices(CHOICES);

    // Nothing to copy with no account that can publish, a send without an answer, or a post there.
    const there = id ? latest(useTikTok.getState().posts, assetId, id) : undefined;
    if (!pending) askIfDelivered(there);
    if (!active.length || pending || (there && there.status !== "failed")) return setLoading(false);

    const opened = await (running ?? openCopy(assetId));
    if (mine !== turn.current) return;
    setLoading(false);
    setPreview(opened);
    if (opened.ok && id) await consult(id);
  }

  // What the card's click starts.
  useImperativeHandle(begin, () => () => void load(""));

  function choose(id: string) {
    setAccountId(id);
    setChoices(CHOICES);
    setRefused(null);
    if (!ASSUMED.switchOnlyThisVideo && projectId && id) void chooseTikTokAccount({ projectId, accountId: id });
    if (!id) return;
    askIfDelivered(latest(posts, assetId, id));
    if (preview?.ok) void consult(id);
    else void load(id);
  }

  /** Changing how it goes clears what was chosen and asked, as changing the account does. */
  function pick(next: boolean) {
    drafting.current = next;
    setDraft(next);
    setChoices(CHOICES);
    setConsulted(null);
    setRefused(null);
    if (!next && accountId && preview?.ok) void consult(accountId);
  }

  /**
   * TikTok asks for a new login while «Contas» still shows the account as linked, with no way
   * to link it again: it is done here. As there, the canvas is saved first, or nobody leaves.
   */
  async function relink() {
    const mine = turn.current;
    setRefused(null);
    setSaving(true);
    const held = await leaveCanvas();
    setSaving(false);
    // Closed while the canvas was being saved: the trip is off.
    if (mine !== turn.current) return;
    if (held) return setRefused(t.tiktokAccounts[held]);

    const { workflowId } = useCanvasStore.getState();
    if (!projectId || !workflowId) return;
    const notice = await trip.go({ origin: { screen: "flow", projectId, flowId: workflowId }, accountId });
    setRefused(notice.text);
  }

  async function publish(input: PublishInput | DraftInput) {
    setRefused(null);
    const at = turn.current;
    const result = await send(assetId, input);
    // The window has moved on: an old answer writes nothing on it.
    if (at !== turn.current) return;

    // A ticket that passed the checks is spent: the next try asks for a new preview.
    // «needs-permission» may come after the ticket was spent: the next try opens the video again.
    const spent = ["already-sent", "preview-expired", "needs-permission"];
    if (!result || spent.includes(result.reason)) setPreview(null);
    if (!result) return;
    if (result.reason === "account-changed") {
      // Said before asking again: changing the account meanwhile takes the sentence away.
      setRefused(REFUSALS[result.reason]);
      return consult(input.accountId);
    }
    if (result.reason === "already-sent" || result.reason === "preview-expired") {
      return setRefused(REFUSALS[result.reason]);
    }
    // Any other «no»: said where the account is, and no «Publicar» until it is checked again.
    setConsulted({ accountId: input.accountId, result });
  }

  async function checkNow() {
    setChecking(true);
    await check(assetId);
    setChecking(false);
    setPreview(null); // «Conferir» spends the ticket, even when the send was refused meanwhile.
  }

  function close() {
    turn.current += 1;
    onClose();
  }

  const toAccounts = () => {
    close();
    window.dispatchEvent(new Event(OPEN_ACCOUNTS));
  };

  const account = list?.find((entry) => entry.id === accountId);
  /** On its way or published: there is no account to choose here any more. */
  const settled = post !== undefined && (RANK[post.status] < 2 || post.status === "published");
  const elsewhere = list?.some((entry) => entry.status === "active" && entry.id !== accountId) ?? false;
  const info = creator?.ok ? creator.creator : null;
  const video = preview?.ok ? preview.video : null;
  const options = info?.privacyOptions ?? [];
  const commercial = choices.commercial;
  // No button without a copy to send, or for an account TikTok refuses.
  const canSend = video !== null && !(creator && !creator.ok);
  const ownBrand = commercial && choices.ownBrand;
  const words = wordsOf(draft);
  const refusals = draft ? { ...REFUSALS, ...copy.draft.refusals } : REFUSALS;
  /** As we last knew: the server, and TikTok after it, have the last word. */
  const allowed =
    !(account && !(draft ? account.canDraft : account.canPublish)) &&
    !(creator && !creator.ok && creator.reason === "needs-permission");
  // The stored name of the account: a draft does not ask TikTok for it.
  const who =
    info ?? (draft && account ? { nickname: account.displayName, username: account.username, avatarUrl: "" } : null);

  /** Two accounts without @ that read the same in the list, even with the hour they were linked. */
  const twin =
    account !== undefined &&
    !account.username &&
    (list ?? []).some(
      (other) =>
        other.id !== account.id &&
        other.status === "active" &&
        !other.username &&
        called(other, list ?? []) === called(account, list ?? []),
    );

  /** Why the button is off. A draft only needs one account that can be told apart. */
  const blocker = () => {
    if (!accountId) return copy.lock.account;
    if (draft) return twin ? copy.draft.twin : null;
    if (!info || !video) return copy.checkingAccount;
    if (video.seconds > info.maxSeconds) return copy.lock.tooLong(length(video.seconds), length(info.maxSeconds));
    if (!options.includes("SELF_ONLY")) return copy.lock.noPrivate;
    if (!choices.privacy) return copy.lock.privacy;
    if (choices.privacy !== "SELF_ONLY") return copy.lock.onlyPrivate;
    return commercial && !ownBrand ? copy.lock.brand : null;
  };
  const locked = blocker();

  const relinkButton = (
    <Act
      label={saving ? t.tiktokAccounts.saving : trip.leaving ? t.tiktokAccounts.leaving : t.tiktokAccounts.relink}
      disabled={saving || trip.leaving}
      onClick={() => void relink()}
    />
  );

  const progress = (at: Step, text: string, of: typeof copy | typeof DRAFT) => (
    <>
      <Progress at={at} videoUrl={videoUrl} steps={of.steps} />
      <Say ref={status} text={text} note={of.statusNote[at]} />
    </>
  );

  /** Where a draft went, when no account picker is on the screen to say it. */
  const destination = (id: string) => {
    const to = list?.find((entry) => entry.id === id);
    return to ? (
      <p className="text-sm font-medium text-ink">{copy.draft.to(to.username ? `@${to.username}` : linked(to))}</p>
    ) : null;
  };

  /** A send without an answer: no account picker and no «Publicar» until the server says. */
  const pending = ({ stage, draft: asDraft, accountId: to }: Send) => {
    const said = wordsOf(asDraft);
    const where = asDraft ? destination(to) : null;
    if (stage === "sending") {
      return (
        <>
          {where}
          {progress("sending", said.status.sending, said)}
        </>
      );
    }
    if (stage === "not-sent") {
      return (
        <>
          {where}
          <Say ref={status} text={said.notSent} />
          <Act
            label={copy.openAgain}
            onClick={() => {
              setSend(assetId);
              if (asDraft !== draft) pick(asDraft);
              void load(accountId);
            }}
          />
        </>
      );
    }
    return (
      <>
        {where}
        <Say ref={status} text={stage === "lost" ? copy.lost : said.unsure} />
        <Act label={checking ? copy.checking : copy.check} disabled={checking} onClick={() => void checkNow()} />
        {stage === "lost" ? (
          <>
            <p className="text-ink-faint">{copy.checkWaits}</p>
            <p className="text-ink-faint">{copy.reload}</p>
          </>
        ) : null}
      </>
    );
  };

  /** What is said of a post. A new state without a sentence fails the typecheck. */
  const sentence = (of: TikTokPost): ReactNode => {
    const said = wordsOf(of.draft);
    switch (of.status) {
      case "sending":
      case "processing":
        return progress(of.status, said.status[of.status], said);
      case "published":
        return progress("published", said.status.published(handle(of.username)), said);
      case "delivered":
        return (
          <>
            {progress("published", copy.draft.status.delivered, said)}
            <p className="rounded-lg border border-accent bg-accent-soft px-3 py-2 text-sm font-medium leading-relaxed text-ink">
              {copy.draft.youPublish}
            </p>
            <p className="text-[11px] leading-snug text-ink-muted">{copy.draft.noNotice}</p>
            <p className="leading-relaxed text-ink-muted">{copy.draft.ai}</p>
            <p className="leading-relaxed text-ink-faint">{copy.neverAgain}</p>
          </>
        );
      case "failed":
        return <Say ref={status} text={said.failed[of.reason]} />;
      case "blocked":
        return <Say ref={status} text={`${copy.blocked[of.reason]} ${copy.neverAgain}`} />;
      case "unknown":
        return <Say ref={status} text={said.status.unknown} />;
      default:
        return of satisfies never;
    }
  };

  const state = (of: TikTokPost): ReactNode => (
    <>
      {of.draft && settled ? destination(of.accountId) : null}
      {sentence(of)}
      {settled ? (
        <div className="flex flex-wrap gap-2">
          {/* The profile: TikTok gives no address for a private video. */}
          {of.status === "published" && of.username ? (
            <a
              href={`https://www.tiktok.com/@${encodeURIComponent(of.username)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
            >
              {copy.openTikTok}
            </a>
          ) : null}
          <Button
            variant="ghost"
            className="border border-line px-3 py-1.5 text-xs"
            // As «×» does, so that the focus goes back to the card's button.
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          >
            {copy.close}
          </Button>
          {elsewhere && another !== accountId ? (
            <Act label={copy.another} onClick={() => setAnother(accountId)} />
          ) : null}
        </div>
      ) : null}
      {of.status === "failed" && of.reason === "login" ? relinkButton : null}
      {of.status === "failed" ? (
        <Act
          label={copy.retry}
          onClick={() => {
            setRetried(of.id);
            // Tried again the way it went.
            if (of.draft !== draft) pick(of.draft);
            if (!preview?.ok && !loading) void load(accountId);
          }}
        />
      ) : null}
    </>
  );

  const form = () => {
    if (preview && !preview.ok) {
      return (
        <div {...REFUSAL} className="space-y-2 leading-relaxed text-ink-muted focus:outline-none">
          <p>{preview.reason === "video-unfit" ? copy.unfit : REFUSALS[preview.reason]}</p>
          {preview.reason === "video-unfit" ? (
            <ul className="list-inside list-disc">
              {preview.problems.map((problem) => (
                // With no measures the file did not open, and the only problem is the format.
                <li key={problem}>{preview.video ? copy.problems[problem](preview.video) : copy.problems.format()}</li>
              ))}
            </ul>
          ) : (
            <Act label={copy.openAgain} onClick={() => void load(accountId)} />
          )}
        </div>
      );
    }

    if (!allowed) {
      return (
        <>
          <p role="status" className="text-sm leading-relaxed text-ink">{refusals["needs-permission"]}</p>
          {draft && account?.canPublish ? <p className="text-ink-muted">{copy.draft.directWorks}</p> : null}
          {relinkButton}
        </>
      );
    }

    return (
      <>
        {creator && !creator.ok ? (
          <div {...REFUSAL} className="space-y-2 leading-relaxed text-ink-muted focus:outline-none">
            <p>{refusals[creator.reason]}</p>
            {creator.reason === "needs-login" ? (
              relinkButton
            ) : (
              <Act label={copy.retry} onClick={() => void consult(accountId)} />
            )}
          </div>
        ) : null}

        {preview ? (
          <>
            {/* The copy itself, by its signed address: what is seen is what goes. */}
            <video src={preview.previewUrl} controls playsInline className="max-h-[40vh] w-full rounded-lg bg-canvas" />
            {video && !video.hasSound ? <p className="text-ink-faint">{copy.noSound}</p> : null}
          </>
        ) : (
          <>
            {loading ? (
              <p className="text-ink-muted">{copy.preparing}</p>
            ) : (
              <Act label={copy.openAgain} onClick={() => void load(accountId)} />
            )}
          </>
        )}

        {draft ? (
          <>
            <p className="text-sm leading-relaxed text-ink">{copy.draft.goes}</p>
            <p className="leading-relaxed text-ink-muted">{copy.draft.ai}</p>
          </>
        ) : (
          <>
        <label className="block text-ink-muted">
          {copy.caption}
          <textarea
            rows={3}
            maxLength={2200}
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-canvas px-2 py-1.5 text-ink"
          />
          <span className="block text-right text-[11px] text-ink-faint">{caption.length}/2200</span>
        </label>

        {info ? (
          <>
            <label className="block text-ink-muted">
              {copy.privacy}
              <select
                value={choices.privacy}
                onChange={(event) => setChoices({ ...choices, privacy: event.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-2 py-1.5 text-ink"
              >
                <option value="">—</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {copy.privacyOptions[option as keyof typeof copy.privacyOptions] ?? option}
                  </option>
                ))}
              </select>
            </label>
            <p
              aria-live="polite"
              className={`text-[11px] leading-snug ${
                choices.privacy && choices.privacy !== "SELF_ONLY" ? "text-warning" : "text-ink-muted"
              }`}
            >
              {!choices.privacy
                ? copy.privateOnly
                : choices.privacy === "SELF_ONLY"
                  ? copy.privateMeans
                  : copy.privateOnlyWhy}
            </p>
            {options.includes("PUBLIC_TO_EVERYONE") ? <p className="text-warning">{copy.publicAccount}</p> : null}

            <fieldset className="space-y-2">
              <legend className="mb-1 text-ink-muted">{copy.allow}</legend>
              {(["comment", "duet", "stitch"] as const).map((kind) => (
                <Box
                  key={kind}
                  label={copy[kind]}
                  note={copy.allowNotes[kind]}
                  checked={choices[kind]}
                  off={info[`${kind}Off`] ? copy.offHere : undefined}
                  onChange={(value) => setChoices({ ...choices, [kind]: value })}
                />
              ))}
            </fieldset>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink">
                  {copy.commercial}
                  <span className="block text-[11px] text-ink-muted">{copy.commercialNote}</span>
                </span>
                <InputsSwitch
                  on={commercial}
                  label={copy.commercial}
                  hint={copy.commercial}
                  onToggle={() => setChoices({ ...choices, commercial: !commercial })}
                />
              </div>
              {commercial ? (
                <div className="space-y-1 rounded-lg border border-line p-2">
                  <Box
                    label={copy.ownBrand}
                    checked={choices.ownBrand}
                    onChange={(value) => setChoices({ ...choices, ownBrand: value })}
                  />
                  <Box label={copy.otherBrand} checked={false} off={copy.otherBrandOff} />
                  {ownBrand ? <p className="text-ink-muted">{copy.promotional}</p> : null}
                </div>
              ) : null}
            </div>

            <Box label={copy.aiLabel} checked={aiLabel} onChange={setAiLabel} />
          </>
        ) : null}

        <p className="text-ink-faint">{copy.minutes}</p>
          </>
        )}
        {/* Above the button: below it, the reason stayed out of sight with the button in view. */}
        {canSend && locked ? (
          <p id="tiktok-locked" className="text-ink">
            {locked}
          </p>
        ) : null}
        {draft ? null : (
        <p className="text-ink-muted">
          {copy.consent}{" "}
          <a
            href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Music Usage Confirmation
          </a>{" "}
          {copy.consentEnd}
        </p>
        )}

        {canSend ? (
          <span className="block" title={locked ?? undefined}>
            <Button
              className="w-full px-3 py-2"
              disabled={locked !== null}
              aria-describedby={locked ? "tiktok-locked" : undefined}
              onClick={() => {
                if (!preview?.ok) return;
                if (draft) return void publish({ accountId, copy: preview.copy });
                if (!info) return;
                void publish({
                  accountId,
                  copy: preview.copy,
                  username: info.username,
                  caption,
                  privacy: "SELF_ONLY",
                  allowComment: choices.comment,
                  allowDuet: choices.duet,
                  allowStitch: choices.stitch,
                  commercial,
                  ownBrand,
                  aiLabel,
                });
              }}
            >
              {words.button}
            </Button>
          </span>
        ) : null}
      </>
    );
  };

  const body = () => {
    if (sent) return pending(sent);
    if (!accounts) return <p className="text-ink-muted">{copy.checkingAccount}</p>;
    if (!accounts.ok) {
      return (
        <>
          <p {...REFUSAL} className="text-ink-muted focus:outline-none">{REFUSALS[accounts.reason]}</p>
          <Act label={copy.retry} onClick={() => void load(accountId)} />
        </>
      );
    }
    if (!accounts.accounts.some((entry) => entry.status === "active")) {
      const stuck = accounts.accounts.find((entry) => entry.status === "needs_login") ?? accounts.accounts[0];
      return (
        <>
          <p className="text-ink-muted">
            {!stuck ? copy.noAccount : REFUSALS[stuck.status === "needs_login" ? "needs-login" : "revoking"]}
          </p>
          <Act label={copy.toAccounts} onClick={toAccounts} />
        </>
      );
    }

    return (
      <>
        {settled && another !== accountId ? null : (
          <div className="space-y-1">
            <label className="block text-ink-muted">
              {copy.account}
              <select
                // Drawn by «Publicar em outra conta»: the choice is what comes next.
                autoFocus={settled}
                value={accountId}
                disabled={loading || saving || trip.leaving}
                onChange={(event) => choose(event.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-canvas px-2 py-1.5 text-ink"
              >
                <option value="">—</option>
                {accounts.accounts.map((entry) => (
                  <option key={entry.id} value={entry.id} disabled={entry.status !== "active"}>
                    {called(entry, accounts.accounts)}
                    {entry.status === "active" ? "" : ` · ${t.tiktokAccounts.status[entry.status]}`}
                  </option>
                ))}
              </select>
            </label>
            {/* Who receives it, as TikTok answers now. */}
            {who && (who.nickname || who.username) ? (
              <p className="flex items-center gap-2 text-ink">
                {who.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={who.avatarUrl}
                    alt=""
                    className="size-7 shrink-0 rounded-full"
                    onError={(event) => (event.currentTarget.hidden = true)}
                  />
                ) : null}
                <span className="min-w-0 truncate">
                  {who.nickname} <span className="text-ink-muted">{who.username ? `@${who.username}` : ""}</span>
                </span>
              </p>
            ) : null}
            {account ? (
              <p className="text-[11px] text-ink-faint">
                {ASSUMED.switchOnlyThisVideo ? copy.switchForVideo : copy.switchForProject}
              </p>
            ) : null}
          </div>
        )}

        {post ? null : (
          <fieldset className="space-y-2" disabled={saving || trip.leaving}>
            <legend className="mb-1 text-ink-muted">{copy.how}</legend>
            {[false, true].map((way) => (
              <label
                key={String(way)}
                className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${
                  draft === way ? "border-accent bg-accent-soft" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="tiktok-how"
                  className="size-4 shrink-0 accent-accent"
                  checked={draft === way}
                  onChange={() => pick(way)}
                />
                <span>
                  <span className="block text-sm font-medium text-ink">{way ? copy.draft.button : copy.direct.name}</span>
                  <span className="block text-ink-muted">{way ? copy.draft.note : copy.direct.note}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}

        {refused ? <p {...REFUSAL} className="text-warning focus:outline-none">{refused}</p> : null}
        {post ? state(post) : form()}
      </>
    );
  };

  const stop = (event: SyntheticEvent) => event.stopPropagation();

  return createPortal(
    // Outside the card on the page, but still its child for React: nothing reaches it.
    <div className="nodrag nowheel" onClick={stop} onKeyDown={stop} onPointerDown={stop}>
      <TripDialog leaving={sent?.stage === "sending" || trip.leaving} title={copy.title} onClose={close}>
        <div
          ref={home}
          tabIndex={-1}
          // A draft gets the finger-sized buttons of its design.
          className={`space-y-3 text-xs focus:outline-none ${(sent ?? post ?? { draft }).draft ? "max-sm:[&_button]:min-h-11" : ""}`}
        >
          {body()}
        </div>
      </TripDialog>
    </div>,
    document.body,
  );
}
