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
} from "@/lib/social/actions";
import type { AccountsResult, TikTokPost } from "@/lib/social/types";

const copy = t.tiktokPublish;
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
type Send = { accountId: string; copy: string; stage: "sending" | "lost" | "unsure" | "not-sent" };

const useTikTok = create<{ posts: TikTokPost[]; sends: Record<string, Send | undefined> }>(() => ({
  posts: [],
  sends: {},
}));

/** The posts the page read: one read for every card. */
export const seedTikTokPosts = (posts: TikTokPost[]) => useTikTok.setState({ posts });

const underWay = (post: TikTokPost) => post.status === "sending" || post.status === "processing";

const keep = (post: TikTokPost) =>
  useTikTok.setState((state) => {
    const known = state.posts.find((other) => other.id === post.id);
    // A late answer never takes back an end already read.
    if (known && !underWay(known) && underWay(post)) return state;
    return { posts: [post, ...state.posts.filter((other) => other.id !== post.id)] };
  });

const setSend = (assetId: string, send?: Send) =>
  useTikTok.setState((state) => ({ sends: { ...state.sends, [assetId]: send } }));

const sendOf = (assetId: string) => useTikTok.getState().sends[assetId];

type PublishInput = Parameters<typeof publishVideo>[0];
type Published = Awaited<ReturnType<typeof publishVideo>>;

/**
 * One click, one call. It lives outside the window, so closing or losing the card changes
 * nothing. After 60 s without an answer the window is released; it is never sent again.
 */
async function send(assetId: string, input: PublishInput): Promise<Extract<Published, { ok: false }> | null> {
  const mine = () => sendOf(assetId)?.copy === input.copy;
  const lose = () => {
    if (mine() && sendOf(assetId)?.stage === "sending") setSend(assetId, { ...sent, stage: "lost" });
  };

  const sent: Send = { accountId: input.accountId, copy: input.copy, stage: "sending" };
  setSend(assetId, sent);
  const timer = setTimeout(lose, 60_000);

  try {
    const result = await publishVideo(input);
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

/** «12 s», «11 min 40 s». */
function length(seconds: number) {
  const total = Math.ceil(seconds);
  return total < 60 ? `${total} s` : `${Math.floor(total / 60)} min ${total % 60} s`;
}

/** «TikTok @conta · processando · 25/12/2026, 14:02», or nothing before the first try. */
function cardLine(send: Send | undefined, post: TikTokPost | undefined) {
  if (send) return copy.card(copy.cardStage[send.stage]);
  if (!post) return null;
  return copy.card(
    handle(post.username),
    copy.cardStatus[post.status],
    formatDayAndTime(post.checkedAt),
  );
}

function Act({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <Button variant="ghost" className="border border-line px-3 py-1.5 text-xs" disabled={disabled} onClick={onClick}>
      {label}
    </Button>
  );
}

/** A native checkbox; `off` is why it cannot be ticked. */
function Box({
  label,
  checked,
  onChange,
  off,
}: {
  label: string;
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
        {off ? <span className="block text-[11px]">{off}</span> : null}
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
function Say({ ref, text }: { ref: Ref<HTMLParagraphElement>; text: string }) {
  return (
    <p ref={ref} tabIndex={-1} role="status" className="leading-relaxed text-ink focus:outline-none">
      {text}
    </p>
  );
}

/** The button on a ready video and its line. Drawn for the owner only. */
export function TikTokPublish({ assetId }: { assetId: string }) {
  const posts = useTikTok((state) => state.posts);
  const sent = useTikTok((state) => state.sends[assetId]);

  const [open, setOpen] = useState(false);
  const begin = useRef<() => void>(null);
  const line = cardLine(sent, latest(posts, assetId));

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
      {open ? <PublishWindow assetId={assetId} begin={begin} onClose={() => setOpen(false)} /> : null}
      {line ? <p className="px-3 pb-1.5 text-[10px] leading-snug text-ink-faint">{line}</p> : null}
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
function PublishWindow({ assetId, begin, onClose }: { assetId: string; begin: Ref<() => void>; onClose: () => void }) {
  const projectId = useCanvasStore((state) => state.projectId);
  const posts = useTikTok((state) => state.posts);
  const sent = useTikTok((state) => state.sends[assetId]);

  const [accounts, setAccounts] = useState<AccountsResult | null>(null);
  const [accountId, setAccountId] = useState("");
  const [preview, setPreview] = useState<Opened | null>(null);
  /** The answer about one account, or the «no» the click got: another account's is not shown. */
  const [consulted, setConsulted] = useState<{ accountId: string; result: Consulted | Refused } | null>(null);
  const [choices, setChoices] = useState(CHOICES);
  const [caption, setCaption] = useState(ASSUMED.caption);
  const [aiLabel, setAiLabel] = useState(true);
  const [refused, setRefused] = useState<string | null>(null);
  const [retried, setRetried] = useState<string | null>(null);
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
  const watched = post && underWay(post) ? post.id : null;
  // Only once the list is in: before it there is no sentence to take the focus.
  const step = sent?.stage ?? (list && post?.status) ?? "";

  // With the window open, ask how it is going every 10 s until it ends.
  useEffect(() => {
    if (!watched) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const again = () => {
      timer = setTimeout(async () => {
        const result = await readPostStatus({ postId: watched }).catch(() => null);
        if (stopped) return;
        if (result?.ok) keep(result.post);
        again();
      }, 10_000);
    };
    again();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [watched]);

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
    const result = await readTikTokCreator({ accountId: id }).catch(
      (): Consulted => ({ ok: false, reason: "failed" }),
    );
    if (mine !== turn.current) return;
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
    if (preview?.ok) void consult(id);
    else void load(id);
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

  async function publish(input: PublishInput) {
    setRefused(null);
    const at = turn.current;
    const result = await send(assetId, input);
    // The window has moved on: an old answer writes nothing on it.
    if (at !== turn.current) return;

    // A ticket that passed the checks is spent: the next try asks for a new preview.
    if (!result || result.reason === "already-sent" || result.reason === "preview-expired") setPreview(null);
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
  const info = creator?.ok ? creator.creator : null;
  const video = preview?.ok ? preview.video : null;
  const options = info?.privacyOptions ?? [];
  const commercial = choices.commercial;
  // No button without a copy to send, or for an account TikTok refuses.
  const canSend = video !== null && !(creator && !creator.ok);
  const ownBrand = commercial && choices.ownBrand;

  const locked = !accountId
    ? copy.lock.account
    : !info || !video
      ? copy.checkingAccount
      : video.seconds > info.maxSeconds
        ? copy.lock.tooLong(length(video.seconds), length(info.maxSeconds))
        : !options.includes("SELF_ONLY")
          ? copy.lock.noPrivate
          : !choices.privacy
            ? copy.lock.privacy
            : choices.privacy !== "SELF_ONLY"
              ? copy.lock.onlyPrivate
              : commercial && !ownBrand
                ? copy.lock.brand
                : null;

  const relinkButton = (
    <Act
      label={saving ? t.tiktokAccounts.saving : trip.leaving ? t.tiktokAccounts.leaving : t.tiktokAccounts.relink}
      disabled={saving || trip.leaving}
      onClick={() => void relink()}
    />
  );

  /** A send without an answer: no account picker and no «Publicar» until the server says. */
  const pending = (stage: Send["stage"]) => {
    if (stage === "sending") return <Say ref={status} text={copy.status.sending} />;
    if (stage === "not-sent") {
      return (
        <>
          <Say ref={status} text={copy.notSent} />
          <Act
            label={copy.openAgain}
            onClick={() => {
              setSend(assetId);
              void load(accountId);
            }}
          />
        </>
      );
    }
    return (
      <>
        <Say ref={status} text={stage === "lost" ? copy.lost : copy.unsure} />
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

  const state = (of: TikTokPost): ReactNode => (
    <>
      <Say
        ref={status}
        text={
        of.status === "failed"
          ? copy.failed[of.reason]
          : of.status === "blocked"
            ? `${copy.blocked[of.reason]} ${copy.neverAgain}`
            : of.status === "published"
              ? copy.status.published(handle(of.username))
              : copy.status[of.status]
        }
      />
      {of.status === "failed" && of.reason === "login" ? relinkButton : null}
      {of.status === "failed" ? (
        <Act
          label={copy.retry}
          onClick={() => {
            setRetried(of.id);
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

    return (
      <>
        {creator && !creator.ok ? (
          <div {...REFUSAL} className="space-y-2 leading-relaxed text-ink-muted focus:outline-none">
            <p>{REFUSALS[creator.reason]}</p>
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
              <span className="mt-1 block text-[11px] text-ink-faint">{copy.privateOnly}</span>
            </label>
            {options.includes("PUBLIC_TO_EVERYONE") ? <p className="text-warning">{copy.publicAccount}</p> : null}

            <fieldset className="space-y-1">
              <legend className="mb-1 text-ink-muted">{copy.allow}</legend>
              {(["comment", "duet", "stitch"] as const).map((kind) => (
                <Box
                  key={kind}
                  label={copy[kind]}
                  checked={choices[kind]}
                  off={info[`${kind}Off`] ? copy.offHere : undefined}
                  onChange={(value) => setChoices({ ...choices, [kind]: value })}
                />
              ))}
            </fieldset>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink">{copy.commercial}</span>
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
        ) : accountId && preview && !creator ? (
          <p className="text-ink-muted">{copy.checkingAccount}</p>
        ) : null}

        <p className="text-ink-faint">{copy.minutes}</p>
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

        {canSend ? (
          <span className="block" title={locked ?? undefined}>
            <Button
              className="w-full px-3 py-2"
              disabled={locked !== null}
              aria-describedby={locked ? "tiktok-locked" : undefined}
              onClick={() => {
                if (!info || !preview?.ok) return;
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
              {copy.button}
            </Button>
          </span>
        ) : null}
        {canSend && locked ? (
          <p id="tiktok-locked" className="text-center text-ink-muted">
            {locked}
          </p>
        ) : null}
      </>
    );
  };

  const body = () => {
    if (sent) return pending(sent.stage);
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
        <div className="space-y-1">
          <label className="block text-ink-muted">
            {copy.account}
            <select
              value={accountId}
              disabled={loading || saving || trip.leaving}
              onChange={(event) => choose(event.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-2 py-1.5 text-ink"
            >
              <option value="">—</option>
              {accounts.accounts.map((entry) => (
                <option key={entry.id} value={entry.id} disabled={entry.status !== "active"}>
                  {accountName(entry)}
                  {entry.status === "active" ? "" : ` · ${t.tiktokAccounts.status[entry.status]}`}
                </option>
              ))}
            </select>
          </label>
          {/* Who receives it, as TikTok answers now. */}
          {info ? (
            <p className="flex items-center gap-2 text-ink">
              {info.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={info.avatarUrl}
                  alt=""
                  className="size-7 shrink-0 rounded-full"
                  onError={(event) => (event.currentTarget.hidden = true)}
                />
              ) : null}
              <span className="min-w-0 truncate">
                {info.nickname} <span className="text-ink-muted">{info.username ? `@${info.username}` : ""}</span>
              </span>
            </p>
          ) : null}
          {account ? (
            <p className="text-[11px] text-ink-faint">
              {ASSUMED.switchOnlyThisVideo ? copy.switchForVideo : copy.switchForProject}
            </p>
          ) : null}
        </div>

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
        <div ref={home} tabIndex={-1} className="space-y-3 text-xs focus:outline-none">
          {body()}
        </div>
      </TripDialog>
    </div>,
    document.body,
  );
}
