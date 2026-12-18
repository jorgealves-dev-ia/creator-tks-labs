"use client";

import { useReactFlow } from "@xyflow/react";
import { useCallback } from "react";

import { t } from "@/lib/i18n/pt-BR";

/**
 * The small pieces both generating blocks share in their one-column shape —
 * T1c, 16/12/2026 (docs/plano-tiktok-shop.md; §3 of docs/nodes-geracao.md).
 *
 * Shared on purpose: «Gerar Imagem» and «Gerar Vídeo» read the same way top to
 * bottom, and a selo, an etiqueta or the Ajustes button drawn twice is one that
 * drifts.
 */

const copy = t.generation.block;

export type BlockState = "ready" | "busy" | "blocked";

/** The status in the header's corner: ready, generating, or something missing. */
export function StatusPill({ state, hint }: { state: BlockState; hint?: string }) {
  const tone =
    state === "busy"
      ? "bg-warning animate-pulse"
      : state === "blocked"
        ? "bg-ink-faint"
        : "bg-positive";

  return (
    <span
      className="flex items-center gap-1 text-[10px] font-medium text-ink-muted"
      title={hint}
      data-status={state}
    >
      <span className={`size-1.5 rounded-full ${tone}`} aria-hidden />
      {state === "busy" ? copy.busy : state === "blocked" ? copy.blocked : copy.ready}
    </span>
  );
}

/** Um botão de texto pequeno do alto da caixa compacta do prompt. */
export function ToolButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="nodrag rounded px-1.5 py-0.5 text-[10px] text-ink-faint transition-colors
                 hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed
                 disabled:opacity-40"
    >
      {label}
    </button>
  );
}

/**
 * What the request will carry, in words, above the button: the style and the
 * character. The choosers live in Ajustes; a click on an etiqueta opens it.
 */
export function TagRow({
  style,
  character,
  onOpen,
}: {
  style: string | null;
  /** Fora quando o bloco não chama personagem (o vídeo recusa `@`). */
  character?: string | null;
  onOpen: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1" data-tag-row>
      <Tag on={style !== null} onClick={onOpen}>
        {style ?? copy.noStyle}
      </Tag>
      {character === undefined ? null : (
        <Tag on={character !== null} onClick={onOpen}>
          {character ?? copy.noCharacter}
        </Tag>
      )}
    </div>
  );
}

function Tag({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={copy.tagHint}
      className={`nodrag max-w-full truncate rounded-full border px-2 py-0.5 text-xs transition-colors
                  ${on ? "border-accent/50 bg-accent-soft text-ink" : "border-line text-ink-faint"}
                  hover:border-accent`}
    >
      {children}
    </button>
  );
}

/**
 * «Ajustes ▾ · 3» — the drawer inside the block. Closed, it says how many choices
 * are in use, so nothing that changes the result hides behind it.
 */
export function AdjustmentsToggle({
  open,
  inUse,
  onToggle,
}: {
  open: boolean;
  inUse: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="nodrag mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border
                 border-line py-1.5 text-[11px] font-medium text-ink-muted transition-colors
                 hover:border-accent hover:text-ink"
      data-adjustments-toggle
    >
      {copy.adjustments}
      <svg
        viewBox="0 0 10 10"
        className={`size-2.5 transition-transform ${open ? "rotate-180" : ""}`}
        aria-hidden
      >
        <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      {inUse > 0 ? <span className="font-normal text-ink-faint">· {inUse}</span> : null}
    </button>
  );
}

/**
 * After a drawer opens, the screen frames the whole block — and only when it no
 * longer fits. It never zooms in: a person reading at one zoom keeps that zoom.
 *
 * The studio's header floats over the canvas, so the room under it is not room
 * (T1d, 16/12/2026): measured on the description of a product card, the card
 * "fitted" from y = 25 and its own header sat under the tab bar, which ends at
 * 68. The bar is measured, not assumed, and a page without it frames as before.
 */
export function useFrameNode(nodeId: string): () => void {
  const { fitView, getZoom } = useReactFlow();

  return useCallback(() => {
    // After React Flow measured the opened block.
    window.setTimeout(() => {
      const element = document.querySelector(`.react-flow__node[data-id="${CSS.escape(nodeId)}"]`);
      const pane = element?.closest(".react-flow");

      if (!element || !pane) return;

      const box = element.getBoundingClientRect();
      const view = pane.getBoundingClientRect();
      const header = document.querySelector("[data-studio-header]")?.getBoundingClientRect();
      const covered = header ? Math.max(0, Math.round(header.bottom - view.top)) : 0;
      const fits =
        box.top >= view.top + covered &&
        box.bottom <= view.bottom &&
        box.left >= view.left &&
        box.right <= view.right;

      if (!fits) {
        void fitView({
          nodes: [{ id: nodeId }],
          duration: 400,
          padding: covered > 0 ? { top: `${covered + 12}px`, bottom: "4%", x: "8%" } : 0.08,
          maxZoom: getZoom(),
        });
      }
    }, 150);
  }, [fitView, getZoom, nodeId]);
}
