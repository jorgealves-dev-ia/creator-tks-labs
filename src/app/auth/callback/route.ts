import type { EmailOtpType } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Lands the user after they click a link in a Supabase e-mail, on one of two fixed paths.
 *
 * Handles both template styles: the PKCE flow (`?code=`) and the token-hash
 * flow (`?token_hash=&type=`), so it keeps working whichever e-mail template
 * the project is configured with.
 */
export async function GET(request: NextRequest) {
  const path = (await confirm(request.nextUrl.searchParams)) ? "/" : "/login?erro=confirmacao";
  return new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}

async function confirm(params: URLSearchParams): Promise<boolean> {
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  const { auth } = await createSupabaseServerClient();

  if (code) return !(await auth.exchangeCodeForSession(code)).error;
  if (tokenHash && type) return !(await auth.verifyOtp({ type: type as EmailOtpType, token_hash: tokenHash })).error;
  return false;
}
