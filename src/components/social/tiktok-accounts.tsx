"use client";

import Link from "next/link";
import { unstable_rethrow, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ComponentProps } from "react";

import { BlockDialog } from "@/components/nodes/pop-menu";
import { Button } from "@/components/ui/button";
import { formatDay } from "@/lib/format/date";
import { t } from "@/lib/i18n/pt-BR";
import { chooseTikTokAccount, readTikTokAccounts, startTikTokLink, unlinkAccount } from "@/lib/social/actions";
import type { AccountsMessage, AccountsResult, LinkedAccount } from "@/lib/social/types";

const copy = t.tiktokAccounts;

/** «Publicar» asks for this window when there is no account to publish to. */
export const OPEN_ACCOUNTS = "tks:tiktok-accounts";

/** What an account is called: its name, else its @, else a plain «Conta do TikTok». */
export const accountName = ({ displayName, username }: LinkedAccount) =>
  displayName ?? (username ? `@${username}` : copy.unnamed);

/** «A, B e C». */
export const listNames = (projects: { name: string }[]) =>
  new Intl.ListFormat("pt-BR").format(projects.map((project) => project.name));

type Tone = "good" | "plain" | "warning" | "bad";
export type Notice = { tone: Tone; text: string };

const TONES: Record<Tone, string> = {
  good: "border-positive/40 text-positive",
  plain: "border-line text-ink-muted",
  warning: "border-warning/40 text-warning",
  bad: "border-negative/40 text-negative",
};

/** How each way of coming back from TikTok sounds. The `Record` keeps it complete. */
const RETURN_TONES: Record<AccountsMessage, Tone> = {
  linked: "plain",
  denied: "plain",
  expired: "warning",
  "too-many": "warning",
  "missing-permission": "warning",
  "other-account": "warning",
  revoking: "warning",
  unconfirmed: "warning",
  failed: "bad",
  "not-chosen": "warning",
};

const isMessage = (value: string | null): value is AccountsMessage =>
  value !== null && Object.hasOwn(RETURN_TONES, value);

export const returnNotice = (message: AccountsMessage): Notice => ({
  tone: RETURN_TONES[message],
  text: copy.returns[message],
});

export function NoticeLine({ notice }: { notice: Notice }) {
  return (
    <p role="status" className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${TONES[notice.tone]}`}>
      {notice.text}
    </p>
  );
}

/**
 * TikTok sends the person back with `contas=<code>`. Read once, then gone: a reload must not
 * repeat the message. It only ever picks a message — opening an address changes nothing.
 */
export function useReturnCode() {
  const code = useSearchParams().get("contas");
  const [returned] = useState(() => (isMessage(code) ? code : null));

  // A tick later, because on the first load Next starts following the address only after
  // this effect has run.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("contas")) return;
      url.searchParams.delete("contas");
      window.history.replaceState(null, "", url.pathname + url.search);
    });

    return () => clearTimeout(timer);
  }, []);

  return returned;
}

/** The trip to TikTok, the same from every screen. */
export function useTrip() {
  const [leaving, setLeaving] = useState(false);

  // A trip that never happens must not hold the window for ever.
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setLeaving(false), 30_000);
    return () => clearTimeout(timer);
  }, [leaving]);

  // «Back» from TikTok may bring this page out of the browser's cache, still «leaving».
  useEffect(() => {
    const revive = (event: PageTransitionEvent) => {
      if (event.persisted) setLeaving(false);
    };
    window.addEventListener("pageshow", revive);
    return () => window.removeEventListener("pageshow", revive);
  }, []);

  /** It only answers when the server refuses: otherwise the person is gone. */
  async function go(input: Parameters<typeof startTikTokLink>[0]): Promise<Notice> {
    setLeaving(true);
    let text: string;

    try {
      text = copy.refusals[(await startTikTokLink(input)).reason];
    } catch (error) {
      // The redirect itself arrives as a throw, and Next has to have it.
      unstable_rethrow(error);
      text = copy.refusals.failed;
    }

    setLeaving(false);
    return { tone: "bad", text };
  }

  return { leaving, go };
}

/** A window that cannot be closed on the way out: closing would not stop the trip. */
export function TripDialog({ leaving, onClose, ...rest }: ComponentProps<typeof BlockDialog> & { leaving: boolean }) {
  /** Draws the window again when it is closed too late to call the trip off. */
  const [reopened, setReopened] = useState(0);

  return (
    <BlockDialog
      key={reopened}
      {...rest}
      onClose={() => (leaving ? setReopened((times) => times + 1) : onClose())}
    />
  );
}

/** Whatever the screen must do before leaving it: the canvas saves itself and checks its queue. */
type Prepare = () => Promise<"rendering" | "saveFailed" | null>;

type Origin = {
  /** The canvas the window was opened on. Without it, the window is the person's («Conta»). */
  project?: { id: string; flowId: string };
  prepare?: Prepare;
};

/**
 * A button and its window: the person's TikTok accounts — link, unlink, and, inside a
 * project, which one it uses (docs/plano-tiktok-contas.md §13). Drawn only for the owner;
 * the server is what refuses anyone else.
 */
export function TikTokAccounts({
  label = copy.button,
  hint,
  className,
  ...origin
}: Origin & { label?: string; hint?: string; className: string }) {
  const code = useReturnCode();
  // «not-chosen» is about the project just created: only its canvas can say it.
  const returned = code === "not-chosen" && !origin.project ? null : code;
  const [open, setOpen] = useState(returned !== null);
  const [shown, setShown] = useState(returned);

  // Only the window of the canvas answers: it saves the work before leaving.
  const here = origin.project !== undefined;
  useEffect(() => {
    if (!here) return;
    const show = () => setOpen(true);
    window.addEventListener(OPEN_ACCOUNTS, show);
    return () => window.removeEventListener(OPEN_ACCOUNTS, show);
  }, [here]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title={hint} aria-haspopup="dialog" className={className}>
        {label}
      </button>

      {open ? (
        <AccountsWindow
          {...origin}
          returned={shown}
          onClose={() => {
            setOpen(false);
            setShown(null);
          }}
        />
      ) : null}
    </>
  );
}

function AccountsWindow({
  project,
  prepare,
  returned,
  onClose,
}: Origin & { returned: AccountsMessage | null; onClose: () => void }) {
  const [read, setRead] = useState<AccountsResult | null>(null);
  const [notice, setNotice] = useState<Notice | null>(returned ? returnNotice(returned) : null);
  /** What is running: one thing at a time, and every button waits for it. */
  const [working, setWorking] = useState<"saving" | "choosing" | "unlinking" | null>(null);
  const trip = useTrip();
  const busy = trip.leaving ? "leaving" : working;

  // Closing the window while the canvas is being saved calls the trip off.
  const closed = useRef(false);

  const load = useCallback(
    () =>
      readTikTokAccounts()
        .catch((): AccountsResult => ({ ok: false, reason: "failed" }))
        .then(setRead),
    [],
  );

  useEffect(() => {
    closed.current = false;
    void load();
    return () => {
      closed.current = true;
    };
  }, [load]);

  /** «Ligar» and «Ligar de novo». */
  async function link(accountId?: string) {
    setNotice(null);

    if (prepare) {
      setWorking("saving");
      const held = await prepare();
      if (closed.current) return;
      setWorking(null);
      if (held) {
        setNotice({ tone: held === "rendering" ? "warning" : "bad", text: copy[held] });
        return;
      }
    }

    const origin = project
      ? ({ screen: "flow", projectId: project.id, flowId: project.flowId } as const)
      : ({ screen: "account" } as const);

    setNotice(await trip.go({ origin, accountId }));
    await load();
  }

  async function choose(accountId: string | null) {
    if (!project) return;
    setNotice(null);
    setWorking("choosing");

    try {
      const result = await chooseTikTokAccount({ projectId: project.id, accountId });
      if (!result.ok) {
        const text = result.reason === "revoking" ? copy.chooseRevoking : copy.refusals[result.reason];
        setNotice({ tone: "bad", text });
      }
    } catch {
      setNotice({ tone: "bad", text: copy.refusals.failed });
    }

    await load();
    setWorking(null);
  }

  async function unlink(accountId: string, accessCut: boolean) {
    setNotice(null);
    setWorking("unlinking");

    try {
      const result = await unlinkAccount({ accountId, accessCut });

      if (!result.ok) setNotice({ tone: "bad", text: copy.refusals[result.reason] });
      else if (result.outcome === "unlinked") setNotice({ tone: "good", text: copy.unlinked });
      else setNotice({ tone: "warning", text: accessCut ? copy.pendingAfterCut : copy.pending });
    } catch {
      setNotice({ tone: "bad", text: copy.refusals.failed });
    }

    await load();
    setWorking(null);
  }

  const accounts = read?.ok ? read.accounts : null;
  const inUse = accounts?.some((account) => account.projects.some((used) => used.id === project?.id));

  return (
    <TripDialog
      leaving={trip.leaving}
      title={copy.title}
      note={copy.note}
      onClose={onClose}
    >
      <div className="space-y-3">
        {notice ? <NoticeLine notice={notice} /> : null}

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

        {project && accounts && !inUse ? (
          <p className="text-xs text-warning">{copy.noneHere}</p>
        ) : null}

        {accounts?.length ? (
          <ul className="space-y-2">
            {accounts.map((account) => (
              <AccountRow
                key={account.id}
                account={account}
                projectId={project?.id}
                disabled={busy !== null}
                onChoose={(here) => void choose(here ? account.id : null)}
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
    </TripDialog>
  );
}

function AccountRow({
  account,
  projectId,
  disabled,
  onChoose,
  onLink,
  onUnlink,
}: {
  account: LinkedAccount;
  projectId?: string;
  disabled: boolean;
  onChoose: (here: boolean) => void;
  onLink: () => void;
  onUnlink: (accessCut: boolean) => void;
}) {
  const [asking, setAsking] = useState<"unlink" | "cut" | null>(null);
  const name = accountName(account);
  const handle = account.displayName && account.username ? `@${account.username}` : null;
  const { status } = account;
  const here = account.projects.some((used) => used.id === projectId);
  const others = account.projects.filter((used) => used.id !== projectId);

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
    <li className={`rounded-xl border bg-surface-raised p-3 ${here ? "border-accent" : "border-line"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm text-ink">{name}</p>
          {handle ? <p className="truncate text-xs text-ink-muted">{handle}</p> : null}
          <p className="text-[11px] text-ink-faint">{copy.linkedAt(formatDay(account.linkedAt))}</p>
          <p className="text-[11px] text-ink-muted">
            {here ? copy.usedHere(listNames(others)) : copy.usedIn(listNames(others))}
          </p>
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
          who={handle ? `${name} (${handle})` : name}
          usedIn={listNames(account.projects)}
          disabled={disabled}
          onCancel={() => setAsking(null)}
          onConfirm={() => {
            setAsking(null);
            onUnlink(asking === "cut");
          }}
        />
      ) : (
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          {projectId && here ? action(copy.stopUsing, () => onChoose(false)) : null}
          {projectId && !here && status !== "revoking" ? action(copy.useHere, () => onChoose(true)) : null}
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
  who,
  usedIn,
  disabled,
  onCancel,
  onConfirm,
}: {
  kind: "unlink" | "cut";
  /** The account being asked about: the buttons of every row look alike. */
  who: string;
  usedIn: string;
  disabled: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const unlink = copy.confirmUnlink;
  const words = kind === "unlink" ? unlink : copy.confirmCut;

  return (
    <div
      role="alertdialog"
      aria-label={`${words.title} «${who}»`}
      className="mt-2 space-y-2 rounded-lg border border-negative/40 bg-negative/5 p-2.5 text-xs leading-relaxed"
    >
      <p className="font-medium text-ink">
        {words.title} <span className="text-ink-muted">«{who}»</span>
      </p>

      {/* One account serves several projects: the person is told which, before both ways out. */}
      {usedIn ? <p className="text-ink">{copy.confirmUsedIn(usedIn)}</p> : null}
      <p className="text-ink-muted">{copy.confirmSending}</p>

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
