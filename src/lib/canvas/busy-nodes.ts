import { create } from "zustand";

/**
 * Which blocks are generating right now — T1b, 16/12/2026.
 *
 * The canvas needs it to animate the wires that go INTO a busy block, and the
 * wires are drawn by the canvas, not by the block. Each generating block says it
 * here; nothing else writes.
 *
 * **Never part of the saved graph.** It lives beside the canvas store and not in
 * it: the edges the canvas saves stay exactly as they were, and a block that is
 * busy does not mark the canvas as changed.
 */

type BusyState = {
  busy: Readonly<Record<string, true>>;
  setBusy: (nodeId: string, on: boolean) => void;
};

export const useBusyNodes = create<BusyState>((set) => ({
  busy: {},
  setBusy: (nodeId, on) =>
    set((state) => {
      if (on === Boolean(state.busy[nodeId])) return state;

      const next: Record<string, true> = { ...state.busy };

      if (on) next[nodeId] = true;
      else delete next[nodeId];

      return { busy: next };
    }),
}));

/**
 * The edges as the canvas draws them: the ones entering a busy block run.
 *
 * Returns the same array when nothing is busy — React Flow then sees the store's
 * own edges, untouched.
 */
export function withBusyEdges<E extends { target: string; animated?: boolean; className?: string }>(
  edges: E[],
  busy: Readonly<Record<string, true>>,
): E[] {
  if (Object.keys(busy).length === 0) return edges;

  let changed = false;

  const drawn = edges.map((edge) => {
    if (!busy[edge.target]) return edge;

    changed = true;

    return {
      ...edge,
      animated: true,
      className: edge.className ? `${edge.className} edge-busy` : "edge-busy",
    };
  });

  return changed ? drawn : edges;
}
