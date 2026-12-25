"use client";

import { useEffect, useRef, useState } from "react";

import { initialsOf } from "@/components/character-sheet/identity";
import {
  accountName,
  listNames,
  NoticeLine,
  returnNotice,
  TripDialog,
  useReturnCode,
  useTrip,
  type Notice,
} from "@/components/social/tiktok-accounts";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/pt-BR";
import { createProject } from "@/lib/projects/actions";
import { readTikTokAccounts } from "@/lib/social/actions";
import type { AccountsMessage, AccountsResult } from "@/lib/social/types";

const copy = t.newProject;

/** What waits in the tab while the person is at TikTok. `known`: the accounts there were before. */
type Draft = { name: string; known: string[] };

const draftKey = (userId: string) => `tks:new-project:${userId}`;

function readDraft(userId: string): Draft | null {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(draftKey(userId)) ?? "null");
    if (typeof stored !== "object" || stored === null) return null;
    const { name, known } = stored as Partial<Draft>;
    return typeof name === "string" && Array.isArray(known) ? { name, known } : null;
  } catch {
    return null;
  }
}

/** `false` when the browser would not keep it. An older draft goes first: it must never answer for this one. */
function keepDraft(userId: string, draft: Draft | null) {
  try {
    sessionStorage.removeItem(draftKey(userId));
    if (draft) sessionStorage.setItem(draftKey(userId), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

/**
 * «Novo projeto» and its window (docs/plano-tiktok-contas.md §13): the name and, for the
 * owner, the account. `resumes` marks the one button that opens again on the way back from
 * TikTok, so that a page with two buttons does not open two windows.
 */
export function NewProject({ userId, isOwner, resumes = false }: { userId: string; isOwner: boolean; resumes?: boolean }) {
  const code = useReturnCode();
  const [open, setOpen] = useState<{ name: string; known: string[] | null; returned: AccountsMessage | null } | null>(null);

  // Read after the page is on screen: the server has no tab storage to draw the name from.
  // Only the owner links from here, and `not-chosen` is said inside the project.
  useEffect(() => {
    if (!resumes || !isOwner || !code || code === "not-chosen") return;
    const timer = setTimeout(() => {
      const draft = readDraft(userId);
      // Read once: an address opened by hand later finds nothing left.
      keepDraft(userId, null);
      setOpen({ name: draft?.name ?? "", known: draft?.known ?? null, returned: code });
    });
    return () => clearTimeout(timer);
  }, [resumes, isOwner, code, userId]);

  return (
    <>
      <Button className="h-9 px-4" aria-haspopup="dialog" onClick={() => setOpen({ name: "", known: null, returned: null })}>
        {t.studio.newProject}
      </Button>

      {open ? (
        <NewProjectWindow
          userId={userId}
          isOwner={isOwner}
          {...open}
          onClose={() => {
            keepDraft(userId, null);
            setOpen(null);
          }}
        />
      ) : null}
    </>
  );
}

function NewProjectWindow({
  userId,
  isOwner,
  name: keptName,
  known,
  returned,
  onClose,
}: {
  userId: string;
  isOwner: boolean;
  name: string;
  /** The accounts there were before leaving; `null` when that is not known. */
  known: string[] | null;
  returned: AccountsMessage | null;
  onClose: () => void;
}) {
  const [name, setName] = useState(keptName);
  /** Empty is «Escolher depois». */
  const [accountId, setAccountId] = useState("");
  const [read, setRead] = useState<AccountsResult | null>(null);
  const [notice, setNotice] = useState<Notice | null>(returned ? returnNotice(returned) : null);
  const [unkept, setUnkept] = useState(false);
  const [creating, setCreating] = useState(false);
  const trip = useTrip();
  /** On the way out, or being created: the name stays as it is and nothing else starts. */
  const busy = trip.leaving || creating;
  const nameField = useRef<HTMLInputElement>(null);

  // Opening the dialog moves the focus to «×», after the field is already there, so `autoFocus`
  // is lost. This runs after it, and again when a trip that did not happen frees the window.
  useEffect(() => {
    if (!busy) nameField.current?.focus();
  }, [busy]);

  // Only reads. Opening this window, or an address, never creates, picks or links anything.
  useEffect(() => {
    if (!isOwner) return;
    void readTikTokAccounts()
      .catch((): AccountsResult => ({ ok: false, reason: "failed" }))
      .then((result) => {
        setRead(result);
        // Just linked from here, with no doubt about which one: it comes marked. Nothing is
        // written until «Criar projeto».
        if (returned !== "linked" || !known || !result.ok) return;
        const fresh = result.accounts.filter((account) => account.status === "active" && !known.includes(account.id));
        if (fresh.length === 1) setAccountId(fresh[0].id);
      });
  }, [isOwner, returned, known]);

  const accounts = read?.ok ? read.accounts : null;

  async function leave() {
    setUnkept(false);
    setNotice(null);
    setNotice(await trip.go({ origin: { screen: "new-project" } }));
  }

  /** The name must survive the trip. If the browser will not keep it, the person decides. */
  function link() {
    const kept = keepDraft(userId, { name, known: accounts?.map((account) => account.id) ?? [] });
    if (!kept && name.trim()) setUnkept(true);
    else void leave();
  }

  return (
    <TripDialog leaving={busy} title={copy.title} onClose={onClose}>
      <form
        action={createProject}
        onSubmit={() => {
          keepDraft(userId, null);
          setCreating(true);
        }}
        className="space-y-4"
      >
        {notice ? <NoticeLine notice={notice} /> : null}

        <label className="block text-xs font-medium text-ink">
          {copy.name}
          <input
            ref={nameField}
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            readOnly={busy}
            placeholder={copy.namePlaceholder}
            className="mt-1.5 w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm
                       font-normal text-ink focus:border-accent focus:outline-none"
          />
        </label>

        {isOwner && read === null ? <p className="text-xs text-ink-muted">{t.tiktokAccounts.loading}</p> : null}
        {read?.ok === false && read.reason !== "unavailable" ? (
          <p role="status" className="text-xs text-ink-muted">{copy.accountsUnread}</p>
        ) : null}

        {accounts ? (
          <fieldset className="min-w-0 space-y-1.5" disabled={trip.leaving}>
            <legend className="mb-1.5 text-xs font-medium text-ink">{copy.question}</legend>

            {accounts.map((account, index) => {
              const detail = [
                account.displayName && account.username ? `@${account.username}` : null,
                account.projects.length ? copy.alsoIn(listNames(account.projects)) : null,
              ];

              return (
                <AccountChoice
                  key={account.id}
                  value={account.id}
                  checked={accountId === account.id}
                  disabled={account.status === "revoking"}
                  onPick={setAccountId}
                  title={accountName(account)}
                  state={account.status === "active" ? undefined : t.tiktokAccounts.status[account.status]}
                  detail={detail.filter(Boolean).join(" · ")}
                  tint={index % 2 ? "bg-[#a8c4f0]" : "bg-[#f0b7a0]"}
                />
              );
            })}

            <AccountChoice
              value=""
              checked={accountId === ""}
              onPick={setAccountId}
              title={copy.later}
              detail={copy.laterHint}
            />

            <Button
              variant="ghost"
              className="px-0 py-1.5 text-xs text-accent hover:bg-transparent"
              disabled={creating}
              onClick={link}
            >
              + {accounts.length ? t.tiktokAccounts.linkAnother : t.tiktokAccounts.linkFirst}
            </Button>
          </fieldset>
        ) : null}

        {unkept ? (
          <div role="alertdialog" aria-label={copy.unkept} className="space-y-2 rounded-lg border border-warning/40 p-2.5">
            <p className="text-xs leading-relaxed text-ink-muted">{copy.unkept}</p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" className="px-3 py-1.5 text-xs" autoFocus disabled={busy} onClick={() => setUnkept(false)}>
                {copy.stay}
              </Button>
              <Button variant="ghost" className="border border-line px-3 py-1.5 text-xs" disabled={busy} onClick={() => void leave()}>
                {copy.leaveAnyway}
              </Button>
            </div>
          </div>
        ) : null}

        <p aria-live="polite" className="text-center text-xs text-ink-muted empty:hidden">
          {trip.leaving ? t.tiktokAccounts.leaving : ""}
        </p>

        <div className="flex justify-end gap-2">
          {/* Closed through the window itself, so the focus goes back to the button that opened it. */}
          <Button
            variant="ghost"
            className="border border-line px-4 py-2"
            disabled={busy}
            onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          >
            {copy.cancel}
          </Button>
          <Button type="submit" className="px-4 py-2" disabled={busy}>
            {creating ? copy.creating : copy.create}
          </Button>
        </div>
      </form>
    </TripDialog>
  );
}

function AccountChoice({
  value,
  checked,
  disabled = false,
  onPick,
  title,
  state,
  detail,
  tint,
}: {
  value: string;
  checked: boolean;
  disabled?: boolean;
  onPick: (value: string) => void;
  title: string;
  /** Said beside the name: an account that needs a new login must be seen as such. */
  state?: string;
  detail: string;
  /** The colour of the initials. Without it, «Escolher depois»: an empty dashed circle. */
  tint?: string;
}) {
  return (
    <label
      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${checked ? "border-accent" : "border-line"} ${
        disabled ? "opacity-50" : "cursor-pointer hover:bg-surface-hover"
      }`}
    >
      <input
        type="radio"
        name="accountId"
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onPick(value)}
        className="accent-accent"
      />
      <span
        aria-hidden
        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-canvas ${
          tint ?? "border border-dashed border-ink-faint"
        }`}
      >
        {tint ? initialsOf(title.replace(/^@/, "")) : null}
      </span>
      <span className="min-w-0">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-sm text-ink">{title}</span>
          {state ? <span className="shrink-0 text-[11px] text-warning">{state}</span> : null}
        </span>
        {detail ? <span className="block text-[11px] text-ink-muted">{detail}</span> : null}
      </span>
    </label>
  );
}
