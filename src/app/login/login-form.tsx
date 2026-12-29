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
    case "unavailable":
      return t.auth.errors.unavailable;
    default:
      return undefined;
  }
}

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, formAction, pending] = useActionState(send, initialAuthFormState);
  // Controlled, so that it stays: React empties a form once its action answers, even with an
  // error. The password is left to be emptied.
  const [email, setEmail] = useState("");
  const message = useRef<HTMLParagraphElement>(null);
  /** The send still to be answered: its form, and who had the focus. */
  const sent = useRef<{ form: HTMLFormElement; from: Element | null } | null>(null);
  const fieldId = useId();
  /** Signing in has one field that can be refused: the e-mail. */
  const invalid = state.status === "invalid";

  function submit(event: FormEvent<HTMLFormElement>) {
    // One send at a time: React does not call the action of a prevented submit.
    if (pending) return event.preventDefault();
    sent.current = { form: event.currentTarget, from: document.activeElement };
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
          ? "email"
          : undefined;
    if (field) (last.form.elements.namedItem(field) as HTMLInputElement).focus();
    // A sentence about the whole form sits below the fields, out of sight in a short window.
    if (state.status !== "invalid") message.current?.scrollIntoView({ block: "nearest" });
  }, [pending, state]);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-ink">{t.auth.signInTitle}</h1>
        <p className="mt-1 text-sm text-ink-muted">{t.auth.signInSubtitle}</p>
      </div>

      <form action={formAction} onSubmit={submit} className="flex flex-col gap-4">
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
          error={invalid ? t.auth.errors.invalidEmail : undefined}
        />

        {/* No length limit here: the field would cut a pasted password without saying. */}
        <Field
          id={`${fieldId}-password`}
          name="password"
          type="password"
          label={t.auth.passwordLabel}
          placeholder={t.auth.signInPasswordPlaceholder}
          autoComplete="current-password"
          readOnly={pending}
        />

        {/* Always there, so that each answer is read, even a repeated one. */}
        <p ref={message} aria-live="polite" className="min-h-5 text-sm text-negative">
          {pending ? (
            <span className="sr-only">{t.auth.sending}</span>
          ) : (
            (sentence(state) ??
            // The expired-link warning only fits before the first answer.
            (invalid ? <span className="sr-only">{t.auth.checkField}</span> : initialError))
          )}
        </p>

        {/* Not `disabled`: that would drop the focus from whoever pressed it. */}
        <Button
          type="submit"
          aria-disabled={pending || undefined}
          className="h-10 w-full aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          {pending ? t.auth.submitting : t.auth.signInAction}
        </Button>
      </form>
    </>
  );
}

function Field({
  id,
  label,
  error,
  ...inputProps
}: ComponentProps<"input"> & { id: string; label: string; error?: string }) {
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
        aria-describedby={error ? errorId : undefined}
        className="h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink
                   placeholder:text-ink-faint focus:border-accent focus:outline-none
                   aria-invalid:border-negative"
        {...inputProps}
      />
      {error ? (
        <p id={errorId} className="text-xs text-negative">
          {error}
        </p>
      ) : null}
    </div>
  );
}
