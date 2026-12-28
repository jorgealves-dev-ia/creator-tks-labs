"use client";

import { unstable_rethrow } from "next/navigation";
import {
  type ComponentProps,
  type FormEvent,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import { authenticate } from "@/lib/auth/actions";
import { type AuthFormState, initialAuthFormState } from "@/lib/auth/form-state";
import { t } from "@/lib/i18n/pt-BR";

type Mode = "signin" | "signup";

/** The fields an answer may point at, in the order they are on the screen. */
const FIELDS = ["displayName", "email", "password"] as const;

/** A call that never got an answer is a sentence on the screen, not a broken page. */
async function send(previous: AuthFormState, data: FormData): Promise<AuthFormState> {
  try {
    return await authenticate(previous, data);
  } catch (error) {
    // The redirect of whoever got in travels as an error: let it go.
    unstable_rethrow(error);
    return { status: "unavailable" };
  }
}

/** What an answer about the whole form says. An answer about a field is said under it. */
function sentence(state: AuthFormState): string | undefined {
  switch (state.status) {
    case "credentials":
      return t.auth.errors.credentials;
    case "limited":
      return t.auth.errors.limited(state.minutes);
    case "signup-closed":
      return t.auth.errors.signupClosed;
    case "unavailable":
      return t.auth.errors.unavailable;
    default:
      return undefined;
  }
}

const takeFocus = (element: HTMLElement | null) => element?.focus();

export function LoginForm({ initialError }: { initialError?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  // The expired-link warning lives out here: the form below is remounted on each mode change.
  const [notice, setNotice] = useState(initialError);

  return (
    <ModeForm
      // Remounting on mode change resets the action state, so errors from the
      // previous mode do not linger on the new form.
      key={mode}
      mode={mode}
      notice={notice}
      onSend={() => setNotice(undefined)}
      onSwitchMode={() => {
        setNotice(undefined);
        setMode(mode === "signin" ? "signup" : "signin");
      }}
    />
  );
}

function ModeForm({
  mode,
  notice,
  onSend,
  onSwitchMode,
}: {
  mode: Mode;
  notice?: string;
  onSend: () => void;
  onSwitchMode: () => void;
}) {
  const [state, formAction, pending] = useActionState(send, initialAuthFormState);
  // Controlled, so that they stay: React empties a form once its action answers, even with an
  // error. The password is left to be emptied.
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const message = useRef<HTMLParagraphElement>(null);
  /** The send still to be answered: its form, and who had the focus. */
  const sent = useRef<{ form: HTMLFormElement; from: Element | null } | null>(null);
  const fieldId = useId();
  const isSignUp = mode === "signup";
  const invalid = state.status === "invalid" ? state.fields : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    // One send at a time: React does not call the action of a prevented submit.
    if (pending) return event.preventDefault();
    sent.current = { form: event.currentTarget, from: document.activeElement };
    onSend();
  }

  // The answer arrived. Nothing is moved for someone who went elsewhere while waiting.
  useEffect(() => {
    const last = sent.current;
    if (pending || !last) return;
    sent.current = null;
    if (document.activeElement !== last.from) return;

    const field =
      state.status === "credentials"
        ? "password"
        : state.status === "invalid"
          ? FIELDS.find((name) => state.fields[name])
          : undefined;
    if (field) (last.form.elements.namedItem(field) as HTMLInputElement).focus();
    // A sentence about the whole form sits below the fields, out of sight in a short window.
    if (state.status !== "invalid") message.current?.scrollIntoView({ block: "nearest" });
  }, [pending, state]);

  if (state.status === "check-email") {
    return (
      <div className="rounded-xl border border-line bg-surface p-6 text-center">
        {/* The card takes the form away, with whatever had the focus. */}
        <h2 ref={takeFocus} tabIndex={-1} className="text-base font-medium text-ink focus:outline-none">
          {t.auth.checkEmailTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {t.auth.checkEmailBody}
        </p>
        <Button variant="ghost" onClick={onSwitchMode} className="mt-4 h-9 w-full text-xs">
          {t.auth.backToSignIn}
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          {isSignUp ? t.auth.signUpTitle : t.auth.signInTitle}
        </h1>
        {isSignUp ? null : (
          <p className="mt-1 text-sm text-ink-muted">{t.auth.signInSubtitle}</p>
        )}
      </div>

      <form action={formAction} onSubmit={submit} className="flex flex-col gap-4">
        <input type="hidden" name="mode" value={mode} />

        {isSignUp ? (
          <Field
            id={`${fieldId}-name`}
            name="displayName"
            label={t.auth.displayNameLabel}
            placeholder={t.auth.displayNamePlaceholder}
            autoComplete="name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            readOnly={pending}
            error={invalid?.displayName ? t.auth.errors.displayName : undefined}
          />
        ) : null}

        <Field
          id={`${fieldId}-email`}
          name="email"
          type="email"
          label={t.auth.emailLabel}
          placeholder={t.auth.emailPlaceholder}
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          readOnly={pending}
          error={invalid?.email ? t.auth.errors.invalidEmail : undefined}
        />

        {/* No length limit here: the field would cut a pasted password without saying. */}
        <Field
          id={`${fieldId}-password`}
          name="password"
          type="password"
          label={t.auth.passwordLabel}
          placeholder={isSignUp ? t.auth.signUpPasswordPlaceholder : t.auth.signInPasswordPlaceholder}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          readOnly={pending}
          hint={isSignUp ? t.auth.passwordHint : undefined}
          error={invalid?.password ? t.auth.errors.password[invalid.password] : undefined}
        />

        {/* Always there, so that each answer is read, even a repeated one. */}
        <p ref={message} aria-live="polite" className="min-h-5 text-sm text-negative">
          {pending ? (
            <span className="sr-only">{t.auth.sending}</span>
          ) : (
            (sentence(state) ??
            (invalid ? <span className="sr-only">{t.auth.checkField}</span> : notice))
          )}
        </p>

        {/* Not `disabled`: that would drop the focus from whoever pressed it. */}
        <Button
          type="submit"
          aria-disabled={pending || undefined}
          className="h-10 w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          {pending
            ? t.auth.submitting
            : isSignUp
              ? t.auth.signUpAction
              : t.auth.signInAction}
        </Button>
      </form>

      <Button
        variant="ghost"
        disabled={pending}
        onClick={onSwitchMode}
        className="mt-4 h-9 w-full text-xs"
      >
        {isSignUp ? t.auth.toSignIn : t.auth.toSignUp}
      </Button>
    </>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  ...inputProps
}: ComponentProps<"input"> & { id: string; label: string; hint?: string; error?: string }) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-ink-muted">
        {label}
      </label>
      <input
        id={id}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined}
        className="h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink
                   placeholder:text-ink-faint focus:border-accent focus:outline-none
                   aria-invalid:border-negative"
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="text-xs text-ink-faint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-negative">
          {error}
        </p>
      ) : null}
    </div>
  );
}
