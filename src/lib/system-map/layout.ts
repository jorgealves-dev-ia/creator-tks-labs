import type { MapEdge, MapNode, SystemMap } from "./schema";

/** Where the "Ver no GitHub" links point: the repository is public, the files are the docs. */
export const REPOSITORY_BLOB = "https://github.com/jorgealves-dev-ia/creator-tks-labs/blob/master/";

/**
 * Where each card sits, per layer — computed, never stored.
 *
 * The Central de Grupos map keeps a hand-placed (x, y) per card. With ~60 pieces in
 * five layers that becomes 300 numbers nobody keeps right, so here the file only
 * says each piece's ZONE, and a zone is a column: columns in the order of
 * `zones`, cards in the order of the file. A layer shows only its own pieces, so
 * empty columns disappear and the board stays compact.
 */
export const CARD = { width: 236, height: 92 } as const;

const GAP_X = 84;
const GAP_Y = 26;
const ZONE_LABEL = 34;

export interface PlacedCard {
  node: MapNode;
  x: number;
  y: number;
  /** Drawn only because a piece of the layer links to it. */
  context: boolean;
}

export interface PlacedZone {
  id: string;
  title: string;
  x: number;
}

export interface LayerLayout {
  cards: PlacedCard[];
  zones: PlacedZone[];
  edges: MapEdge[];
}

export function layoutLayer(map: SystemMap, layerId: string): LayerLayout {
  const own = new Set(map.nodes.filter((n) => n.layers.includes(layerId)).map((n) => n.id));
  const neighbours = new Set<string>();
  if (map.layers.find((l) => l.id === layerId)?.withNeighbours) {
    for (const e of map.edges) {
      if (own.has(e.from) && !own.has(e.to)) neighbours.add(e.to);
      if (own.has(e.to) && !own.has(e.from)) neighbours.add(e.from);
    }
  }
  const visible = map.nodes.filter((n) => own.has(n.id) || neighbours.has(n.id));
  const cards: PlacedCard[] = [];
  const zones: PlacedZone[] = [];
  let column = 0;

  for (const zone of map.zones) {
    const inZone = visible.filter((n) => n.zone === zone.id);
    if (inZone.length === 0) continue;

    const x = column * (CARD.width + GAP_X);
    zones.push({ id: zone.id, title: zone.title, x });
    inZone.forEach((node, row) => {
      cards.push({ node, x, y: ZONE_LABEL + row * (CARD.height + GAP_Y), context: neighbours.has(node.id) });
    });
    column += 1;
  }

  const ids = new Set(visible.map((n) => n.id));
  const edges = map.edges.filter((e) => ids.has(e.from) && ids.has(e.to));

  return { cards, zones, edges };
}

/** Pieces on the money layer: the card wears the money mark in every layer. */
export function touchesMoney(node: MapNode): boolean {
  return node.layers.includes("dinheiro");
}
