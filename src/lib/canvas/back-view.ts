import type { Edge, Node } from "@xyflow/react";

import { readCommercialMode } from "@/lib/styles/commercial-mode";
import { imageChoiceOf, readCarriedStyle, readImageStyle, STYLE_MENU } from "@/lib/styles/menu";

/**
 * The back view of a finished picture — E5c, docs/plano-estilos-video.md.
 *
 * Two pictures of the same scene, front and back, so a clip can turn the person
 * around without inventing what is behind her. This file answers two questions
 * about the graph and changes nothing: which wire means «de costas», and what
 * block would make the back of a given Resultado.
 */

/**
 * The video block's second entrance. Named, so a wire says by itself which of
 * the two pictures it brings — the starting one keeps the unnamed entrance every
 * saved graph already uses.
 */
export const BACK_HANDLE = "costas";

/** A Resultado made from behind: it goes to the second entrance, never the first. */
export function isBackResult(node: Node | undefined): boolean {
  return node?.type === "result" && readCarriedStyle(node.data.style)?.angle === "de_costas";
}

type Reference = {
  assetId: string;
  kind: string | null;
  origem: string;
  groupId?: string | null;
  papel?: string | null;
  lado?: string | null;
};

function referencesOf(node: Node): Reference[] {
  return Array.isArray(node.data.references) ? (node.data.references as Reference[]) : [];
}

export type BackViewPlan =
  /** Not a picture this gesture applies to: the button does not exist. */
  | { state: "none" }
  /** The block that made the picture left the canvas: nothing to copy from. */
  | { state: "no_block" }
  /** No product in that block has a photo of its back. */
  | { state: "no_back_photo" }
  /** Already prepared: the gesture shows it instead of making a second one. */
  | { state: "exists"; blockId: string }
  | { state: "ready"; source: Node };

export function backViewPlan(nodes: readonly Node[], result: Node | undefined): BackViewPlan {
  const style = result?.type === "result" ? readCarriedStyle(result.data.style) : null;
  const assetId = result?.data.assetId;

  if (!result || !style || style.angle || result.data.kind === "video") return { state: "none" };
  if (typeof assetId !== "string") return { state: "none" };
  if (!STYLE_MENU[style.key].angles.includes("de_costas")) return { state: "none" };

  const existing = nodes.find(
    (node) =>
      node.type === "generator" &&
      !readCommercialMode(node.data.commercial) &&
      readImageStyle(node.data.style)?.angle === "de_costas" &&
      referencesOf(node).some(
        (reference) => reference.assetId === assetId && reference.origem === "resultado",
      ),
  );

  if (existing) return { state: "exists", blockId: existing.id };

  const source = nodes.find(
    (node) => node.id === result.data.sourceNodeId && node.type === "generator",
  );

  if (!source) return { state: "no_block" };
  if (!referencesOf(source).some((reference) => reference.lado === "costas")) {
    return { state: "no_back_photo" };
  }

  return { state: "ready", source };
}

/**
 * The block that makes the back: the question of the front one, asked from the
 * other side.
 *
 * What is NOT carried is what the front picture already answers — the Pose, the
 * Cenário, and any other picture wired in — plus everything that points at what
 * the original block produced. The model, the format, the text and the products
 * come along, with their wires.
 */
export function backViewBlock(input: {
  id: string;
  source: Node;
  result: Node;
  edges: readonly Edge[];
  nodes: readonly Node[];
  position: { x: number; y: number };
}): { node: Node; edges: Edge[] } {
  const { id, source, result } = input;
  const carried = readCarriedStyle(result.data.style)!;
  const current = readImageStyle(source.data.style);
  // The style the PICTURE was made with: the block may have moved on since.
  const style =
    current?.key === carried.key
      ? current
      : {
          ...imageChoiceOf({
            key: carried.key,
            imageChoice: null,
            videoChoice: null,
            imageExtraPt: null,
            videoExtraPt: null,
          }),
          finish: carried.finish,
        };

  const kept = referencesOf(source).filter(
    (reference) =>
      reference.groupId && reference.papel !== "pose" && reference.kind !== "cenario",
  );
  const groups = new Set(kept.map((reference) => reference.groupId));

  const data = structuredClone(source.data);

  // A previously generated front view still owns its original back-view
  // action, even if the source block now directs commercial shots.
  delete data.commercial;
  delete data.lastAssetIds;
  delete data.lastGenerationIds;
  delete data.lastAssetId;
  delete data.lastGenerationId;

  return {
    node: {
      id,
      type: "generator",
      position: input.position,
      data: {
        ...data,
        style: { ...style, angle: "de_costas", mirror: null },
        quantity: 1,
        referencesEnabled: true,
        references: [
          ...structuredClone(kept),
          {
            assetId: result.data.assetId,
            kind: null,
            instrucao: "",
            origem: "resultado",
            inputType: "result",
          },
        ],
      },
    },
    edges: [
      ...input.edges
        .filter((edge) => {
          if (edge.target !== source.id) return false;

          const from = input.nodes.find((node) => node.id === edge.source);

          return groups.has(edge.source) || from?.type === "input-prompt";
        })
        .map((edge) => ({ ...edge, id: `${edge.source}->${id}`, target: id, selected: false })),
      { id: `${result.id}->${id}`, source: result.id, target: id },
    ],
  };
}
