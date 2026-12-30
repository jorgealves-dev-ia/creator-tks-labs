import { create } from "zustand";

import { takeShopProduct } from "@/lib/affiliate/actions";
import { readProductPhotos } from "@/lib/canvas/product-sides";
import { useCanvasStore } from "@/lib/canvas/store";
import { useProductReadings } from "@/lib/product-reading/read-card";
import type { TakeProductResult } from "@/lib/social/types";

/** What the window hands back: enough to ask the server for the product. */
export type ShopPick = { accountId: string; ticket: string };

type Taken = Extract<TakeProductResult, { ok: true }>["product"];
type Failure = Extract<TakeProductResult, { ok: false }>["reason"];

/** A product on its way to a card. Screen state, never saved. */
type Travel = { pick: ShopPick; failure?: Failure; product?: Taken };

export const useShop = create<{
  /** True where the window is mounted: the studio of the owner account. */
  enabled: boolean;
  /** Who asked for the window, and what to do with the choice. Null while it is closed. */
  onPick: ((pick: ShopPick) => void) | null;
  travels: Record<string, Travel>;
}>(() => ({ enabled: false, onPick: null, travels: {} }));

export const openShop = (onPick: (pick: ShopPick) => void) => useShop.setState({ onPick });

function keep(nodeId: string, travel: Travel | null) {
  const travels = { ...useShop.getState().travels };
  if (travel) travels[nodeId] = travel;
  else delete travels[nodeId];
  useShop.setState({ travels });
}

/**
 * Puts the whole product in the card at once: the photos, the name and what was
 * said about the old one all change together (desenho §4). The card may be off
 * the canvas — another flow is on screen — and then the product waits for it.
 */
export function claimShopProduct(nodeId: string) {
  const product = useShop.getState().travels[nodeId]?.product;
  const canvas = useCanvasStore.getState();
  const card = canvas.nodes.find((node) => node.id === nodeId);

  if (!product || !card) return;

  keep(nodeId, null);
  // The block filled up while the photo travelled: the card stays as it was and says why.
  if (readProductPhotos(card.data).assetIds.length === 0 && (canvas.freeForInput(nodeId) ?? 1) < 1) return;
  // The receipt under the card was about the old product.
  useProductReadings.getState().set(nodeId, null);
  canvas.updateNodeData(nodeId, {
    nome: product.title,
    assetIds: [product.assetId],
    sides: {},
    instrucao: "",
    readingId: null,
    shopProductId: product.id,
    shopAssetId: product.assetId,
    shopName: product.shopName ?? "",
  });
}

export async function bringShopProduct(nodeId: string, pick: ShopPick) {
  const travel: Travel = { pick };
  keep(nodeId, travel);

  const result = await takeShopProduct(pick).catch(() => ({ ok: false, reason: "failed" }) as const);

  // A newer choice for the same card: this answer is about a product nobody wants any more.
  if (useShop.getState().travels[nodeId] !== travel) return;

  if (!result.ok) return keep(nodeId, { pick, failure: result.reason });

  keep(nodeId, { pick, product: result.product });
  claimShopProduct(nodeId);
}
