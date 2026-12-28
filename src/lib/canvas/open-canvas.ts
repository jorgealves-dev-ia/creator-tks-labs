import "server-only";

import { signAssetUrls, type SignedAssetUrls } from "@/lib/assets/actions";
import type { CharacterEntity } from "@/lib/entities/types";
import { listNodeGenerations, listNodeVideos } from "@/lib/generation/history";
import { listGenerationTimes } from "@/lib/generation/timing-actions";

import type { CanvasGraph } from "./graph";
import { assetIdsInGraph, type CanvasOpening } from "./opening";

/** The ceiling of `signAssetUrls`: past it the call is refused, not trimmed. */
const IDS_PER_CALL = 60;

/**
 * Blocks of each kind answered with the page. A canvas with more than this
 * still works: the ones left out ask for themselves, as they always did.
 */
const MAX_BLOCKS = 24;

/**
 * Starts every reading the canvas needs to show its pictures, and waits for none.
 *
 * The readings are the very functions the cards call — same session, same RLS,
 * same shape —, so there is no second way of building a list that could
 * disagree with the first. Why this exists is in `opening.ts`.
 */
export function openCanvas(input: {
  projectId: string;
  graph: CanvasGraph;
  characters: readonly CharacterEntity[];
}): CanvasOpening {
  const { projectId, graph, characters } = input;

  // The characters' faces ride in the same batch as the cards' pictures: they
  // are asked for in the same instant, by the rail and by the reference strip.
  const faces = characters.flatMap((character) => [
    character.coverAssetId,
    character.activeVersion?.sheet.imagens_canonicas.folha_completa ?? null,
  ]);

  const ids = [
    ...new Set([...assetIdsInGraph(graph.nodes), ...faces.filter((id): id is string => Boolean(id))]),
  ];

  const blocks = (type: string) =>
    graph.nodes.filter((node) => node.type === type).slice(0, MAX_BLOCKS);

  return {
    urls: orNull(signAll(ids)),
    times: orNull(listGenerationTimes()),
    generations: Object.fromEntries(
      blocks("generator").map((node) => [
        node.id,
        orNull(listNodeGenerations({ projectId, nodeId: node.id })),
      ]),
    ),
    videos: Object.fromEntries(
      [...blocks("video-generator"), ...blocks("clip-generator")].map((node) => [
        node.id,
        orNull(listNodeVideos({ projectId, nodeId: node.id })),
      ]),
    ),
  };
}

async function signAll(ids: readonly string[]): Promise<SignedAssetUrls> {
  const calls: Promise<SignedAssetUrls>[] = [];

  for (let i = 0; i < ids.length; i += IDS_PER_CALL) {
    calls.push(signAssetUrls(ids.slice(i, i + IDS_PER_CALL)));
  }

  return Object.assign({}, ...(await Promise.all(calls))) as SignedAssetUrls;
}

/**
 * A reading that fails becomes "no answer", and the card asks again by itself.
 * Nobody awaits these here: without this, one failure would be an unhandled
 * rejection in a page that has already been sent.
 */
function orNull<T>(promise: Promise<T>): Promise<T | null> {
  return promise.catch(() => null);
}
