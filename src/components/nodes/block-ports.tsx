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
  blockType: "generator" | "video-generator" | "clip-generator";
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
          own={blockType === "clip-generator" && spec.id === "partida" ? t.clipNode.picturePort : undefined}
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
  own,
}: {
  nodeId: string;
  spec: PortSpec;
  top: number;
  filled: boolean;
  muted: boolean;
  state: "quieta" | "acesa" | "apagada";
  /** Another name and sentence for this port, on this block only. */
  own?: { name: string; hint: string };
}) {
  const name = own?.name ?? copy.names[spec.id];
  const color = muted ? "var(--color-line-strong)" : TONE_STROKE[spec.tone];
  // The name shows while the port is empty, and for every port while a card is
  // being dragged — that is when somebody is asking where it goes.
  // O nome aparece ao pousar o ponteiro na porta, e enquanto um fio é arrastado
  // até ela (T1h, 17/12/2026): em repouso, a borda do bloco mostra só as cores.
  const forced = state === "acesa";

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
    // Uma caixa sem tamanho, no ponto da borda: é ela que sabe se o ponteiro está
    // na porta ou no nome, e o nome só existe para o ponteiro enquanto isso.
    <div className="group/port absolute left-0 size-0" style={{ top }} data-port-zone>
      <Handle
        type="target"
        id={spec.handleId}
        position={Position.Left}
        data-port={spec.id}
        data-port-state={state === "quieta" ? (filled ? "ligada" : "vazia") : state}
        // Um pouco transparente em repouso (T1j, pedido do dono: «as cores muito
        // intensas»); inteira quando um fio arrastado procura onde entrar.
        style={{
          top: 0,
          backgroundColor:
            state === "acesa" ? color : `color-mix(in srgb, ${color} 62%, transparent)`,
        }}
        className={`!z-10 !size-4 !border-2 !border-canvas transition-[opacity,transform] hover:scale-125 ${
          state === "acesa" ? "scale-150" : state === "apagada" ? "opacity-30" : ""
        }`}
      />

      {/* A explicação, no desenho da de «Continuar deste vídeo» (T1j, 18/12/2026):
          uma caixa de largura fixa, o nome em cima e a frase embaixo, quebrando
          em linhas — era uma faixa de uma linha só, esticada por cima (ou por
          trás) dos cards vizinhos. Enquanto o ponteiro está na porta, o bloco
          vem para a frente (globals.css), e a caixa é lida inteira. */}
      <div
        className={`absolute right-0 top-0 -translate-y-1/2 pr-4
                    transition-opacity ${
                      forced
                        ? "pointer-events-none opacity-100"
                        : "pointer-events-none opacity-0 group-hover/port:pointer-events-auto group-hover/port:opacity-100"
                    }`}
        data-port-label={spec.id}
      >
        <span
          role="tooltip"
          className="block w-64 rounded-lg border border-line-strong bg-canvas px-3 py-2 leading-snug
                     shadow-xl shadow-black/40"
        >
          <span className="flex items-center gap-1.5">
            {spec.spawn && !filled && state === "quieta" ? (
              <button
                type="button"
                onClick={spawn}
                title={copy.add(name)}
                aria-label={copy.add(name)}
                className="nodrag flex size-5 items-center justify-center rounded-full border border-dashed
                           border-line-strong text-sm leading-none text-ink-muted transition-colors
                           hover:border-accent hover:text-ink"
              >
                +
              </button>
            ) : null}
            <span className="text-sm font-medium" style={{ color }}>
              {name}
            </span>
          </span>
          <span className="mt-1 block text-xs text-ink-muted">{own?.hint ?? copy.hints[spec.id]}</span>
        </span>
      </div>
    </div>
  );
}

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
