import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * The Next.js dev badge, off.
   *
   * It is a fixed circle in the bottom-left corner of the viewport — which is
   * exactly where the Arsenal rail's last item sits. On 11/08/2026 it cost a
   * bug report and an investigation: the badge was read as a character avatar
   * that had replaced the Input de Character Sheet icon, because it sits on top
   * of whichever rail item happens to be under it and the rail's spacing had
   * just changed.
   *
   * Development only — it never existed in production, which is the other half
   * of why it is worth removing: a mark that only appears in the environment
   * where the screen is validated is a mark that can only ever mislead the
   * validation.
   */
  devIndicators: false,

  /**
   * Off: `next dev` would write a block into AGENTS.md telling agents to follow
   * its upgrade reminders. Here a dependency changes only when the owner asks.
   */
  experimental: { agentUpgrade: false },

  /**
   * The last rule that matches wins, so the order is part of the protection:
   * `/midia` serves a stored file from the domain people sign in to, and its
   * `sandbox` must not be replaced by the general policy.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      { source: "/midia/:path*", headers: [{ key: "Content-Security-Policy", value: "sandbox" }] },
      {
        // The address carries the one-time login code.
        source: "/api/auth/:app(tiktok|tiktok-shop)/callback",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },

  /**
   * TikTok only fetches a video from a verified domain, without redirects, and
   * the file lives in Supabase. The signature travels in the query string.
   *
   * The pattern is the lock: only a delivery copy fits it, so `..`, `%2f` or a
   * double slash match nothing. docs/plano-tiktok-contas.md §2.2.
   */
  async rewrites() {
    return [
      {
        source:
          "/midia/:environment(live|simulated)/:person([0-9a-f-]{36})/:copy([\\w-]+\\.(?:mp4|webm|mov))",
        destination: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/sign/assets/tiktok-entrega/:environment/:person/:copy`,
      },
    ];
  },
};

export default nextConfig;
