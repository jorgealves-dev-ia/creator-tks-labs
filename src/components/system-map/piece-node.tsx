"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { memo } from "react";

import { t } from "@/lib/i18n/pt-BR";
import { CARD, touchesMoney } from "@/lib/system-map/layout";
import { STATUS_LABEL, type MapNode, type NodeStatus } from "@/lib/system-map/schema";

export type PieceState = "normal" | "selected" | "related" | "dimmed" | "context";

/** Target handle on the right side of a card, for a link that does not go forward. */
export const SIDE_HANDLE = "side";
/** Source handle on the left side of a card, for a link that goes back a column. */
export const BACK_HANDLE = "back";

export type PieceNodeData = {
  piece: MapNode;
  state: PieceState;
  /** The step number, when a journey is lit. */
  step?: number;
};

export type PieceFlowNode = Node<PieceNodeData, "piece">;

export const STATUS_DOT: Record<NodeStatus, string> = {
  done: "bg-positive",
  partial: "bg-warning",
  queued: "bg-accent",
  future: "bg-ink-faint",
  parked: "bg-ink-faint",
};

const SHAPE: Record<PieceState, string> = {
  normal: "border-line-strong",
  selected: "border-accent ring-2 ring-accent/40",
  related: "border-accent/60",
  dimmed: "border-line opacity-30",
  context: "border-line opacity-55",
};

/**
 * One card of the map. Read-only by design: the map is a picture of the system,
 * so nothing here can be dragged, connected or deleted — a click only selects.
 */
function PieceNodeView({ data }: NodeProps<PieceFlowNode>) {
  const { piece, state, step } = data;
  const projected = piece.status === "future" || piece.status === "parked";
  const label = STATUS_LABEL[piece.status];

  return (
    <div
      style={{ width: CARD.width, height: CARD.height }}
      className={`relative flex cursor-pointer flex-col gap-1 rounded-xl border bg-surface-raised px-3 py-2.5
                  transition-[opacity,box-shadow,border-color] ${SHAPE[state]}
                  ${projected ? "border-dashed bg-surface/70" : ""}`}
    >
      <Handle type="target" position={Position.Left} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      <Handle type="source" position={Position.Right} isConnectable={false} className="!size-1 !border-0 !bg-transparent" />
      {/* The two below keep a link from crossing its own cards: one that stays in the
          column arrives by the right side, and one that goes back leaves by the left. */}
      <Handle
        id={SIDE_HANDLE}
        type="target"
        position={Position.Right}
        isConnectable={false}
        className="!size-1 !border-0 !bg-transparent"
      />
      <Handle
        id={BACK_HANDLE}
        type="source"
        position={Position.Left}
        isConnectable={false}
        className="!size-1 !border-0 !bg-transparent"
      />

      {step !== undefined ? (
        <span className="absolute -left-2.5 -top-2.5 flex size-6 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
          {step}
        </span>
      ) : null}

      <div className="flex items-center gap-2">
        <span className={`truncate text-[13px] font-semibold ${projected ? "text-ink-muted" : "text-ink"}`}>{piece.title}</span>
        {touchesMoney(piece) ? (
          <span title={t.systemMap.moneyMark} className="ml-auto shrink-0 rounded-md bg-warning/15 px-1.5 text-[11px] text-warning">
            ⚡
          </span>
        ) : null}
      </div>
      <p className="line-clamp-2 text-[11.5px] leading-snug text-ink-muted">{piece.short}</p>
      <span className="mt-auto flex items-center gap-1.5 text-[11px] text-ink-faint">
        <span className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT[piece.status]}`} aria-hidden />
        {label.text}
        {piece.missing?.length ? <span className="text-warning">· {piece.missing.length} pendente(s)</span> : null}
      </span>
    </div>
  );
}

export const PieceNode = memo(PieceNodeView);

export type ZoneFlowNode = Node<{ title: string }, "zone">;

/** The column title above each zone. Not selectable, not a piece. */
function ZoneLabelView({ data }: NodeProps<ZoneFlowNode>) {
  return (
    <div style={{ width: CARD.width }} className="pointer-events-none text-[11px] font-medium uppercase tracking-wide text-ink-faint">
      {data.title}
    </div>
  );
}

export const ZoneLabel = memo(ZoneLabelView);
