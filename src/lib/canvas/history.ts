import type { Edge, Node } from "@xyflow/react";

/**
 * Ctrl Z on the canvas — T1f, 16/12/2026.
 *
 * Until now the canvas had no undo at all, and the shortcut bar the owner asked
 * for lists «Ctrl Z». A bar that promised a gesture that does nothing would be
 * the first lie on the screen, so undo is built before the bar names it.
 *
 * WHAT COMES BACK is the canvas document: the cards, where they sit, the wires
 * and what was written in the cards. NOT the view (zoom, pan), NOT the
 * selection, and NOT anything in the database — an image generated stays
 * generated, a Spark spent stays spent.
 *
 * ONE GESTURE, ONE STEP. A drag emits a change per frame and typing one per
 * letter; a step closes after `BURST_MS` without changes, so a drag is undone
 * whole and a word is undone whole.
 *
 * UNDO NEVER SPENDS. Nothing that submits to a provider starts from flow data:
 * a block generates on a click, and the Machine's batch lives in the block's own
 * state (R2) and starts only on its click. Undo can bring a deleted block back;
 * it can never bring back the click it received.
 *
 * Written against a minimal store shape so the harness can drive it with a
 * plain zustand store, exactly as the canvas does with the real one.
 */

export const HISTORY_LIMIT = 50;
export const BURST_MS = 500;

/**
 * Bookkeeping a block keeps about the world, not about the drawing: which
 * finished videos already became a Result card. Undo leaves it as it is NOW —
 * putting an older list back would make the card of a video be born again.
 */
const KEPT_FIELDS = ["placedResults"] as const;

export type HistoryState = {
  projectId: string | null;
  workflowId: string | null;
  nodes: Node[];
  edges: Edge[];
  revision: number;
  saveStatus: string;
  removeuArestaNestaSessao: boolean;
  notice: unknown;
};

type StoreApi<S extends HistoryState> = {
  getState: () => S;
  setState: (partial: Partial<S> | ((state: S) => Partial<S>)) => void;
  subscribe: (listener: (state: S, previous: S) => void) => () => void;
};

type Snapshot = { nodes: Node[]; edges: Edge[] };

export type CanvasHistory = {
  undo: () => boolean;
  redo: () => boolean;
  canUndo: () => boolean;
  canRedo: () => boolean;
  /** Closes the step being built, as the timer would. The harness's clock. */
  settle: () => void;
  dispose: () => void;
};

/**
 * The document only: what a save keeps, minus the view, the selection and the
 * bookkeeping (`KEPT_FIELDS`) — a block noting that a video became a card is not
 * a step anybody would want to undo.
 */
export function documentSignature(nodes: readonly Node[], edges: readonly Edge[]): string {
  return JSON.stringify({
    nodes: nodes.map((node) => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: withoutBookkeeping(node.data),
      parentId: node.parentId,
      width: node.width,
      height: node.height,
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle ?? null,
      targetHandle: edge.targetHandle ?? null,
    })),
  });
}

function withoutBookkeeping(data: Record<string, unknown>): Record<string, unknown> {
  if (!KEPT_FIELDS.some((field) => field in data)) return data;

  const rest = { ...data };

  for (const field of KEPT_FIELDS) delete rest[field];

  return rest;
}

export function createCanvasHistory<S extends HistoryState>(
  store: StoreApi<S>,
  options: { burstMs?: number; limit?: number } = {},
): CanvasHistory {
  const burstMs = options.burstMs ?? BURST_MS;
  const limit = options.limit ?? HISTORY_LIMIT;

  let past: Snapshot[] = [];
  let future: Snapshot[] = [];
  let burstOpen = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let applying = false;

  const initial = store.getState();
  let stable: Snapshot = { nodes: initial.nodes, edges: initial.edges };
  let stableSignature = documentSignature(stable.nodes, stable.edges);

  function clearTimer() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }

  function settle() {
    clearTimer();

    if (!burstOpen) return;

    burstOpen = false;
    const state = store.getState();
    stable = { nodes: state.nodes, edges: state.edges };
    stableSignature = documentSignature(stable.nodes, stable.edges);

    // A burst that ended where it began (a card dragged and dropped back, a
    // letter typed and erased) is no step at all.
    const top = past[past.length - 1];

    if (top && documentSignature(top.nodes, top.edges) === stableSignature) past.pop();
  }

  function reset(state: S) {
    clearTimer();
    past = [];
    future = [];
    burstOpen = false;
    stable = { nodes: state.nodes, edges: state.edges };
    stableSignature = documentSignature(stable.nodes, stable.edges);
  }

  const unsubscribe = store.subscribe((state, previous) => {
    // Another flow, or the same one loaded again: undo never crosses a load.
    if (
      state.workflowId !== previous.workflowId ||
      state.projectId !== previous.projectId ||
      state.revision < previous.revision
    ) {
      reset(state);
      return;
    }

    if (applying) return;
    if (state.nodes === previous.nodes && state.edges === previous.edges) return;

    // A change that is not an edit (measuring, selecting, the scene cache the
    // Storyboard republishes) moves the baseline without making a step.
    if (state.revision === previous.revision) {
      if (!burstOpen) {
        stable = { nodes: state.nodes, edges: state.edges };
        stableSignature = documentSignature(stable.nodes, stable.edges);
      }

      return;
    }

    if (!burstOpen) {
      // A pan or a zoom bumps the revision too (the view is saved) without
      // touching the document: no step.
      if (documentSignature(state.nodes, state.edges) === stableSignature) return;

      past.push(stable);
      if (past.length > limit) past = past.slice(past.length - limit);
      future = [];
      burstOpen = true;
    }

    clearTimer();
    timer = setTimeout(settle, burstMs);
  });

  function apply(target: Snapshot) {
    const current = store.getState();
    const nowById = new Map(current.nodes.map((node) => [node.id, node]));
    const targetEdgeIds = new Set(target.edges.map((edge) => edge.id));
    const dropsWire = current.edges.some((edge) => !targetEdgeIds.has(edge.id));

    const nodes = target.nodes.map((node) => {
      const now = nowById.get(node.id);
      let data = node.data;

      for (const field of KEPT_FIELDS) {
        if (now && now.data[field] !== undefined) data = { ...data, [field]: now.data[field] };
      }

      return { ...node, data, selected: false, dragging: false };
    });

    applying = true;

    try {
      store.setState((state) => ({
        nodes,
        edges: target.edges,
        revision: state.revision + 1,
        saveStatus: "dirty",
        // Undo that takes wires away is the person taking them away: the graph
        // lock (04/09) refuses only a save that loses wires nobody asked to lose.
        removeuArestaNestaSessao: state.removeuArestaNestaSessao || dropsWire,
        notice: null,
      }) as Partial<S>);
    } finally {
      applying = false;
    }

    const state = store.getState();
    stable = { nodes: state.nodes, edges: state.edges };
    stableSignature = documentSignature(stable.nodes, stable.edges);
  }

  return {
    undo() {
      settle();

      const target = past.pop();

      if (!target) return false;

      future.push(stable);
      apply(target);

      return true;
    },
    redo() {
      settle();

      const target = future.pop();

      if (!target) return false;

      past.push(stable);
      apply(target);

      return true;
    },
    canUndo: () => burstOpen || past.length > 0,
    canRedo: () => !burstOpen && future.length > 0,
    settle,
    dispose() {
      clearTimer();
      unsubscribe();
    },
  };
}

/** Ctrl Z inside a text field undoes letters, never the canvas. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as { tagName?: unknown }).tagName !== "string") return false;

  const element = target as HTMLElement;
  const tag = element.tagName.toLowerCase();

  return tag === "input" || tag === "textarea" || tag === "select" || element.isContentEditable === true;
}

export type HistoryKey = "undo" | "redo" | null;

/** Ctrl Z · Ctrl Shift Z · Ctrl Y (⌘ on a Mac). */
export function historyKeyOf(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): HistoryKey {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return null;

  const key = event.key.toLowerCase();

  if (key === "z") return event.shiftKey ? "redo" : "undo";
  if (key === "y" && !event.shiftKey) return "redo";

  return null;
}
