import type { Connection, Edge, Node } from "@xyflow/react";

import { CLIP_PICTURE_CARDS } from "@/lib/canvas/clip";
import { BACK_HANDLE } from "@/lib/canvas/back-view";

/**
 * The named entrances of the generating blocks — T1e, 16/12/2026
 * (docs/plano-tiktok-shop.md, «T1e · as portas, conferidas no código»).
 *
 * A port is a DRAWING. The wire stored in the workflow is the one it always
 * was — no port name, except «De costas», which had one before ports existed —
 * and the canvas puts each wire on the port of the kind of card that sends it.
 * That is what keeps the request identical: the references are still numbered
 * in the order the wires were drawn, because nothing about the wires changed.
 *
 * Everything here is pure: no store, no React, no clock. The canvas asks two
 * questions of it — where does this wire go on screen, and may this wire be
 * drawn at all — and the blocks ask a third: which ports do I have.
 */

export type PortId =
  | "personagem"
  | "cena"
  | "produto"
  | "cenario"
  | "pose"
  | "referencia"
  | "texto"
  | "movimento"
  | "partida"
  | "costas";

/** The colour family of what a port receives — the same on the hole and on the wire. */
export type PortTone = "pessoa" | "cena" | "produto" | "lugar" | "pose" | "imagem" | "texto";

export type PortSpec = {
  id: PortId;
  /** The React Flow handle id. «De costas» keeps the id it already had. */
  handleId: string;
  /** The node types this port takes. */
  accepts: readonly string[];
  tone: PortTone;
  /** The card the port's «+» creates, already wired; null when it has no «+». */
  spawn: string | null;
};

/** Every card whose picture a generating block can take. */
const PICTURE_CARDS = [
  "result",
  "input-image",
  "input-product",
  "input-pose",
  "input-scene",
  "input-sheet",
] as const;

const handle = (id: PortId) => (id === "costas" ? BACK_HANDLE : `porta-${id}`);

function port(id: PortId, accepts: readonly string[], tone: PortTone, spawn: string | null): PortSpec {
  return { id, handleId: handle(id), accepts, tone, spawn };
}

/**
 * Gerar Imagem, top to bottom. The height is the order the request reads in:
 * who, the scene that directs, what is sold, where, how the body stands, what
 * else to look at, and words.
 */
export const IMAGE_PORTS: readonly PortSpec[] = [
  port("personagem", ["input-sheet"], "pessoa", "input-sheet"),
  port("cena", ["storyboard"], "cena", null),
  port("produto", ["input-product"], "produto", "input-product"),
  port("cenario", ["input-scene"], "lugar", "input-scene"),
  port("pose", ["input-pose"], "pose", "input-pose"),
  port("referencia", ["input-image", "result"], "imagem", "input-image"),
  port("texto", ["input-prompt"], "texto", "input-prompt"),
];

export const VIDEO_PORTS: readonly PortSpec[] = [
  port("partida", PICTURE_CARDS, "imagem", "input-image"),
  port("costas", PICTURE_CARDS, "imagem", "input-image"),
  port("movimento", ["input-motion"], "cena", "input-motion"),
  port("texto", ["input-prompt"], "texto", "input-prompt"),
];

/** «Criar um vídeo»: one picture and words, both optional; a movement to copy asks for the picture. */
const CLIP_PORTS: readonly PortSpec[] = [
  port("partida", CLIP_PICTURE_CARDS, "imagem", "input-image"),
  port("movimento", ["input-motion"], "cena", "input-motion"),
  port("texto", ["input-prompt"], "texto", "input-prompt"),
];

const PORTS_BY_BLOCK: Readonly<Record<string, readonly PortSpec[]>> = {
  generator: IMAGE_PORTS,
  "video-generator": VIDEO_PORTS,
  "clip-generator": CLIP_PORTS,
};

/** The ports of a block, or null for a node that has none. */
export function portsFor(blockType: string | undefined): readonly PortSpec[] | null {
  return PORTS_BY_BLOCK[blockType ?? ""] ?? null;
}

/** The port a kind of card belongs to on a kind of block — the first that takes it. */
export function portForCard(blockType: string | undefined, cardType: string | undefined): PortSpec | null {
  return portsFor(blockType)?.find((spec) => spec.accepts.includes(cardType ?? "")) ?? null;
}

/**
 * Where a stored wire is drawn: «De costas» when it says so, otherwise the port
 * of the card that sends it. A wire nobody can place — a card the block never
 * took, a card that is gone — is drawn on the block's general port, so a saved
 * flow never loses a wire on screen.
 */
export function drawnPort(blockType: string | undefined, edge: Edge, source: Node | undefined): PortSpec | null {
  const ports = portsFor(blockType);

  if (!ports) return null;

  if (edge.targetHandle === BACK_HANDLE) return ports.find((spec) => spec.id === "costas") ?? null;

  return (
    portForCard(blockType, source?.type) ??
    ports.find((spec) => spec.id === "referencia" || spec.id === "partida") ??
    null
  );
}

/** The colour of each tone — one hex for the hole and the wire, so the two never drift. `imagem` is the accent. */
export const TONE_STROKE: Readonly<Record<PortTone, string>> = {
  pessoa: "#f472b6",
  cena: "#a78bfa",
  produto: "#fb923c",
  lugar: "#34d399",
  pose: "#38bdf8",
  imagem: "#7b5cfa",
  texto: "#facc15",
};

/**
 * The edges as the canvas draws them: each wire into a generating block on its
 * port, in its colour. The edges in the store are not touched — this is the
 * same kind of drawing layer as `withBusyEdges`, and what is saved never passes
 * through here.
 */
export function withPortEdges<E extends Edge>(edges: E[], nodes: readonly Node[]): E[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  let changed = false;

  const drawn = edges.map((edge) => {
    const block = byId.get(edge.target);
    const spec = drawnPort(block?.type, edge, byId.get(edge.source));

    if (!spec) return edge;

    changed = true;

    return {
      ...edge,
      targetHandle: spec.handleId,
      style: { ...edge.style, stroke: TONE_STROKE[spec.tone], strokeWidth: 1.75 },
    };
  });

  return changed ? drawn : edges;
}

/** Why a wire dropped on a port was not drawn. */
export type PortRefusal = {
  nodeId: string;
  reason: "wrong_port";
  /** The port it was dropped on. */
  dropped: PortId;
  /** The port that takes this card on this block, or null when none does. */
  right: PortId | null;
  /** The kind of card, for the sentence. */
  card: string;
};

export type PortDecision =
  | { kind: "pass"; connection: Connection }
  | { kind: "refuse"; refusal: PortRefusal };

/**
 * A wire dropped on a port: drawn — handed to the store exactly as a wire was
 * before ports existed — or refused, with what to say.
 *
 * A connection that does not end on a port of a generating block passes
 * untouched: the Machine, the Roteiro and every other node keep their own rules.
 *
 * The video block's two picture ports both take a picture, because the store
 * already sends a picture made from behind to «De costas» wherever it is
 * dropped — that decision stays where it is.
 */
export function resolvePortConnection(nodes: readonly Node[], connection: Connection): PortDecision {
  const block = nodes.find((node) => node.id === connection.target);
  const ports = portsFor(block?.type);
  const dropped = ports?.find((spec) => spec.handleId === connection.targetHandle);

  if (!block || !ports || !dropped) return { kind: "pass", connection };

  const source = nodes.find((node) => node.id === connection.source);
  const card = source?.type ?? "";

  if (!dropped.accepts.includes(card)) {
    return {
      kind: "refuse",
      refusal: {
        nodeId: block.id,
        reason: "wrong_port",
        dropped: dropped.id,
        right: portForCard(block.type, card)?.id ?? null,
        card,
      },
    };
  }

  return {
    kind: "pass",
    connection: { ...connection, targetHandle: dropped.id === "costas" ? BACK_HANDLE : null },
  };
}
