"use client";

import Link from "next/link";
import { unstable_rethrow, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { BlockDialog } from "@/components/nodes/pop-menu";
import { Button } from "@/components/ui/button";
import { useCanvasStore } from "@/lib/canvas/store";
import { useSaveWorkflow } from "@/lib/canvas/use-autosave";
import { formatDay } from "@/lib/format/date";
import { liveCount, useQueue } from "@/lib/generation/queue";
import { t } from "@/lib/i18n/pt-BR";
import { readTikTokAccounts, startTikTokLink, unlinkAccount } from "@/lib/social/actions";
import type { AccountsResult, LinkedAccount, LinkOutcome } from "@/lib/social/types";

const copy = t.tiktokAccounts;

type Tone = "good" | "plain" | "warning" | "bad";
type Notice = { tone: Tone; text: string };

const TONES: Record<Tone, string> = {
  good: "border-positive/40 text-positive",
  plain: "border-line text-ink-muted",
  warning: "border-warning/40 text-warning",
  bad: "border-negative/40 text-negative",
};

/** How each way of coming back from TikTok sounds. The `Record` keeps it complete. */
const RETURN_TONES: Record<LinkOutcome, Tone> = {
  linked: "plain",
  denied: "plain",
  expired: "warning",
  "too-many": "warning",
  "missing-permission": "warning",
  "other-account": "warning",
  "other-client": "warning",
  revoking: "warning",
  unconfirmed: "warning",
  failed: "bad",
};

const isOutcome = (value: string | null): value is LinkOutcome =>
  value !== null && Object.hasOwn(RETURN_TONES, value);

/**
 * The button beside the client's name, and its window: link, unlink and see the
 * client's TikTok accounts (docs/plano-tiktok-contas.md §6.8). Drawn only for the
 * owner; the server is what refuses anyone else.
 */
export function TikTokAccounts({ projectId, flowId }: { projectId: string; flowId: string }) {
  // TikTok sends the person back to `?…&contas=<code>`: the window opens by itself.
  const code = useSearchParams().get("contas");
  const [returned, setReturned] = useState(() => (isOutcome(code) ? code : null));
  const [open, setOpen] = useState(returned !== null);

  // Read once, then gone: a reload must not repeat the message. A tick later, because
  // on the first load Next starts following the address only after this effect has run.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("contas")) return;
      url.searchParams.delete("contas");
      window.history.replaceState(null, "", url.pathname + url.search);
    });

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={copy.buttonHint}
        aria-haspopup="dialog"
        // On a phone the bar has no room left: the button hangs just below it.
        className="shrink-0 rounded-lg border border-line px-2 py-1 text-xs text-ink-muted transition-colors
                   hover:bg-surface-hover hover:text-ink max-md:absolute max-md:right-0 max-md:top-full
                   max-md:mt-2 max-md:bg-surface"
      >
        {copy.button}
      </button>

      {open ? (
        <AccountsWindow
          projectId={projectId}
          flowId={flowId}
          returned={returned}
          onClose={() => {
            setOpen(false);
            setReturned(null);
          }}
        />
      ) : null}
    </>
  );
}

function AccountsWindow({
  projectId,
  flowId,
  returned,
  onClose,
}: {
  projectId: string;
  flowId: string;
  returned: LinkOutcome | null;
  onClose: () => void;
}) {
  const [read, setRead] = useState<AccountsResult | null>(null);
  const [notice, setNotice] = useState<Notice | null>(
    returned ? { tone: RETURN_TONES[returned], text: copy.returns[returned] } : null,
  );
  /** What is running: one thing at a time, and every button waits for it. */
  const [busy, setBusy] = useState<"saving" | "leaving" | "unlinking" | null>(null);
  const save = useSaveWorkflow();

  // Closing the window while the canvas is being saved calls the trip off.
  const closed = useRef(false);
  /** Draws the window again when it is closed too late to call the trip off. */
  const [reopened, setReopened] = useState(0);

  // A trip that never happens must not hold the window for ever.
  useEffect(() => {
    if (busy !== "leaving") return;
    const timer = setTimeout(() => setBusy(null), 30_000);
    return () => clearTimeout(timer);
  }, [busy]);

  const load = useCallback(
    () =>
      readTikTokAccounts({ projectId })
        .catch((): AccountsResult => ({ ok: false, reason: "failed" }))
        .then(setRead),
    [projectId],
  );

  useEffect(() => {
    closed.current = false;
    void load();

    // «Back» from TikTok may bring this page out of the browser's cache, still «leaving».
    const revive = (event: PageTransitionEvent) => {
      if (event.persisted) setBusy(null);
    };
    window.addEventListener("pageshow", revive);

    return () => {
      closed.current = true;
      window.removeEventListener("pageshow", revive);
    };
  }, [load]);

  /** Leaving drops the image queue: what waits is lost, what runs may be charged and never reach the canvas. */
  function heldByImages() {
    const rendering = Object.values(useQueue.getState().byNode).some((slots) => liveCount(slots) > 0);

    if (rendering) {
      setNotice({ tone: "warning", text: copy.rendering });
      setBusy(null);
    }

    return rendering;
  }

  /** «Ligar» and «Ligar de novo». The canvas is saved first; unsaved, nobody leaves. */
  async function link(accountId?: string) {
    setNotice(null);
    if (heldByImages()) return;
    setBusy("saving");

    try {
      if (useCanvasStore.getState().saveStatus !== "saved") await save();
    } catch {
      // The status below says it did not save.
    }

    // Asked again: an image may have been queued while the canvas was being saved.
    if (closed.current || heldByImages()) return;

    if (useCanvasStore.getState().saveStatus !== "saved") {
      setNotice({ tone: "bad", text: copy.saveFailed });
      setBusy(null);
      return;
    }

    setBusy("leaving");

    try {
      // It only answers when it refuses: otherwise the server redirects.
      const refusal = await startTikTokLink({ projectId, flowId, accountId });
      setNotice({ tone: "bad", text: copy.refusals[refusal.reason] });
      await load();
    } catch (error) {
      // The redirect itself arrives as a throw, and Next has to have it.
      unstable_rethrow(error);
      setNotice({ tone: "bad", text: copy.refusals.failed });
    }

    setBusy(null);
  }

  async function unlink(accountId: string, accessCut: boolean) {
    setNotice(null);
    setBusy("unlinking");

    try {
      const result = await unlinkAccount({ projectId, accountId, accessCut });

      if (!result.ok) setNotice({ tone: "bad", text: copy.refusals[result.reason] });
      else if (result.outcome === "unlinked") setNotice({ tone: "good", text: copy.unlinked });
      else setNotice({ tone: "warning", text: accessCut ? copy.pendingAfterCut : copy.pending });
    } catch {
      setNotice({ tone: "bad", text: copy.refusals.failed });
    }

    await load();
    setBusy(null);
  }

  const accounts = read?.ok ? read.accounts : null;

  return (
    <BlockDialog
      key={reopened}
      title={copy.title}
      note={copy.note}
      // Once on the way, closing cannot stop it, and whatever was edited next would be lost.
      onClose={() => (busy === "leaving" ? setReopened((times) => times + 1) : onClose())}
    >
      <div className="space-y-3">
        {notice ? (
          <p role="status" className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${TONES[notice.tone]}`}>
            {notice.text}
          </p>
        ) : null}

        {read === null ? <p className="text-xs text-ink-muted">{copy.loading}</p> : null}

        {read?.ok === false ? (
          <div role="alert" className="space-y-2 text-xs leading-relaxed text-ink-muted">
            <p>
              {read.reason === "too-many" || read.reason === "failed"
                ? copy.readRefusals[read.reason]
                : copy.refusals[read.reason]}
            </p>
            {read.reason === "signed-out" ? (
              <Link href="/login" className="underline underline-offset-2 hover:text-ink">
                {copy.signIn}
              </Link>
            ) : (
              <Button
                variant="ghost"
                className="border border-line px-3 py-1.5 text-xs"
                onClick={() => {
                  setRead(null);
                  void load();
                }}
              >
                {copy.retryRead}
              </Button>
            )}
          </div>
        ) : null}

        {accounts?.length === 0 ? <p className="text-xs text-ink-muted">{copy.empty}</p> : null}

        {accounts?.length ? (
          <ul className="space-y-2">
            {accounts.map((account) => (
              <AccountRow
                key={account.id}
                account={account}
                disabled={busy !== null}
                onLink={() => void link(account.id)}
                onUnlink={(accessCut) => void unlink(account.id, accessCut)}
              />
            ))}
          </ul>
        ) : null}

        {accounts ? (
          <div className="space-y-1.5">
            <Button className="w-full px-3 py-2" disabled={busy !== null} onClick={() => void link()}>
              {accounts.length ? copy.linkAnother : copy.linkFirst}
            </Button>
            <p className="text-center text-[11px] text-ink-faint">{copy.linkHint}</p>
          </div>
        ) : null}

        <p aria-live="polite" className="text-center text-xs text-ink-muted empty:hidden">
          {busy ? copy[busy] : ""}
        </p>
      </div>
    </BlockDialog>
  );
}

function AccountRow({
  account,
  disabled,
  onLink,
  onUnlink,
}: {
  account: LinkedAccount;
  disabled: boolean;
  onLink: () => void;
  onUnlink: (accessCut: boolean) => void;
}) {
  const [asking, setAsking] = useState<"unlink" | "cut" | null>(null);
  const handle = account.username ? `@${account.username}` : null;
  const { status } = account;

  const action = (label: string, onClick: () => void) => (
    <Button
      variant="ghost"
      className="border border-line px-3 py-1.5 text-xs"
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </Button>
  );

  return (
    <li className="rounded-xl border border-line bg-surface-raised p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm text-ink">{account.displayName ?? handle ?? copy.unnamed}</p>
          {account.displayName && handle ? <p className="truncate text-xs text-ink-muted">{handle}</p> : null}
          <p className="text-[11px] text-ink-faint">{copy.linkedAt(formatDay(account.linkedAt))}</p>
        </div>
        <span
          className={`shrink-0 text-right text-[11px] ${status === "active" ? "text-positive" : "text-warning"}`}
        >
          {copy.status[status]}
        </span>
      </div>

      {status === "needs_login" ? (
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">{copy.needsLoginHint}</p>
      ) : null}
      {status === "revoking" ? (
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
          {copy.revokingHint} {account.deleteBy ? copy.deleteBy(formatDay(account.deleteBy)) : null}
        </p>
      ) : null}

      {asking ? (
        <Confirm
          kind={asking}
          disabled={disabled}
          onCancel={() => setAsking(null)}
          onConfirm={() => {
            setAsking(null);
            onUnlink(asking === "cut");
          }}
        />
      ) : (
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          {status === "needs_login" ? action(copy.relink, onLink) : null}
          {status === "revoking" ? (
            <>
              {action(copy.retryUnlink, () => onUnlink(false))}
              {action(copy.accessCut, () => setAsking("cut"))}
            </>
          ) : (
            action(copy.unlink, () => setAsking("unlink"))
          )}
        </div>
      )}
    </li>
  );
}

/** Says what is lost and what stays before anything is undone. */
function Confirm({
  kind,
  disabled,
  onCancel,
  onConfirm,
}: {
  kind: "unlink" | "cut";
  disabled: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const unlink = copy.confirmUnlink;
  const words = kind === "unlink" ? unlink : copy.confirmCut;

  return (
    <div
      role="alertdialog"
      aria-label={words.title}
      className="mt-2 space-y-2 rounded-lg border border-negative/40 bg-negative/5 p-2.5 text-xs leading-relaxed"
    >
      <p className="font-medium text-ink">{words.title}</p>

      {kind === "unlink" ? (
        <>
          <p className="text-ink-muted">
            <span className="font-medium text-negative">{unlink.lostTitle}: </span>
            {unlink.lost}
          </p>
          <p className="text-ink-muted">
            <span className="font-medium text-ink">{unlink.keptTitle}: </span>
            {unlink.kept}
          </p>
          <p className="text-ink-faint">{unlink.footnote}</p>
        </>
      ) : (
        <p className="text-ink-muted">{copy.confirmCut.body}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" className="px-3 py-1.5 text-xs" autoFocus onClick={onCancel}>
          {words.cancel}
        </Button>
        <button
          type="button"
          disabled={disabled}
          onClick={onConfirm}
          className="rounded-lg bg-negative px-3 py-1.5 text-xs font-medium text-white transition-opacity
                     hover:opacity-90 disabled:opacity-50"
        >
          {words.confirm}
        </button>
      </div>
    </div>
  );
}
