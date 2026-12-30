import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { publicEnv } from "@/lib/env";

/**
 * Paths reachable without a session. Everything else requires sign-in.
 *
 * The public site (16/12/2026) — the home page, the Terms and the Privacy
 * Policy — is here because TikTok reviews the website before it lets an app
 * link accounts, and a website that answers with a login page is refused.
 */
const PUBLIC_PATH_PREFIXES = ["/login", "/auth", "/inicio", "/termos", "/privacidade", "/seguranca", "/sobre"] as const;

/** Under `/api/`, but opened by a person: the ways back from the two TikTok logins. */
const TIKTOK_CALLBACKS = ["/api/auth/tiktok/callback", "/api/auth/tiktok-shop/callback"];

/** What a visitor without a session sees at `/`: the public home page. */
const PUBLIC_HOME = "/inicio";

function isPublicPath(pathname: string) {
  return PUBLIC_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Refreshes the Supabase auth session on every navigation and enforces the
 * public/private route split.
 *
 * Two rules from the Supabase guide are load-bearing here:
 *  1. Never run code between `createServerClient` and `getClaims()` — doing so
 *     causes hard-to-debug random sign-outs.
 *  2. Always return `supabaseResponse` as-is, or copy its cookies onto whatever
 *     response replaces it, otherwise browser and server drift out of sync.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
          // No-cache headers: a cached response carrying Set-Cookie would hand
          // one user's session to another.
          for (const [key, value] of Object.entries(headers)) {
            supabaseResponse.headers.set(key, value);
          }
        },
      },
    },
  );

  // `getClaims` verifies the JWT rather than trusting the cookie contents.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);

  const { pathname } = request.nextUrl;

  // The front door of the domain. A rewrite, not a redirect: the address stays
  // `/`, answers 200, and whoever signs in gets the clients' screen at the same
  // address. TikTok's URL check treats any 3xx as a failure.
  if (!isSignedIn && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = PUBLIC_HOME;
    return withSessionCookies(NextResponse.rewrite(url), supabaseResponse);
  }

  if (!isSignedIn && !isPublicPath(pathname)) {
    // An API route is answered, never redirected.
    //
    // A 307 to /login is the right answer to a person typing an address and the
    // wrong answer to a fetch: the browser follows it, the caller receives the
    // HTML of the login page with a 200, and `response.json()` throws — so a
    // session that quietly expired in an open tab arrives at the canvas as
    // "erro inesperado" instead of as the one sentence that fixes it.
    //
    // Matters from this cycle on, because the canvas generation became a route:
    // before it, no endpoint of ours was ever called with XHR.
    if (pathname.startsWith("/api/") && !TIKTOK_CALLBACKS.includes(pathname)) {
      return withSessionCookies(
        NextResponse.json({ ok: false, reason: "unauthenticated" }, { status: 401 }),
        supabaseResponse,
      );
    }

    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return withSessionCookies(NextResponse.redirect(url), supabaseResponse);
  }

  if (isSignedIn && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return withSessionCookies(NextResponse.redirect(url), supabaseResponse);
  }

  return supabaseResponse;
}

/** Carries refreshed auth cookies onto a response that replaces the original. */
function withSessionCookies(
  response: NextResponse,
  supabaseResponse: NextResponse,
) {
  for (const cookie of supabaseResponse.cookies.getAll()) {
    response.cookies.set(cookie);
  }
  return response;
}
