"use server";

import type { AuthError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { takeLoginAttempt } from "@/lib/auth/attempts";
import type { AuthFormState } from "@/lib/auth/form-state";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** One spelling per person: the attempts are counted by this text. */
const emailSchema = z.string().trim().toLowerCase().pipe(z.email());
/** Never trimmed: a space may be part of it. */
const passwordSchema = z.string().catch("");

/** Signing in, and nothing else: no account is created from the site. */
export async function authenticate(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const password = passwordSchema.parse(formData.get("password"));

  if (!email.success) return { status: "invalid" };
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

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}
