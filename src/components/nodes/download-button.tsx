"use client";

import { useState, type MouseEvent } from "react";

import { signAssetDownload } from "@/lib/generation/history";
import { t } from "@/lib/i18n/pt-BR";

const copy = t.generation.download;

/**
 * Saving a file the app holds — T1f, 16/12/2026.
 *
 * The link is signed on the server with the file name in it (the disposition is
 * part of the signature), so the browser saves the file without its bytes ever
 * passing through this page. The bank only signs a file of whoever asks.
 */
export function useAssetDownload(assetId: string | null) {
  const [busy, setBusy] = useState(false);

  async function download() {
    if (!assetId || busy) return;

    setBusy(true);

    try {
      const href = await signAssetDownload(assetId);

      if (href) {
        const anchor = document.createElement("a");
        anchor.href = href;
        anchor.rel = "noopener";
        anchor.click();
      }
    } finally {
      setBusy(false);
    }
  }

  return { busy, download };
}

const VARIANTS = {
  /** Over a picture, shown on hover of the nearest `group/pic`. */
  overlay:
    "absolute z-10 h-6 gap-1 rounded-md border border-line bg-canvas/85 px-1.5 opacity-0 " +
    "backdrop-blur-sm focus:opacity-100 group-hover/pic:opacity-100",
  /** A dot on a small tile, the size of the tile's ✕. */
  mini:
    "absolute z-10 size-4 justify-center rounded-full border border-line bg-surface opacity-0 " +
    "focus:opacity-100 group-hover/pic:opacity-100",
  /** In a row of text, always visible. */
  inline: "h-5 shrink-0 gap-1 rounded border border-line px-1.5 hover:border-line-strong",
} as const;

/**
 * The small «Baixar». Over a picture it shows on hover of the nearest
 * `group/pic` (and on focus), like every action that sits on top of an image:
 * an action over the picture must not cover it all the time.
 */
export function DownloadButton({
  assetId,
  className = "",
  label = false,
  variant = "overlay",
}: {
  assetId: string | null;
  /** Where it sits inside the picture's `relative` box. */
  className?: string;
  /** With the word beside the arrow, for the bigger frames. */
  label?: boolean;
  variant?: keyof typeof VARIANTS;
}) {
  const { busy, download } = useAssetDownload(assetId);

  if (!assetId) return null;

  return (
    <button
      type="button"
      data-download={assetId}
      disabled={busy}
      title={copy.hint}
      aria-label={copy.action}
      onClick={(event: MouseEvent) => {
        // The picture under it opens the picker or the lightbox: this click is
        // only the download.
        event.stopPropagation();
        void download();
      }}
      className={`nodrag flex items-center text-[10px] text-ink-muted transition-opacity
                  hover:text-ink disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    >
      <DownloadIcon className={variant === "mini" ? "size-2.5" : "size-3.5"} />
      {label ? <span>{busy ? copy.busy : copy.action}</span> : null}
    </button>
  );
}

export function DownloadIcon({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <path
        d="M8 2.5v7.5M4.8 7 8 10.2 11.2 7M3 13h10"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
