"use client";

import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  getViewportForBounds,
  useReactFlow,
  useStore,
  type Edge,
  type NodeMouseHandler,
  type NodeTypes,
} from "@xyflow/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { t } from "@/lib/i18n/pt-BR";
import { CARD, layoutLayer } from "@/lib/system-map/layout";
import { STATUS_LABEL, type Journey, type SystemMap } from "@/lib/system-map/schema";

import { PieceDetail } from "./piece-detail";
import {
  BACK_HANDLE,
  PieceNode,
  SIDE_HANDLE,
  STATUS_DOT,
  ZoneLabel,
  type PieceFlowNode,
  type PieceState,
  type ZoneFlowNode,
} from "./piece-node";

const nodeTypes: NodeTypes = { piece: PieceNode, zone: ZoneLabel };

const JOURNEY_GAP = 96;

/** The camera never shows a card larger than life, nor smaller than the board allows. */
const CAMERA_MIN_ZOOM = 0.2;
const CAMERA_MAX_ZOOM = 1;

type Board = { nodes: (PieceFlowNode | ZoneFlowNode)[]; edges: Edge[] };

/**
 * The system map screen: a read-only React Flow board of the pieces of one layer
 * (or of one journey), the side panel of the selected piece, and the "O que falta"
 * list. Everything it shows comes from docs/mapa/mapa.json — the screen only draws.
 */
export function SystemMapScreen({
  map,
  initialLayer,
  initialPiece,
}: {
  map: SystemMap;
  initialLayer: string | null;
  initialPiece: string | null;
}) {
  const firstLayer = map.layers[0].id;
  const [layer, setLayer] = useState(() => (map.layers.some((l) => l.id === initialLayer) ? (initialLayer as string) : firstLayer));
  const [selected, setSelected] = useState<string | null>(() => (map.nodes.some((n) => n.id === initialPiece) ? initialPiece : null));
  const [journeyId, setJourneyId] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState(false);

  const journey = map.journeys.find((j) => j.id === journeyId) ?? null;
  const currentLayer = map.layers.find((l) => l.id === layer) ?? map.layers[0];

  // The address says where the map is, so a link can open it on the same piece.
  useEffect(() => {
    const params = new URLSearchParams();
    if (layer !== firstLayer) params.set("camada", layer);
    if (selected) params.set("peca", selected);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `/mapa?${query}` : "/mapa");
  }, [layer, selected, firstLayer]);

  const board = useMemo<Board>(
    () => (journey ? journeyBoard(map, journey, selected) : layerBoard(map, layer, selected)),
    [map, journey, layer, selected],
  );

  const allSpots = useMemo(() => board.nodes.map((n) => `${n.position.x},${n.position.y}`).join("|"), [board]);

  const litSpots = useMemo(
    () =>
      board.nodes
        .filter((n) => "state" in n.data && n.data.state === "selected")
        .map((n) => `${n.position.x},${n.position.y}`)
        .join("|"),
    [board],
  );

  const onNodeClick: NodeMouseHandler = (_, node) => {
    if (node.type === "piece") setSelected((node as PieceFlowNode).data.piece.id);
  };

  const missing = map.nodes.filter(
    (n) => n.layers.includes(layer) && (n.status !== "done" || (n.missing?.length ?? 0) > 0),
  );

  const pickLayer = (id: string) => {
    setJourneyId(null);
    setLayer(id);
    if (selected && !map.nodes.find((n) => n.id === selected)?.layers.includes(id)) setSelected(null);
  };

  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line px-5">
        <Link href="/" className="rounded-lg px-2 py-1 text-xs text-ink-muted hover:bg-surface-hover hover:text-ink">
          ← {t.systemMap.back}
        </Link>
        <h1 className="text-sm font-semibold">{t.systemMap.title}</h1>
        <nav aria-label={t.systemMap.layersLabel} className="ml-4 flex items-center gap-1">
          {map.layers.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => pickLayer(l.id)}
              aria-pressed={!journey && l.id === layer}
              className={`rounded-lg px-2.5 py-1 text-xs transition-colors ${
                !journey && l.id === layer ? "bg-surface-raised text-ink" : "text-ink-muted hover:bg-surface-hover hover:text-ink"
              }`}
            >
              {l.title}
            </button>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setShowMissing((v) => !v)}
          aria-pressed={showMissing}
          className={`ml-auto rounded-lg border px-2.5 py-1 text-xs transition-colors ${
            showMissing ? "border-warning/60 bg-warning/10 text-warning" : "border-line text-ink-muted hover:text-ink"
          }`}
        >
          {t.systemMap.missingButton} · {missing.length}
        </button>
        <span className="text-xs tabular-nums text-ink-faint">
          {t.systemMap.counts(map.nodes.length, map.edges.length)}
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[300px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line px-5 py-5">
          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold">{journey ? journey.title : currentLayer.title}</h2>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">{journey ? journey.goal : currentLayer.description}</p>
          </section>

          {journey ? (
            <section className="flex flex-col gap-3">
              <ol className="flex flex-col gap-2">
                {journey.steps.map((step, i) => (
                  <li key={`${step.node}-${i}`}>
                    <button
                      type="button"
                      onClick={() => setSelected(step.node)}
                      className="flex gap-2 text-left text-[12.5px] leading-snug text-ink hover:text-accent-hover"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-white">
                        {i + 1}
                      </span>
                      <span>
                        <strong className="font-medium">{map.nodes.find((n) => n.id === step.node)?.title}</strong> — {step.text}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <p className="text-[12.5px] text-ink-muted">
                <strong className="font-medium text-ink">{t.systemMap.after}:</strong> {journey.after}
              </p>
              <button
                type="button"
                onClick={() => setJourneyId(null)}
                className="self-start rounded-lg border border-line px-2.5 py-1 text-xs text-ink-muted hover:text-ink"
              >
                {t.systemMap.clearJourney}
              </button>
            </section>
          ) : (
            <section className="flex flex-col gap-2">
              <h3 className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">{t.systemMap.howToRead}</h3>
              <p className="text-[12.5px] leading-relaxed text-ink-muted">{t.systemMap.howToReadText}</p>
              <ul className="mt-1 flex flex-col gap-1 text-[12px] text-ink-muted">
                {Object.entries(STATUS_LABEL).map(([status, label]) => (
                  <li key={status} className="flex items-center gap-2">
                    <span className={`size-1.5 rounded-full ${STATUS_DOT[status as keyof typeof STATUS_LABEL]}`} aria-hidden />
                    {label.mark} {label.text}
                  </li>
                ))}
                <li className="flex items-center gap-2">
                  <span className="rounded-md bg-warning/15 px-1.5 text-[11px] text-warning">⚡</span>
                  {t.systemMap.moneyMark}
                </li>
              </ul>
            </section>
          )}

          <section className="flex flex-col gap-2">
            <h3 className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">{t.systemMap.journeysTitle}</h3>
            <p className="text-[12px] text-ink-faint">{t.systemMap.journeysHint}</p>
            {map.journeys.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => {
                  setJourneyId(j.id);
                  setSelected(null);
                }}
                aria-pressed={j.id === journeyId}
                className={`flex flex-col gap-0.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                  j.id === journeyId ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong hover:bg-surface-hover"
                }`}
              >
                <span className="text-[12.5px] font-medium text-ink">{j.title}</span>
                <span className="text-[11.5px] leading-snug text-ink-muted">{j.goal}</span>
              </button>
            ))}
          </section>

          <p className="mt-auto text-[11px] text-ink-faint">{t.systemMap.source}</p>
        </aside>

        <main className="relative min-w-0 flex-1">
          <ReactFlow
            key={journey ? `caminho-${journey.id}` : `camada-${layer}`}
            nodes={board.nodes}
            edges={board.edges}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            onPaneClick={() => setSelected(null)}
            nodesDraggable={false}
            nodesConnectable={false}
            edgesFocusable={false}
            minZoom={0.2}
            maxZoom={1.6}
            proOptions={{ hideAttribution: true }}
          >
            <Camera all={allSpots} lit={litSpots} />
            <Background variant={BackgroundVariant.Dots} gap={22} size={1.5} />
            <Controls position="bottom-right" showInteractive={false} className="!bottom-4 !right-4" />
          </ReactFlow>

          {showMissing ? (
            <div className="absolute left-4 top-4 z-10 flex max-h-[calc(100%-2rem)] w-[420px] flex-col rounded-xl border border-line bg-surface shadow-2xl">
              <header className="flex items-center border-b border-line px-4 py-3">
                <h2 className="text-sm font-semibold">{t.systemMap.missingTitle}</h2>
                <button
                  type="button"
                  onClick={() => setShowMissing(false)}
                  className="ml-auto rounded-lg px-2 py-1 text-xs text-ink-muted hover:bg-surface-hover hover:text-ink"
                >
                  {t.systemMap.close}
                </button>
              </header>
              <ul className="flex flex-col gap-3 overflow-y-auto px-4 py-3">
                {missing.length === 0 ? <li className="text-[12.5px] text-ink-muted">{t.systemMap.missingEmpty}</li> : null}
                {missing.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setJourneyId(null);
                        setSelected(n.id);
                      }}
                      className="flex w-full flex-col gap-1 text-left"
                    >
                      <span className="flex items-center gap-2 text-[12.5px] font-medium text-ink hover:text-accent-hover">
                        <span className={`size-1.5 rounded-full ${STATUS_DOT[n.status]}`} aria-hidden />
                        {n.title}
                        <span className="font-normal text-ink-faint">· {STATUS_LABEL[n.status].text}</span>
                      </span>
                      {n.missing?.length ? (
                        <ul className="list-disc pl-6 text-[12px] text-ink-muted">
                          {n.missing.map((m) => (
                            <li key={m}>{m}</li>
                          ))}
                        </ul>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </main>

        {selected ? (
          <PieceDetail map={map} pieceId={selected} onSelect={setSelected} onClose={() => setSelected(null)} />
        ) : null}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * The camera of the board. On arrival it frames the whole layer; when a piece is
 * selected (a click, or a `?peca=` link) it goes to that piece, at a size one can
 * read, with the cards around it — a layer with eight columns fits the screen only
 * at a zoom nobody can read. Framing "the piece and its neighbours" was tried and
 * measured: the ledger's neighbours span the whole board, and the zoom barely moved.
 *
 * It is computed from our own layout on purpose: the board is read-only and never
 * reports node measurements back, so the library's "nodes initialized" flag stays
 * false and its own fit-these-nodes call would wait forever.
 */
function Camera({ all, lit }: { all: string; lit: string }) {
  const { setViewport, viewportInitialized } = useReactFlow();
  const width = useStore((s) => s.width);
  const height = useStore((s) => s.height);
  const arrived = useRef(false);

  useEffect(() => {
    if (!viewportInitialized || width === 0 || height === 0) return;

    const first = !arrived.current;
    // Clearing the selection leaves the camera where the person put it.
    const target = lit !== "" ? lit : first ? all : "";
    if (target === "") return;
    arrived.current = true;

    const points = target.split("|").map((spot) => spot.split(",").map(Number));
    const left = Math.min(...points.map(([x]) => x));
    const top = Math.min(...points.map(([, y]) => y));
    // Around a selected piece: a column and a half to each side, two rows above and below.
    const marginX = lit !== "" ? CARD.width * 1.5 : 0;
    const marginY = lit !== "" ? CARD.height * 2 : 0;
    const bounds = {
      x: left - marginX,
      y: top - marginY,
      width: Math.max(...points.map(([x]) => x)) - left + CARD.width + marginX * 2,
      height: Math.max(...points.map(([, y]) => y)) - top + CARD.height + marginY * 2,
    };
    const padding = lit !== "" ? 0 : 0.12;
    void setViewport(getViewportForBounds(bounds, width, height, CAMERA_MIN_ZOOM, CAMERA_MAX_ZOOM, padding), {
      duration: first ? 0 : 300,
    });
  }, [viewportInitialized, width, height, all, lit, setViewport]);

  return null;
}

function edgeStyle(lit: boolean, dimmed: boolean): Pick<Edge, "style" | "animated" | "markerEnd" | "zIndex"> {
  const color = lit ? "var(--color-accent)" : "var(--color-line-strong)";
  return {
    style: { stroke: color, strokeWidth: lit ? 2 : 1.25, opacity: dimmed ? 0.12 : 1 },
    markerEnd: { type: MarkerType.ArrowClosed, color, width: 14, height: 14 },
    animated: lit,
    zIndex: lit ? 1 : 0,
  };
}

const labelProps = {
  labelStyle: { fill: "var(--color-ink)", fontSize: 11 },
  labelBgStyle: { fill: "var(--color-surface)" },
  labelBgPadding: [6, 3] as [number, number],
  labelBgBorderRadius: 6,
};

/** One layer: zone columns; a selected piece lights itself, its links and its neighbours. */
function layerBoard(map: SystemMap, layerId: string, selected: string | null): Board {
  const { cards, zones, edges } = layoutLayer(map, layerId);
  const neighbours = new Set<string>();
  if (selected) {
    for (const e of edges) {
      if (e.from === selected) neighbours.add(e.to);
      if (e.to === selected) neighbours.add(e.from);
    }
  }
  const context = new Set(cards.filter((c) => c.context).map((c) => c.node.id));
  const stateOf = (id: string): PieceState =>
    !selected
      ? context.has(id)
        ? "context"
        : "normal"
      : id === selected
        ? "selected"
        : neighbours.has(id)
          ? "related"
          : "dimmed";

  const nodes: (PieceFlowNode | ZoneFlowNode)[] = [
    ...zones.map<ZoneFlowNode>((z) => ({
      id: `zona-${z.id}`,
      type: "zone",
      position: { x: z.x, y: 0 },
      data: { title: z.title },
      selectable: false,
      draggable: false,
    })),
    ...cards.map<PieceFlowNode>((c) => ({
      id: c.node.id,
      type: "piece",
      position: { x: c.x, y: c.y },
      data: { piece: c.node, state: stateOf(c.node.id) },
      width: CARD.width,
      height: CARD.height,
    })),
  ];

  const columnOf = new Map(cards.map((c) => [c.node.id, c.x]));

  const flowEdges: Edge[] = edges.map((e) => {
    const lit = selected !== null && (e.from === selected || e.to === selected);
    const from = columnOf.get(e.from) ?? 0;
    const to = columnOf.get(e.to) ?? 0;
    return {
      id: `${e.from}->${e.to}`,
      source: e.from,
      target: e.to,
      // Forward: right side → left side. Same column: a bracket by the right. Back: left → right.
      ...(to > from ? {} : { targetHandle: SIDE_HANDLE }),
      ...(to < from ? { sourceHandle: BACK_HANDLE } : {}),
      ...(lit ? { label: e.label, ...labelProps } : {}),
      ...edgeStyle(lit, selected !== null && !lit),
    };
  });

  return { nodes, edges: flowEdges };
}

/**
 * One journey: a queue, one card per step. A piece that takes part in two steps is
 * drawn twice — deduplicating it made the arrows loop back over the cards and left
 * the second step without a number.
 */
function journeyBoard(map: SystemMap, journey: Journey, selected: string | null): Board {
  const nodes: PieceFlowNode[] = journey.steps.flatMap((step, i) => {
    const piece = map.nodes.find((n) => n.id === step.node);
    if (!piece) return [];
    return [
      {
        id: journeyNodeId(i, step.node),
        type: "piece" as const,
        position: { x: i * (CARD.width + JOURNEY_GAP), y: i % 2 === 0 ? 0 : 70 },
        data: { piece, state: (selected === piece.id ? "selected" : "normal") as PieceState, step: i + 1 },
        width: CARD.width,
        height: CARD.height,
      },
    ];
  });

  const edges: Edge[] = [];
  for (let i = 1; i < journey.steps.length; i += 1) {
    const source = journeyNodeId(i - 1, journey.steps[i - 1].node);
    const target = journeyNodeId(i, journey.steps[i].node);
    edges.push({ id: `${source}->${target}`, source, target, ...edgeStyle(true, false) });
  }

  return { nodes, edges };
}

function journeyNodeId(index: number, pieceId: string): string {
  return `passo-${index + 1}-${pieceId}`;
}
