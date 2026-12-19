"use client";

import { useReactFlow } from "@xyflow/react";
import { useCallback } from "react";

import { RESULT_CARD_FALLBACK } from "@/lib/canvas/result-column";
import { useCanvasStore } from "@/lib/canvas/store";
import { loadResultCard } from "@/lib/generation/history";

/**
 * Pôr um resultado na coluna do bloco — T1a (16/12/2026).
 *
 * Um caminho só para os dois jeitos de um cartão nascer: o clique em «Usar no
 * fluxo» e a imagem ou o vídeo que acabou de ficar pronto. Os dois buscam a
 * legenda no que está **gravado** (`loadResultCard`), e os dois caem na mesma
 * coluna.
 *
 * O que muda entre eles é a cortesia:
 * - o **clique** destaca o cartão e leva a tela até ele, sempre;
 * - o cartão que **nasce sozinho** não mexe na seleção, e só move a tela quando
 *   ele nasceu fora da vista — quem está digitando noutro bloco não perde o
 *   lugar por causa de uma imagem que chegou.
 */
export type PlaceResult = (input: {
  assetId: string;
  generationId: string | null;
  kind?: "image" | "video";
  /** Veio de um clique da pessoa. */
  byClick: boolean;
}) => Promise<{ id: string; created: boolean } | null>;

export function useResultColumn(sourceNodeId: string): PlaceResult {
  const attachResultCard = useCanvasStore((state) => state.attachResultCard);
  const { setCenter, getZoom, getViewport } = useReactFlow();

  return useCallback<PlaceResult>(
    async ({ assetId, generationId, kind, byClick }) => {
      // Sem geração não há o que consultar: acontece com imagem de grafo antigo,
      // e o cartão dela já nasce com o "Ver prompt" desabilitado.
      const card = generationId ? await loadResultCard(generationId) : null;

      const attached = attachResultCard({
        sourceNodeId,
        select: byClick,
        data: {
          assetId,
          generationId,
          handle: card?.handle ?? null,
          versionNumber: card?.versionNumber ?? null,
          aspectRatio: card?.aspectRatio ?? null,
          ...(kind === "video" ? { kind: "video" } : {}),
          // O estilo viaja com a imagem: ligada a um Gerar Vídeo, ela o entrega.
          ...(card?.fitting ? { fittingView: card.fitting.view, fittingFrontId: card.fitting.frontAssetId } : {}),
          ...(card?.style ? { style: card.style } : {}),
        },
      });

      if (!attached) return null;

      const node = useCanvasStore.getState().nodes.find((entry) => entry.id === attached.id);

      if (!node) return attached;

      const width = node.measured?.width ?? RESULT_CARD_FALLBACK.width;
      const height = node.measured?.height ?? RESULT_CARD_FALLBACK.height;

      if (!byClick && insideView(node.position, { width, height }, getViewport())) return attached;

      // A tela vai até o cartão. Sem isto, um resultado num canvas grande é
      // indistinguível de nada ter acontecido.
      void setCenter(node.position.x + width / 2, node.position.y + height / 2, {
        zoom: getZoom(),
        duration: 400,
      });

      return attached;
    },
    [attachResultCard, getViewport, getZoom, setCenter, sourceNodeId],
  );
}

/** O cartão cabe inteiro na parte do canvas que está na tela? */
function insideView(
  position: { x: number; y: number },
  size: { width: number; height: number },
  viewport: { x: number; y: number; zoom: number },
): boolean {
  const pane = document.querySelector(".react-flow")?.getBoundingClientRect();

  if (!pane) return true;

  const left = -viewport.x / viewport.zoom;
  const top = -viewport.y / viewport.zoom;
  const right = left + pane.width / viewport.zoom;
  const bottom = top + pane.height / viewport.zoom;

  return (
    position.x >= left &&
    position.y >= top &&
    position.x + size.width <= right &&
    position.y + size.height <= bottom
  );
}
