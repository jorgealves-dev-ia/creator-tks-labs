/**
 * What the login action answers: a code, never a sentence. The screen writes the words.
 * Kept out of actions.ts because a "use server" module may only export async functions.
 */
export type PasswordProblem = "too-short" | "too-long" | "leaked";

export type AuthFormState =
  | { status: "idle" | "check-email" | "credentials" | "signup-closed" | "unavailable" }
  /** With `minutes` (1 to 15) when the count is ours; without, when it is Supabase's. */
  | { status: "limited"; minutes?: number }
  | { status: "invalid"; fields: { displayName?: true; email?: true; password?: PasswordProblem } };

export const initialAuthFormState: AuthFormState = { status: "idle" };
