"use client";

import { Handle, Position, useConnection } from "@xyflow/react";

import { BACK_HANDLE } from "@/lib/canvas/back-view";
import {
  drawnPort,
  portForCard,
  portsFor,
  TONE_STROKE,
  type PortId,
  type PortSpec,
} from "@/lib/canvas/ports";
import { useCanvasStore } from "@/lib/canvas/store";
import { t } from "@/lib/i18n/pt-BR";

/**
 * The named entrances on the left of a generating block — T1e, 16/12/2026
 * (docs/plano-tiktok-shop.md).
 *
 * Each port is a hole in the colour of what it takes and, while it is empty, its
 * name beside it with a «+» that creates the right card already wired. Dragging
 * a card lights the port that takes it and dims the others. What a wire DOES is
 * still the store's business: this only draws where it goes in, and the canvas
 * refuses a card dropped on the wrong port before the store ever sees it.
 */

const copy = t.generation.block.ports;

/** Where the first port sits, below the header, and the distance between ports. */
const FIRST_PORT_TOP = 64;
const PORT_STEP = 30;

export function portTop(index: number): number {
  return FIRST_PORT_TOP + index * PORT_STEP;
}

export function BlockPorts({
  nodeId,
  blockType,
  muted,
}: {
  nodeId: string;
  blockType: "generator" | "video-generator";
  /** Ports that are there but that the chosen model does not use — drawn grey. */
  muted?: Partial<Record<PortId, boolean>>;
}) {
  const ports = portsFor(blockType) ?? [];

  // Which ports have a wire, as one string so the selector stays stable.
  const filled = useCanvasStore((state) => {
    const ids: string[] = [];

    for (const edge of state.edges) {
      if (edge.target !== nodeId) continue;

      const source = state.nodes.find((node) => node.id === edge.source);
      const spec = drawnPort(blockType, edge, source);

      if (spec && !ids.includes(spec.id)) ids.push(spec.id);
    }

    return ids.sort().join(",");
  });

  // A card being dragged towards a block: the port that takes it lights up.
  const dragging = useConnection((connection) =>
    connection.inProgress && connection.fromHandle?.type === "source"
      ? (connection.fromNode.type ?? "")
      : null,
  );
  const lit = dragging === null ? null : (portForCard(blockType, dragging)?.id ?? "nenhuma");

  const taken = new Set(filled === "" ? [] : filled.split(","));

  return (
    <>
      {ports.map((spec, index) => (
        <Port
          key={spec.id}
          nodeId={nodeId}
          spec={spec}
          top={portTop(index)}
          filled={taken.has(spec.id)}
          muted={muted?.[spec.id] === true}
          state={lit === null ? "quieta" : lit === spec.id ? "acesa" : "apagada"}
        />
      ))}
    </>
  );
}

function Port({
  nodeId,
  spec,
  top,
  filled,
  muted,
  state,
}: {
  nodeId: string;
  spec: PortSpec;
  top: number;
  filled: boolean;
  muted: boolean;
  state: "quieta" | "acesa" | "apagada";
}) {
  const name = copy.names[spec.id];
  const color = muted ? "var(--color-line-strong)" : TONE_STROKE[spec.tone];
  // The name shows while the port is empty, and for every port while a card is
  // being dragged — that is when somebody is asking where it goes.
  const showName = !filled || state !== "quieta";

  function spawn() {
    if (!spec.spawn) return;

    useCanvasStore.getState().addInputNode({
      id: crypto.randomUUID(),
      type: spec.spawn,
      generatorId: nodeId,
      targetHandle: spec.id === "costas" ? BACK_HANDLE : null,
      offsetY: Math.max(0, top - 40),
    });
  }

  return (
    <>
      <Handle
        type="target"
        id={spec.handleId}
        position={Position.Left}
        title={`${name} · ${copy.hints[spec.id]}`}
        data-port={spec.id}
        data-port-state={state === "quieta" ? (filled ? "ligada" : "vazia") : state}
        style={{ top, backgroundColor: color }}
        className={`!size-3 !border-2 !border-canvas transition-[opacity,transform] ${
          state === "acesa" ? "scale-150" : state === "apagada" ? "opacity-30" : ""
        }`}
      />

      {showName ? (
        <div
          className={`pointer-events-none absolute right-full z-10 mr-2 flex -translate-y-1/2 items-center gap-1
                      whitespace-nowrap rounded bg-canvas/90 px-1 py-px transition-opacity ${state === "apagada" ? "opacity-30" : ""}`}
          style={{ top }}
          data-port-label={spec.id}
        >
          {spec.spawn && !filled && state === "quieta" ? (
            <button
              type="button"
              onClick={spawn}
              title={copy.add(name)}
              aria-label={copy.add(name)}
              className="nodrag pointer-events-auto flex size-4 items-center justify-center rounded-full
                         border border-dashed border-line text-[11px] leading-none text-ink-faint
                         transition-colors hover:border-line-strong hover:text-ink"
            >
              +
            </button>
          ) : null}
          <span
            className={`text-[10px] font-medium ${state === "acesa" ? "text-ink" : "text-ink-faint"}`}
            style={state === "acesa" ? { color } : undefined}
          >
            {name}
          </span>
        </div>
      ) : null}
    </>
  );
}

/**
 * The refusal of a card dropped on the wrong port, in the block's yellow line:
 * where that card goes, or that this block does not take it. It leaves with the
 * next thing anybody does on the canvas, like every other refusal there.
 */
export function PortRefusalLine({ nodeId }: { nodeId: string }) {
  const refusal = useCanvasStore((state) =>
    state.notice?.nodeId === nodeId && state.notice.reason === "wrong_port" ? state.notice : null,
  );

  if (!refusal) return null;

  const card = copy.cards[refusal.card] ?? null;
  const sentence =
    refusal.card === "character"
      ? copy.character
      : refusal.right !== null && card !== null
        ? copy.wrongPort(card, copy.names[refusal.right])
        : copy.notTaken;

  return (
    <p className="mt-1.5 text-[10px] leading-relaxed text-warning" data-port-refusal={refusal.dropped}>
      {sentence}
    </p>
  );
}
