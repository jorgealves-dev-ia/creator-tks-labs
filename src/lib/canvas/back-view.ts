import type { Edge, Node } from "@xyflow/react";

import type { FittingSource } from "@/lib/canvas/fitting-source";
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
  return node?.type === "result" &&
    (node.data.fittingView === "costas" || readCarriedStyle(node.data.style)?.angle === "de_costas");
}

type Reference = {
  inputType?: string;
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

  if (!result || result.type !== "result" || result.data.kind === "video") return { state: "none" };
  if (!style) {
    const source = nodes.find(n => n.id === result.data.sourceNodeId && n.type === "generator");
    const view = result.data.fittingView;
    if (!source || !result.data.generationId || typeof assetId !== "string" ||
      (view == null ? source.data.commercial !== "provador_virtual" : view !== "frente" && view !== "frente_fixa")) {
      return { state: "none" };
    }
    const existing = nodes.find(n => n.type === "generator" && n.data.commercial === "provador_virtual" &&
      n.data.fittingView === "costas" && referencesOf(n).some(r => r.inputType === "fitting-front" && r.assetId === assetId));
    if (existing) return { state: "exists", blockId: existing.id };
    if (!referencesOf(source).some(r => r.inputType === "input-product" && r.lado === "costas")) {
      return { state: "no_back_photo" };
    }
    return { state: "ready", source };
  }
  if (style.angle) return { state: "none" };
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
export function fittingBackBlock(input: Parameters<typeof backViewBlock>[0], front: FittingSource) {
  const { source, result, id, position } = input;
  if (front.assetId !== result.data.assetId || !["frente", "frente_fixa"].includes(front.view)) return null;
  const products = referencesOf(source).filter(r => r.inputType === "input-product" && r.groupId);
  const group = products[0]?.groupId;
  // One garment only. A missing rear photo may have been added after the selfie.
  if (!group || products.some(r => r.groupId !== group) || !products.some(r => r.lado === "costas") ||
      !front.products.length || !front.products.every(p => products.some(r =>
        r.assetId === p.assetId && (r.lado ?? null) === p.side)) ||
      products.some(r => r.lado !== "costas" && !front.products.some(p => p.assetId === r.assetId)) ||
      !input.edges.some(e => e.source === group && e.target === source.id)) return null;

  return {
    node: { id, type: "generator", position, data: {
      modelId: front.modelId, presetId: front.presetId, imageSize: front.imageSize,
      prompt: front.prompt, visual: front.visual, commercial: "provador_virtual", fittingView: "costas",
      quantity: 1, referencesEnabled: true,
      references: [...structuredClone(products), {
        expectedProduct: products.map(r => ({ assetId: r.assetId, side: r.lado ?? null })),
        assetId: front.assetId, kind: null, instrucao: "", origem: "resultado", inputType: "fitting-front",
      }],
    } },
    edges: [group, result.id].map(source => ({ source, target: id, id: `${source}->${id}` })),
  };
}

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
  delete data.fittingView;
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
