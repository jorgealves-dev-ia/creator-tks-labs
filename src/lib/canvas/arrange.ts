import type { Edge, Node } from "@xyflow/react";

import { COLUMN_GAP_X, COLUMN_GAP_Y, RESULT_CARD_FALLBACK } from "@/lib/canvas/result-column";
import { IMAGE_PORTS, portForCard, portsFor } from "@/lib/canvas/ports";

/**
 * Onde um card nasce, e o «Reorganizar» — T1j, 18/12/2026, pedido do dono.
 *
 * Duas falas viram duas funções, as duas puras (sem store, sem React, sem
 * relógio), para a prova rodar fora do navegador:
 *
 * - **`placeNewNode`** — «que eles nasçam antes do bloco, já na direção […] e
 *   nunca um sobre o outro. Sempre para baixo, onde tiver espaço». Um card de
 *   input nasce **à esquerda** do bloco de geração mais perto do centro da tela,
 *   na ordem das portas do bloco (personagem em cima, texto embaixo), e desce
 *   até achar espaço livre. Sem bloco que o receba, nasce no centro da tela, e
 *   desce do mesmo jeito. **Nasce solto:** ligar o fio continua sendo da pessoa.
 * - **`arrangeFlow`** — o botão «Reorganizar» da bússola: o fluxo inteiro em
 *   colunas da esquerda para a direita, na ordem em que as coisas acontecem
 *   (inputs → bloco → o que vem depois), e cada coluna de cima para baixo na
 *   ordem das portas. Um passo só no Ctrl Z, porque é um lote só.
 *
 * Os cartões da coluna de resultados (`inColumn`, T1a) não entram na conta: eles
 * seguem o bloco deles sozinhos (`reflowColumns`), e aqui só ocupam o espaço à
 * direita do bloco, para a coluna seguinte não cair em cima deles.
 */

type Size = { width: number; height: number };
type Point = { x: number; y: number };
type Rect = Point & Size;

/** A folga entre dois cards, em qualquer direção. */
export const NODE_GAP = 32;
/** A distância entre uma coluna e a próxima. */
export const COLUMN_SPACING = 96;
/** O passo da descida à procura de espaço livre. */
const SEARCH_STEP = 16;
/** Até onde se desce antes de desistir e aceitar o último lugar tentado. */
const SEARCH_LIMIT = 20000;

/** O tamanho de um card antes de o React Flow medi-lo — por tipo. */
const FALLBACK_SIZE: Readonly<Record<string, Size>> = {
  generator: { width: 480, height: 640 },
  "video-generator": { width: 400, height: 560 },
  "clip-generator": { width: 400, height: 560 },
  storyboard: { width: 736, height: 640 },
  machine: { width: 864, height: 420 },
  result: RESULT_CARD_FALLBACK,
  character: { width: 224, height: 180 },
};
const INPUT_FALLBACK: Size = { width: 224, height: 300 };

/** Os blocos que recebem cards pelas portas. */
const BLOCKS_WITH_PORTS = ["generator", "video-generator", "clip-generator"] as const;

export function sizeOf(node: Pick<Node, "type" | "measured" | "width" | "height">): Size {
  const fallback = FALLBACK_SIZE[node.type ?? ""] ?? INPUT_FALLBACK;

  return {
    width: node.measured?.width ?? node.width ?? fallback.width,
    height: node.measured?.height ?? node.height ?? fallback.height,
  };
}

function rectOf(node: Node): Rect {
  return { ...node.position, ...sizeOf(node) };
}

function overlaps(a: Rect, b: Rect, gap = NODE_GAP): boolean {
  return (
    a.x < b.x + b.width + gap &&
    b.x < a.x + a.width + gap &&
    a.y < b.y + b.height + gap &&
    b.y < a.y + a.height + gap
  );
}

/** O primeiro lugar livre descendo a partir de `start`, na mesma coluna. */
export function freeSpotBelow(start: Point, size: Size, taken: readonly Rect[]): Point {
  let y = start.y;

  for (let travelled = 0; travelled <= SEARCH_LIMIT; travelled += SEARCH_STEP) {
    const candidate = { x: start.x, y, ...size };
    const hit = taken.filter((rect) => overlaps(candidate, rect));

    if (hit.length === 0) return { x: start.x, y };

    // Pula direto para baixo do mais baixo que atrapalha — e não de 16 em 16.
    y = Math.max(y + SEARCH_STEP, ...hit.map((rect) => rect.y + rect.height + NODE_GAP));
  }

  return { x: start.x, y };
}

/** A ordem de um tipo de card nas portas do Gerar Imagem; a personagem é a primeira. */
export function portOrder(type: string | undefined): number {
  if (type === "character") return 0;

  const index = IMAGE_PORTS.findIndex((spec) => spec.accepts.includes(type ?? ""));

  return index === -1 ? IMAGE_PORTS.length : index;
}

function isInput(type: string | undefined): boolean {
  return type === "character" || (type ?? "").startsWith("input-");
}

function isColumnResult(node: Node): boolean {
  return node.type === "result" && node.data.inColumn === true;
}

/** A porta de um card num bloco, em índice — o mesmo `portForCard` que desenha o fio. */
function portIndexOn(block: Node, cardType: string | undefined): number | null {
  const spec = portForCard(block.type, cardType);

  if (!spec) return null;

  return portsFor(block.type)?.indexOf(spec) ?? null;
}

/**
 * Onde nasce um card novo.
 *
 * `center` é o centro da tela em coordenadas do canvas — o lugar de antes, que
 * continua valendo quando não há bloco para o card.
 */
export function placeNewNode(type: string, nodes: readonly Node[], center: Point): Point {
  const size = sizeOf({ type });
  const taken = nodes.map(rectOf);

  const anchor = isInput(type) ? nearestBlockFor(type, nodes, center) : null;

  if (!anchor) {
    return freeSpotBelow({ x: center.x - size.width / 2, y: center.y - size.height / 2 }, size, taken);
  }

  const x = anchor.position.x - COLUMN_SPACING - size.width;
  const order = portOrder(type);

  // Começa embaixo dos cards que já estão à esquerda do bloco e vêm antes deste
  // na ordem das portas; sem nenhum, na altura do topo do bloco.
  const before = nodes.filter(
    (node) =>
      isInput(node.type) &&
      portOrder(node.type) <= order &&
      inLeftBand(node, anchor),
  );
  const y = before.reduce(
    (lowest, node) => Math.max(lowest, node.position.y + sizeOf(node).height + NODE_GAP),
    anchor.position.y,
  );

  return freeSpotBelow({ x, y }, size, taken);
}

/** O card está na faixa à esquerda do bloco (a coluna de inputs dele)? */
function inLeftBand(node: Node, block: Node): boolean {
  const rect = rectOf(node);
  const blockRect = rectOf(block);

  return (
    rect.x + rect.width <= block.position.x &&
    rect.x + rect.width >= block.position.x - COLUMN_SPACING * 3 &&
    rect.y + rect.height > blockRect.y - NODE_GAP &&
    rect.y < blockRect.y + Math.max(blockRect.height, 2000)
  );
}

/**
 * O bloco com porta para este card mais perto do centro da tela — um Gerar
 * Imagem antes de um Gerar Vídeo: o vídeo também aceita qualquer imagem como
 * partida, e um input solto é, quase sempre, para gerar a imagem.
 */
function nearestBlockFor(type: string, nodes: readonly Node[], center: Point): Node | null {
  for (const kind of BLOCKS_WITH_PORTS) {
    const found = nearestOfKind(kind, type, nodes, center);

    if (found) return found;
  }

  return null;
}

function nearestOfKind(kind: string, type: string, nodes: readonly Node[], center: Point): Node | null {
  let best: Node | null = null;
  let bestDistance = Infinity;

  for (const node of nodes) {
    if (node.type !== kind) continue;
    if (portIndexOn(node, type) === null) continue;

    const { width, height } = sizeOf(node);
    const dx = node.position.x + width / 2 - center.x;
    const dy = node.position.y + height / 2 - center.y;
    const distance = dx * dx + dy * dy;

    if (distance < bestDistance) {
      best = node;
      bestDistance = distance;
    }
  }

  return best;
}

/**
 * O «Reorganizar»: as posições novas, por id. Só traz quem muda de lugar.
 *
 * 1. **Colunas pela ordem do fluxo.** Quem não recebe fio fica na coluna 0 se
 *    for um input, e na 1 se for um bloco; quem recebe fica uma coluna depois
 *    do mais à direita que o alimenta. Um resultado da coluna de um bloco conta
 *    como o próprio bloco — ele mora ao lado dele.
 * 2. **De cima para baixo.** Blocos na ordem em que a pessoa os deixou (pela
 *    altura). Inputs agrupados pelo bloco que alimentam — ou o mais próximo que
 *    os receberia —, e dentro do grupo na ordem das portas.
 * 3. **Alinhados.** Um bloco desce até a altura do primeiro card que o
 *    alimenta; nada se sobrepõe, porque cada coluna é uma pilha.
 */
export function arrangeFlow(nodes: readonly Node[], edges: readonly Edge[]): Map<string, Point> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const laid = nodes.filter((node) => !isColumnResult(node));

  if (laid.length === 0) return new Map();

  // Um resultado da coluna «é» o bloco dele para o fio que sai dele.
  const proxy = (id: string): string => {
    const node = byId.get(id);

    if (node && isColumnResult(node) && typeof node.data.sourceNodeId === "string" && byId.has(node.data.sourceNodeId)) {
      return node.data.sourceNodeId;
    }

    return id;
  };

  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();

  for (const edge of edges) {
    const source = proxy(edge.source);
    const target = proxy(edge.target);

    if (source === target || !byId.has(source) || !byId.has(target)) continue;

    incoming.set(target, [...(incoming.get(target) ?? []), source]);
    outgoing.set(source, [...(outgoing.get(source) ?? []), target]);
  }

  // 1. A coluna de cada um: o caminho mais longo desde quem não recebe nada.
  const rank = new Map<string, number>();
  const visiting = new Set<string>();

  const rankOf = (id: string): number => {
    const known = rank.get(id);

    if (known !== undefined) return known;
    if (visiting.has(id)) return 0; // um laço não trava a arrumação

    visiting.add(id);

    const node = byId.get(id);
    const sources = incoming.get(id) ?? [];
    const base = isInput(node?.type) ? 0 : 1;
    const value = sources.length === 0 ? base : Math.max(base, ...sources.map((source) => rankOf(source) + 1));

    visiting.delete(id);
    rank.set(id, value);

    return value;
  };

  for (const node of laid) rankOf(node.id);

  const columns = new Map<number, Node[]>();

  for (const node of laid) {
    const column = rank.get(node.id) ?? 0;

    columns.set(column, [...(columns.get(column) ?? []), node]);
  }

  const columnIndexes = [...columns.keys()].sort((a, b) => a - b);

  // 2. A ordem: primeiro os blocos (pela altura em que estão), depois os inputs
  //    pelo bloco que alimentam.
  const blockOrder = new Map<string, number>();

  for (const index of columnIndexes) {
    if (index === 0) continue;

    const sorted = [...(columns.get(index) ?? [])].sort(
      (a, b) => a.position.y - b.position.y || a.position.x - b.position.x,
    );

    columns.set(index, sorted);
    sorted.forEach((node) => blockOrder.set(node.id, blockOrder.size));
  }

  const blocks = laid.filter((node) => BLOCKS_WITH_PORTS.includes(node.type as (typeof BLOCKS_WITH_PORTS)[number]));

  const inputKey = (node: Node): [number, number, number] => {
    const targets = (outgoing.get(node.id) ?? []).map((id) => byId.get(id)).filter((n): n is Node => !!n);
    const anchor =
      [...targets].sort((a, b) => (blockOrder.get(a.id) ?? 0) - (blockOrder.get(b.id) ?? 0))[0] ??
      nearestBlockFor(node.type ?? "", blocks, { x: node.position.x, y: node.position.y });

    const group = anchor ? (blockOrder.get(anchor.id) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER;
    const port = anchor ? (portIndexOn(anchor, node.type) ?? portOrder(node.type)) : portOrder(node.type);

    return [group, port, node.position.y];
  };

  if (columns.has(0)) {
    const keyed = (columns.get(0) ?? []).map((node) => ({ node, key: inputKey(node) }));

    keyed.sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2]);
    columns.set(
      0,
      keyed.map((entry) => entry.node),
    );
  }

  // 3. As posições. O topo é o do fluxo como está; as colunas, lado a lado.
  const top = Math.min(...laid.map((node) => node.position.y));
  const left = Math.min(...laid.map((node) => node.position.x));
  const placed = new Map<string, Point>();
  let x = left;

  for (const index of columnIndexes) {
    const members = columns.get(index) ?? [];
    let cursor = top;
    const widest = Math.max(0, ...members.map((node) => footprintOf(node, nodes).width));

    for (const node of members) {
      const { height } = footprintOf(node, nodes);
      const feeders = (incoming.get(node.id) ?? [])
        .map((id) => placed.get(id))
        .filter((point): point is Point => !!point);
      const aligned = feeders.length > 0 ? Math.min(...feeders.map((point) => point.y)) : cursor;
      const y = Math.max(cursor, aligned);

      // A coluna dos inputs encosta pela direita, no bloco: os fios ficam curtos
      // e do mesmo tamanho. As outras alinham pela esquerda, onde o fio chega.
      const shift = index === 0 ? widest - footprintOf(node, nodes).width : 0;

      placed.set(node.id, { x: x + shift, y });
      cursor = y + height + NODE_GAP;
    }

    x += widest + COLUMN_SPACING;
  }

  const moves = new Map<string, Point>();

  for (const [id, point] of placed) {
    const node = byId.get(id);
    const rounded = { x: Math.round(point.x), y: Math.round(point.y) };

    if (node && (node.position.x !== rounded.x || node.position.y !== rounded.y)) moves.set(id, rounded);
  }

  return moves;
}

/** O espaço que um node ocupa — o bloco mais a coluna de resultados dele. */
function footprintOf(node: Node, nodes: readonly Node[]): Size {
  const own = sizeOf(node);
  const column = nodes.filter((other) => isColumnResult(other) && other.data.sourceNodeId === node.id);

  if (column.length === 0) return own;

  const columnWidth = Math.max(...column.map((card) => sizeOf(card).width));
  const columnHeight = column.reduce((sum, card) => sum + sizeOf(card).height + COLUMN_GAP_Y, -COLUMN_GAP_Y);

  return {
    width: own.width + COLUMN_GAP_X + columnWidth,
    height: Math.max(own.height, columnHeight),
  };
}
