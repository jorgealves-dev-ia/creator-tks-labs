"use client";

import { BaseEdge, getBezierPath, type EdgeProps } from "@xyflow/react";
import { useState } from "react";

/**
 * O fio que corre — T1j, 18/12/2026, pedido do dono.
 *
 * O fio ligado é um **degradê**: forte no card de onde sai, suave onde toca o
 * bloco (pedido do dono, olhando o site do React Flow). Por ele **caminha um pulso de luz** na cor
 * do que ele carrega, do card até o bloco — só o percurso: um anel que acendia
 * a bolinha na chegada saiu no mesmo dia, chamativo demais para o dono. Só
 * desenho: o fio guardado e o pedido não mudam.
 *
 * **Cada fio tem o seu tempo.** O pulso começa com um atraso negativo tirado do
 * relógio da página mais um deslocamento que vem do id do fio, para o canvas
 * não piscar inteiro de uma vez.
 *
 * O fio do bloco que está gerando continua com o tracejado que corre (T1b), sem
 * pulso: aquilo é «trabalhando», e não pode parecer a mesma coisa. Com
 * «reduzir movimento» ligado no sistema, nada se mexe (`globals.css`).
 */

/** Um passeio inteiro do pulso, em milissegundos. Em `globals.css`, o mesmo número. */
export const PULSE_PERIOD_MS = 2800;

/** O deslocamento de um fio, estável: o mesmo id dá sempre o mesmo tempo. */
export function pulseOffsetMs(edgeId: string): number {
  let hash = 0;

  for (let index = 0; index < edgeId.length; index += 1) {
    hash = (hash * 31 + edgeId.charCodeAt(index)) | 0;
  }

  return Math.abs(hash) % PULSE_PERIOD_MS;
}

/**
 * O atraso negativo que põe a animação na fase de agora. Calculado uma vez, ao
 * nascer: recalcular a cada desenho mudaria a fase de uma animação já rodando.
 */
export function usePulseDelay(edgeId: string | null): string | undefined {
  const [delay] = useState(() =>
    edgeId === null
      ? undefined
      : `-${Math.round((performance.now() + pulseOffsetMs(edgeId)) % PULSE_PERIOD_MS)}ms`,
  );

  return delay;
}

export function FlowEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  interactionWidth,
  animated,
}: EdgeProps) {
  const [path] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  const delay = usePulseDelay(id);
  // O fio de porta vem com a cor dela (withPortEdges); os outros, na cor da casa.
  const color = typeof style?.stroke === "string" ? style.stroke : "#7b5cfa";
  const gradientId = `edge-fade-${id.replace(/[^a-zA-Z0-9_-]/g, "_")}`;

  return (
    <>
      {animated ? null : (
        <defs>
          {/* Em coordenadas do canvas, de ponta a ponta: o degradê segue o fio
              para qualquer lado que ele vá. */}
          <linearGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            x1={sourceX}
            y1={sourceY}
            x2={targetX}
            y2={targetY}
          >
            <stop offset="0" stopColor={color} stopOpacity={0.95} />
            <stop offset="1" stopColor={color} stopOpacity={0.22} />
          </linearGradient>
        </defs>
      )}
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        interactionWidth={interactionWidth}
        style={animated ? style : { ...style, stroke: `url(#${gradientId})` }}
      />
      {animated ? null : (
        <g className="edge-pulse" style={{ color }} aria-hidden data-edge-pulse>
          {/* A cauda, larga e apagada; a cabeça, curta e acesa. Mesma frente. */}
          <path d={path} pathLength={1} className="edge-pulse-tail" style={{ animationDelay: delay }} />
          <path d={path} pathLength={1} className="edge-pulse-head" style={{ animationDelay: delay }} />
        </g>
      )}
    </>
  );
}
