/**
 * What the login action answers: a code, never a sentence. The screen writes the words.
 * Kept out of actions.ts because a "use server" module may only export async functions.
 */
export type AuthFormState =
  /** `invalid` is about the e-mail, the only field that can be refused. */
  | { status: "idle" | "invalid" | "credentials" | "unavailable" }
  /** With `minutes` (1 to 15) when the count is ours; without, when it is Supabase's. */
  | { status: "limited"; minutes?: number };

export const initialAuthFormState: AuthFormState = { status: "idle" };
