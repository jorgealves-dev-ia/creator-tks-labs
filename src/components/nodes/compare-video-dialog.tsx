"use client";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { comparisonSources } from "@/lib/video/compare-video-source";

export function CompareVideoButton({ assetId }: { assetId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="nodrag w-full border-t border-line py-2 text-[11px] font-medium text-ink-muted hover:bg-surface-hover hover:text-ink"
        onClick={() => setOpen(true)}
      >
        Comparar e recortar
      </button>
      {open && createPortal(<CompareDialog assetId={assetId} close={() => setOpen(false)} />, document.body)}
    </>
  );
}

function CompareDialog({ assetId, close }: { assetId: string; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    modal.current?.showModal();
    let stopped = false;
    let dispose: (() => void) | undefined;
    Promise.all([comparisonSources(assetId), import("@/lib/video/compare-video-player")])
      .then(([sources, player]) => {
        if (!stopped && host.current) dispose = player.mountComparison(host.current, sources);
      })
      .catch(() => {
        if (!stopped && host.current)
          host.current.textContent = "Não foi possível abrir o vídeo. Feche e tente de novo.";
      });
    return () => {
      stopped = true;
      dispose?.();
    };
  }, [assetId]);
  return (
    <dialog
      aria-label="Comparar e recortar vídeos"
      ref={modal}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="nodrag nowheel m-auto max-h-[95dvh] w-[min(960px,95vw)] rounded-2xl border border-line bg-surface-raised p-4 text-ink backdrop:bg-black/75"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Comparar e recortar</h2>
        <button className="rounded-md border border-line px-3 py-1 text-xs hover:bg-surface" onClick={close}>
          Fechar
        </button>
      </div>
      <div ref={host}>Abrindo vídeos…</div>
    </dialog>
  );
}
