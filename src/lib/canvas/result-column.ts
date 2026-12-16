import type { Node, NodeChange } from "@xyflow/react";

/**
 * A coluna de resultados — T1a da Frente TikTok Shop (16/12/2026).
 *
 * O dono pediu que **todo resultado venha para a frente do canvas**: cada imagem
 * ou vídeo pronto vira um cartão sozinho, ao lado do bloco que o fez, «uma
 * ficando abaixo da outra […] se reorganizando automaticamente. Mas também […]
 * com a flexibilidade de eu poder organizar do jeito que eu quiser».
 *
 * As três frases viram três regras, todas aqui, numa função pura:
 *
 * 1. **Empilhar.** Os cartões da coluna de um bloco ficam um abaixo do outro, na
 *    ordem em que nasceram, a partir da altura do topo do bloco.
 * 2. **Arrumar sozinha.** A coluna é recalculada quando um cartão dela some,
 *    muda de altura, ou quando o bloco se move — e o resultado só depende do
 *    grafo, então reabrir o canvas não move nada nem o marca como alterado.
 * 3. **Respeitar a mão.** O cartão que a pessoa arrasta **sai da coluna**
 *    (`inColumn: false`) e fica onde ela soltou, para sempre.
 *
 * Só entram na coluna os cartões que nasceram nela (`inColumn: true`). Os que
 * já existiam antes desta fase não têm a marca e não se movem: arrumar sozinho
 * o canvas antigo de alguém seria desfazer o trabalho dele.
 */

/** A distância entre o bloco e a coluna. */
export const COLUMN_GAP_X = 72;
/** A distância entre um cartão e o de baixo. */
export const COLUMN_GAP_Y = 24;
/** O tamanho de um cartão antes de o React Flow medi-lo. */
export const RESULT_CARD_FALLBACK = { width: 256, height: 320 } as const;
/** A largura de um bloco antes de ser medido. */
const SOURCE_FALLBACK_WIDTH = 380;

type Position = { x: number; y: number };

function isColumnCard(node: Node, sourceNodeId: string): boolean {
  return (
    node.type === "result" &&
    node.data.sourceNodeId === sourceNodeId &&
    node.data.inColumn === true
  );
}

function orderOf(node: Node): number {
  return typeof node.data.columnOrder === "number" ? node.data.columnOrder : 0;
}

function heightOf(node: Node): number {
  return node.measured?.height ?? node.height ?? RESULT_CARD_FALLBACK.height;
}

/** Onde a coluna de um bloco começa: à direita dele, na altura do topo. */
function columnOrigin(source: Node): Position {
  const width = source.measured?.width ?? source.width ?? SOURCE_FALLBACK_WIDTH;

  return { x: source.position.x + width + COLUMN_GAP_X, y: source.position.y };
}

/** O número do próximo cartão da coluna deste bloco. */
export function nextColumnOrder(nodes: readonly Node[], sourceNodeId: string): number {
  return nodes
    .filter((node) => isColumnCard(node, sourceNodeId))
    .reduce((max, node) => Math.max(max, orderOf(node) + 1), 0);
}

/** Onde nasce o próximo cartão: embaixo do último da coluna. */
export function nextColumnPosition(nodes: readonly Node[], source: Node): Position {
  const origin = columnOrigin(source);
  const cards = nodes
    .filter((node) => isColumnCard(node, source.id))
    .sort((a, b) => orderOf(a) - orderOf(b));

  let y = origin.y;

  for (const card of cards) y += heightOf(card) + COLUMN_GAP_Y;

  return { x: origin.x, y };
}

/**
 * Recalcula a coluna destes blocos. Devolve **o mesmo array** quando nada saiu
 * do lugar — é isso que deixa quem chama saber que não há o que gravar.
 */
export function reflowColumns(nodes: Node[], sourceNodeIds: ReadonlySet<string>): Node[] {
  if (sourceNodeIds.size === 0) return nodes;

  const placed = new Map<string, Position>();

  for (const sourceId of sourceNodeIds) {
    const source = nodes.find((node) => node.id === sourceId);

    if (!source) continue;

    const origin = columnOrigin(source);
    const cards = nodes
      .filter((node) => isColumnCard(node, sourceId))
      .sort((a, b) => orderOf(a) - orderOf(b));

    let y = origin.y;

    for (const card of cards) {
      if (card.position.x !== origin.x || card.position.y !== y) {
        placed.set(card.id, { x: origin.x, y });
      }

      y += heightOf(card) + COLUMN_GAP_Y;
    }
  }

  if (placed.size === 0) return nodes;

  return nodes.map((node) => {
    const position = placed.get(node.id);

    return position ? { ...node, position } : node;
  });
}

/**
 * O que um lote de mudanças do React Flow pede da coluna.
 *
 * - `released`: cartões da coluna que a pessoa arrastou — saem dela.
 * - `sources`: blocos cuja coluna precisa ser recalculada.
 *
 * Lido **antes** de aplicar as mudanças, porque um cartão apagado só se sabe de
 * que bloco era enquanto ele ainda está no grafo.
 */
export function columnEffects(
  changes: readonly NodeChange[],
  nodes: readonly Node[],
): { released: Set<string>; sources: Set<string> } {
  const released = new Set<string>();
  const sources = new Set<string>();
  const byId = new Map(nodes.map((node) => [node.id, node]));

  for (const change of changes) {
    if (!("id" in change)) continue;

    const node = byId.get(change.id);

    if (!node) continue;

    const inColumn = node.type === "result" && node.data.inColumn === true;
    const ownerId = typeof node.data.sourceNodeId === "string" ? node.data.sourceNodeId : null;

    if (change.type === "position" && change.dragging === true && inColumn) {
      // A mão venceu: arrastou, saiu da coluna. E a coluna de onde ele saiu
      // fecha o buraco.
      released.add(node.id);
      if (ownerId) sources.add(ownerId);
      continue;
    }

    if ((change.type === "remove" || change.type === "dimensions") && inColumn && ownerId) {
      sources.add(ownerId);
      continue;
    }

    // O bloco que se move leva a coluna dele junto.
    if ((change.type === "position" || change.type === "dimensions") && node.type !== "result") {
      if (nodes.some((other) => isColumnCard(other, node.id))) sources.add(node.id);
    }
  }

  return { released, sources };
}
