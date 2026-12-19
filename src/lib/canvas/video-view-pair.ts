import type { Node } from "@xyflow/react";

export function videoViewPair(start: string | null, expected: string | null, back: string | null) {
  if (!expected || !back || expected === back) return "unknown";
  if (!start) return "empty";
  return start === expected ? "match" : "different";
}

export function originalFrontNode(nodes: readonly Node[], expected: string | null) {
  if (!expected) return null;
  return nodes.find(node => node.type === "result" && node.data.kind !== "video" &&
    node.data.fittingView !== "costas" && node.data.assetId === expected)?.id ?? null;
}
