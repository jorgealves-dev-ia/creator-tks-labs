"use server";

import type { AuthError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { takeLoginAttempt } from "@/lib/auth/attempts";
import type { AuthFormState } from "@/lib/auth/form-state";
import { findLengthProblem, isLeaked } from "@/lib/auth/password";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** One spelling per person: the attempts are counted by this text. */
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());
const displayNameSchema = z.string().trim().min(2).max(60);
/** Never trimmed: a space may be part of it. */
const passwordSchema = z.string().catch("");

/** Where the confirmation link comes back to. Never read from the request, which anyone can write. */
function siteOrigin(): string {
  const { NODE_ENV, VERCEL_ENV, VERCEL_URL } = process.env;
  if (NODE_ENV === "development") return "http://localhost:5599";
  if (VERCEL_ENV === "preview" && VERCEL_URL) return `https://${VERCEL_URL}`;
  return "https://creatortkslabs.shop";
}

/**
 * Single entry point for the login screen: the form carries a `mode` field so
 * both paths share one `useActionState` hook.
 */
export async function authenticate(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const mode = formData.get("mode");

  return mode === "signup" ? signUp(formData) : signIn(formData);
}

async function signIn(formData: FormData): Promise<AuthFormState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const password = passwordSchema.parse(formData.get("password"));

  if (!email.success) return { status: "invalid", fields: { email: true } };
  if (!password) return { status: "credentials" };

  const refusal = await takeLoginAttempt(email.data);
  if (refusal) return refusal;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.data, password });
  if (error) return explainSignIn(error);

  // Outside any try/catch: redirect() signals navigation by throwing.
  revalidatePath("/", "layout");
  redirect("/");
}

/** One answer for everything that would tell whether the account exists. */
function explainSignIn({ code, status }: AuthError): AuthFormState {
  if (status === 429) return { status: "limited" };

  switch (code) {
    case "invalid_credentials":
    case "email_not_confirmed":
    case "user_banned":
      return { status: "credentials" };
    default:
      return { status: "unavailable" };
  }
}

async function signUp(formData: FormData): Promise<AuthFormState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const displayName = displayNameSchema.safeParse(formData.get("displayName"));
  const password = passwordSchema.parse(formData.get("password"));
  const lengthProblem = findLengthProblem(password);

  if (!email.success || !displayName.success || lengthProblem) {
    return {
      status: "invalid",
      fields: {
        displayName: displayName.success ? undefined : true,
        email: email.success ? undefined : true,
        password: lengthProblem,
      },
    };
  }

  const refusal = await takeLoginAttempt();
  if (refusal) return refusal;
  if (await isLeaked(password)) return { status: "invalid", fields: { password: "leaked" } };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email: email.data,
    password,
    options: {
      emailRedirectTo: `${siteOrigin()}/auth/callback`,
      data: { display_name: displayName.data },
    },
  });

  return explainSignUp(error);
}

/**
 * Only what Supabase answers before looking the e-mail up gets its own state. Everything after
 * that, refusals included, is the same card: the difference would tell who already has an account.
 */
function explainSignUp(error: AuthError | null): AuthFormState {
  switch (error?.code) {
    case "signup_disabled":
    case "email_provider_disabled":
      return { status: "signup-closed" };
    case "over_request_rate_limit":
      return { status: "limited" };
    case "validation_failed":
    case "weak_password":
      return { status: "unavailable" };
  }

  // Zero is no answer at all. A 500 stays on the card: it is also what a failed delivery looks like.
  return { status: error?.status === 0 ? "unavailable" : "check-email" };
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}
