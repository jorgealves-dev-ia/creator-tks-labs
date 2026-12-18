"use client";

import { getViewportForBounds, useNodesInitialized, useReactFlow, useStore } from "@xyflow/react";
import { useEffect, useRef } from "react";

import {
  chooseOpening,
  rezoomAroundCenter,
  VIEW_PADDING,
  type SavedView,
} from "@/lib/canvas/comfort-view";

/**
 * Apresenta o fluxo quando ele abre — uma vez por abertura (T1h, 17/12/2026).
 *
 * Mora DENTRO do `<ReactFlow>` porque precisa dos nodes já medidos: o tamanho de
 * um bloco só existe depois de desenhado, e enquadrar antes disso cai num
 * retângulo de área zero. A troca é programática, então não suja o fluxo: só um
 * arrasto ou zoom da pessoa conta como edição.
 */
export function OpeningView({ saved }: { saved: SavedView | null }) {
  const { getNodes, getNodesBounds, setViewport } = useReactFlow();
  const measured = useNodesInitialized();
  const width = useStore((state) => state.width);
  const height = useStore((state) => state.height);
  const done = useRef(false);

  useEffect(() => {
    if (done.current || width === 0 || height === 0) return;

    const nodes = getNodes();

    // Com nodes, espera a medida; sem nenhum, não há o que esperar.
    if (nodes.length > 0 && !measured) return;

    done.current = true;

    const pane = { width, height };
    const bounds = nodes.length > 0 ? getNodesBounds(nodes) : null;
    const fit = bounds ? getViewportForBounds(bounds, width, height, 0.01, 4, VIEW_PADDING) : null;
    const opening = chooseOpening({ nodeCount: nodes.length, fitZoom: fit?.zoom ?? 1, saved });

    if (opening.kind === "empty") {
      void setViewport(rezoomAroundCenter(saved ?? { x: 0, y: 0, zoom: 1 }, opening.zoom, pane));
    } else if (opening.kind === "where_left" && saved) {
      void setViewport(rezoomAroundCenter(saved, opening.zoom, pane));
    } else if (bounds) {
      void setViewport(
        getViewportForBounds(bounds, width, height, opening.zoom, opening.zoom, VIEW_PADDING),
      );
    }
  }, [getNodes, getNodesBounds, height, measured, saved, setViewport, width]);

  return null;
}
