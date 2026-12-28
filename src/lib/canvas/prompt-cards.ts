import type { Edge, Node } from "@xyflow/react";

import { findMentions, sceneWithoutMentions } from "@/lib/generation/mentions";

/**
 * The Input de Prompt — E5b, docs/plano-estilos-video.md.
 *
 * A card that holds words and hands them to any number of generating blocks. The
 * wire IS the link: nothing is copied into the block, so there is no second copy
 * to go stale when the card is edited — the block reads the card through the edge,
 * every time.
 *
 * Pure: the block, the capacity rule and the click all ask the same functions.
 */

export const PROMPT_SOURCE = "input-prompt";

/** The blocks that have a sentence of their own to add to. */
const PROMPT_TARGETS: ReadonlySet<string> = new Set(["generator", "video-generator", "clip-generator"]);

export function isPromptSource(node: Node | undefined): boolean {
  return node?.type === PROMPT_SOURCE;
}

export function takesPrompt(node: Node | undefined): boolean {
  return PROMPT_TARGETS.has(node?.type ?? "");
}

/** The text of every Prompt card wired into this block, in the order of the wires. */
export function wiredPrompt(
  nodes: readonly Node[],
  edges: readonly Edge[],
  targetId: string,
): string {
  const texts: string[] = [];
  const seen = new Set<string>();

  for (const edge of edges) {
    if (edge.target !== targetId || seen.has(edge.source)) continue;

    const card = nodes.find((node) => node.id === edge.source);

    if (!card || !isPromptSource(card)) continue;

    seen.add(edge.source);

    if (typeof card.data.text === "string" && card.data.text.trim() !== "") {
      texts.push(card.data.text);
    }
  }

  return texts.reduce((joined, text) => joinPrompt(text, joined), "");
}

/** Two sentences side by side need something between them. */
function closed(text: string): string {
  return /[.!?…,;:]$/.test(text) ? text : `${text}.`;
}

/**
 * The block's own words first, the card's after.
 *
 * First because that is where «Personagem» types the `@`: «@luna» plus «na praia»
 * has to read «@luna na praia», and the other way round leaves a name hanging at
 * the end of somebody else's sentence.
 */
export function joinPrompt(card: string, own: string): string {
  const fromCard = card.trim();
  const fromBlock = own.trim();

  if (fromCard === "") return own;
  if (fromBlock === "") return fromCard;

  const onlyMention = sceneWithoutMentions(fromBlock, findMentions(fromBlock)) === "";

  return `${onlyMention ? fromBlock : closed(fromBlock)} ${fromCard}`;
}
