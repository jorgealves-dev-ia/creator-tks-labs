"use client";

import {
  Background,
  BackgroundVariant,
  ReactFlow,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeTypes,
  type Node,
  type NodeTypes,
  type OnNodesChange,
} from "@xyflow/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AddHereMenu, CanvasToolbox } from "@/components/canvas/canvas-shortcuts";
import { FlowEdge } from "@/components/canvas/flow-edge";
import { HelperLinesOverlay } from "@/components/canvas/helper-lines-overlay";
import { OpeningView } from "@/components/canvas/opening-view";
import { UploadPreviews } from "@/components/canvas/upload-preview";
import { useImageGestures, type GestureStatus } from "@/components/canvas/use-image-gestures";
import { CharacterNode } from "@/components/nodes/character-node";
import { GeneratorNode } from "@/components/nodes/generator-node";
import { VideoGeneratorNode } from "@/components/nodes/video-generator-node";
import { ClipGeneratorNode } from "@/components/nodes/clip-generator-node";
import { InputImageNode } from "@/components/nodes/input-image-node";
import { InputProductNode } from "@/components/nodes/input-product-node";
import { InputPoseNode } from "@/components/nodes/input-pose-node";
import { InputMotionNode } from "@/components/nodes/input-motion-node";
import { InputPromptNode } from "@/components/nodes/input-prompt-node";
import { InputSceneNode } from "@/components/nodes/input-scene-node";
import { InputSheetNode } from "@/components/nodes/input-sheet-node";
import { LegacyProductNode } from "@/components/nodes/legacy-product-node";
import { ResultNode } from "@/components/nodes/result-node";
import { MachineNode } from "@/components/nodes/machine-node";
import { StoryboardNode } from "@/components/nodes/storyboard-node";
import { useImageCatalog } from "@/components/nodes/use-image-catalog";
import { defaultModelId, findModel } from "@/components/ui/model-select";
import { useBusyNodes, withBusyEdges } from "@/lib/canvas/busy-nodes";
import { NODE_TYPE_MIME } from "@/lib/canvas/drag";
import { COMFORT_ZOOM } from "@/lib/canvas/comfort-view";
import type { CanvasGraph } from "@/lib/canvas/graph";
import { applyHelperLines, NO_LINES, type HelperLines } from "@/lib/canvas/helper-lines";
import { createCanvasHistory, historyKeyOf, isTypingTarget } from "@/lib/canvas/history";
import { resolvePortConnection, withPortEdges } from "@/lib/canvas/ports";
import { findGoverningBoard, useCanvasStore } from "@/lib/canvas/store";
import { useWorkflowAutosave } from "@/lib/canvas/use-autosave";
import { useEntitiesStore } from "@/lib/entities/store";
import {
  generatorCapacity,
  mentionedCharacter,
  sheetAnchorSlots,
} from "@/lib/generation/capacity";
import { blockIdentity } from "@/lib/generation/identity-image";
import { joinPrompt, wiredPrompt } from "@/lib/canvas/prompt-cards";
import { useGenerationFeed } from "@/lib/generation/generation-feed";
import { t } from "@/lib/i18n/pt-BR";

/**
 * Defined at module scope: a fresh object on every render would make React Flow
 * remount every node.
 */
// T1j: todo fio é desenhado pelo FlowEdge — o pulso que caminha e chega à bolinha.
const edgeTypes: EdgeTypes = { default: FlowEdge };

/** A window owns the keyboard while it is open: nothing behind it is deleted or undone. */
const windowOpen = () => document.querySelector("dialog[open]") !== null;

const nodeTypes: NodeTypes = {
  character: CharacterNode,
  product: LegacyProductNode,
  generator: GeneratorNode,
  "video-generator": VideoGeneratorNode,
  "clip-generator": ClipGeneratorNode,
  storyboard: StoryboardNode,
  machine: MachineNode,
  result: ResultNode,
  "input-image": InputImageNode,
  "input-product": InputProductNode,
  "input-pose": InputPoseNode,
  "input-scene": InputSceneNode,
  "input-motion": InputMotionNode,
  "input-prompt": InputPromptNode,
  "input-sheet": InputSheetNode,
};

type FlowCanvasProps = {
  projectId: string;
  /** O fluxo aberto — a chave da montagem e a régua do "o store já é este". */
  workflowId: string;
  graph: CanvasGraph;
  version: number;
};

/** The id and kind of every node, back from the memo key — all the ports need to know. */
function nodeKindsOf(key: string): Node[] {
  if (key === "") return [];

  return key.split("|").map((entry) => {
    const at = entry.lastIndexOf(":");

    return { id: entry.slice(0, at), type: entry.slice(at + 1), position: { x: 0, y: 0 }, data: {} };
  });
}

/**
 * Mounted with `key={projectId}`, so switching tabs remounts it: the store is
 * re-seeded from the server and the autosave flush fires for the tab we left.
 */
export function FlowCanvas({ projectId, workflowId, graph, version }: FlowCanvasProps) {
  const nodes = useCanvasStore((state) => state.nodes);
  const edges = useCanvasStore((state) => state.edges);
  // T1b: the wires entering a generating block run. Drawn only — the store's
  // edges, which are what gets saved, are never touched.
  const busy = useBusyNodes((state) => state.busy);
  // T1e: each wire into a generating block on its named port, in the colour of
  // what it carries. Drawn only, like the running wire. Keyed on the nodes'
  // kinds and not on the nodes, so dragging a card does not redraw every wire.
  const nodeKinds = useCanvasStore((state) => state.nodes.map((node) => `${node.id}:${node.type}`).join("|"));
  const drawnEdges = useMemo(
    () => withBusyEdges(withPortEdges(edges, nodeKindsOf(nodeKinds)), busy),
    [edges, busy, nodeKinds],
  );
  const onNodesChange = useCanvasStore((state) => state.onNodesChange);
  const onEdgesChange = useCanvasStore((state) => state.onEdgesChange);
  const markDirty = useCanvasStore((state) => state.markDirty);
  // O fluxo, e não o cliente: dois fluxos do mesmo cliente têm o mesmo
  // `projectId`, e a régua pelo cliente deixaria o canvas do fluxo anterior na
  // tela por um quadro — e o salvamento dele cair no fluxo novo.
  const loadedWorkflowId = useCanvasStore((state) => state.workflowId);

  const providers = useImageCatalog();
  const characters = useEntitiesStore((state) => state.characters);

  const { getZoom, screenToFlowPosition } = useReactFlow();
  const [helperLines, setHelperLines] = useState<HelperLines>(NO_LINES);

  /** Pasting and dropping image files — F1a. The wrapper is where a paste lands when the pointer is elsewhere. */
  const wrapperRef = useRef<HTMLDivElement>(null);
  const gestures = useImageGestures(wrapperRef);
  const { handleFileDrop } = gestures;

  /**
   * A type dragged off the Inputs shelf, dropped where the pointer let go.
   *
   * The rail also creates the same node on a plain click, which is the path
   * most people take. This one exists because dragging is what the gesture
   * *looks* like it should do, and a shelf that refuses the obvious gesture
   * teaches that the shelf is decoration.
   *
   * Anything else dropped here — a file from the disk, a link from another tab
   * — is the image gestures' to answer (F1a).
   */
  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      const type = event.dataTransfer.getData(NODE_TYPE_MIME);

      if (!type) {
        handleFileDrop(event);
        return;
      }

      event.preventDefault();

      useCanvasStore.getState().onNodesChange([
        {
          type: "add",
          item: {
            id: crypto.randomUUID(),
            type,
            position: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
            data: {},
          },
        },
      ]);
    },
    [screenToFlowPosition, handleFileDrop],
  );

  /**
   * How much room a block has left, taught to the store rather than handed to it.
   *
   * The answer needs the model catalogue and the Arsenal, neither of which the
   * graph contains — so it is computed here, where both are already loaded. It
   * became a registration instead of an argument because the wire stopped being
   * the only moment it matters: an input card that already feeds a block can
   * grow, and the room has to be checkable then too.
   *
   * Re-registered whenever either input changes, so the store never answers with
   * a catalogue from before the page finished loading.
   */
  useEffect(() => {
    useCanvasStore.getState().setCapacityResolver((generatorId) => {
      const { nodes: todos, edges: fios } = useCanvasStore.getState();

      return freeSlots(todos.find((node) => node.id === generatorId), todos, fios, providers, characters);
    });
  }, [providers, characters]);

  /**
   * A wire. Nothing has to be handed in with it any more: the graph knows what
   * every card contributes, and how much room the target has left is a question
   * the store asks the resolver above.
   */
  const handleConnect = useCallback((connection: Connection) => {
    const store = useCanvasStore.getState();
    // T1e: a card dropped on the port that does not take it is refused here,
    // with the sentence in the block, before any wire exists. Accepted, it
    // reaches the store exactly as a wire did before ports existed.
    const decision = resolvePortConnection(store.nodes, connection);

    if (decision.kind === "refuse") {
      store.refuseWire(decision.refusal);
      return;
    }

    store.onConnect(decision.connection);
  }, []);

  // Guides live here, not in the store: they are view state of a drag in
  // progress, not part of the saved document — and the zoom that scales the
  // snap threshold only exists on this side. The store's own action still does
  // all the applying and dirty-marking.
  const handleNodesChange = useCallback<OnNodesChange>(
    (changes) => {
      const result = applyHelperLines(changes, useCanvasStore.getState().nodes, getZoom());

      setHelperLines((previous) =>
        previous.horizontal === result.lines.horizontal &&
        previous.vertical === result.lines.vertical
          ? previous
          : result.lines,
      );
      onNodesChange(result.changes);
    },
    [getZoom, onNodesChange],
  );

  const initial = useRef({ projectId, workflowId, graph, version });

  useEffect(() => {
    const seed = initial.current;

    useCanvasStore.getState().loadWorkflow({
      projectId: seed.projectId,
      workflowId: seed.workflowId,
      nodes: seed.graph.nodes,
      edges: seed.graph.edges,
      version: seed.version,
    });
  }, []);

  useWorkflowAutosave();

  // Um canal para o projeto inteiro, aqui e não em cada bloco: seis geradores
  // abririam seis conexões para ouvir a mesma tabela com o mesmo filtro.
  useGenerationFeed(projectId);

  // T1f: Ctrl Z · Ctrl Shift Z (or Ctrl Y). One history per mounted canvas; a
  // flow switch or a reload empties it (the history watches the store for
  // that). Inside a text field the key is the field's own undo.
  const [historyFlash, setHistoryFlash] = useState<string | null>(null);

  useEffect(() => {
    const history = createCanvasHistory(useCanvasStore);
    const said = t.studio.shortcuts;
    let flashTimer: ReturnType<typeof setTimeout> | null = null;

    function say(text: string) {
      setHistoryFlash(text);
      if (flashTimer !== null) clearTimeout(flashTimer);
      flashTimer = setTimeout(() => setHistoryFlash(null), 1400);
    }

    function onKey(event: KeyboardEvent) {
      if (isTypingTarget(event.target) || windowOpen()) return;

      const key = historyKeyOf(event);

      if (!key) return;

      event.preventDefault();

      if (key === "undo") say(history.undo() ? said.undone : said.nothingToUndo);
      else say(history.redo() ? said.redone : said.nothingToRedo);
    }

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      if (flashTimer !== null) clearTimeout(flashTimer);
      history.dispose();
    };
  }, []);

  // T1f: the right click on the background — «Adicionar aqui».
  const [addAt, setAddAt] = useState<{ x: number; y: number } | null>(null);
  const closeAddMenu = useCallback(() => setAddAt(null), []);

  // One frame while the store catches up with the newly opened project.
  if (loadedWorkflowId !== workflowId) {
    return <div className="size-full bg-canvas" />;
  }

  return (
    <div
      ref={wrapperRef}
      className="relative size-full"
      onDragOver={(event) => {
        // Without preventDefault the browser refuses the drop entirely — the
        // default for a dragover is "this is not a drop target". And for a file
        // from the disk the default is worse: the browser opens the file in
        // this tab, leaving the canvas.
        if (event.dataTransfer.types.includes(NODE_TYPE_MIME)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        } else if (gestures.acceptsDrag(event)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }
      }}
      onDrop={handleDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={drawnEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onMoveEnd={(event) => {
          // React Flow passes a null event for programmatic viewport changes
          // such as fitView on load. Only a real pan or zoom is an edit.
          if (event) markDirty();
        }}
        // Abre onde foi salvo, e o <OpeningView> apresenta o fluxo assim que os
        // blocos são medidos (T1h): inteiro quando cabe, nunca perto demais.
        defaultViewport={graph.viewport ?? { x: 0, y: 0, zoom: COMFORT_ZOOM }}
        minZoom={0.2}
        maxZoom={2}
        // A assinatura do React Flow sai da tela (decisão do dono, 18/12/2026; a licença MIT permite).
        proOptions={{ hideAttribution: true }}
        deleteKeyCode={["Backspace", "Delete"]}
        onBeforeDelete={async () => !windowOpen()}
        onPaneContextMenu={(event) => {
          event.preventDefault();
          setAddAt({ x: event.clientX, y: event.clientY });
        }}
        onMoveStart={closeAddMenu}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.5}
          color="#26262f"
        />
        <OpeningView saved={graph.viewport ?? null} />
        <HelperLinesOverlay lines={helperLines} />
        <UploadPreviews previews={gestures.previews} />
        {/* T1j: zoom, ver tudo, o mapa e os atalhos atrás de uma bússola. */}
        <CanvasToolbox flash={historyFlash} />
      </ReactFlow>

      {addAt ? <AddHereMenu at={addAt} onClose={closeAddMenu} /> : null}

      {nodes.length === 0 ? <EmptyCanvasHint /> : null}

      {gestures.status ? <GestureBanner status={gestures.status} onDismiss={gestures.dismiss} /> : null}
    </div>
  );
}

/**
 * What a paste or a drop is doing, or why it was refused — on the canvas
 * itself, because the gesture has no block to speak through: the cards it makes
 * do not exist yet, and a refused gesture makes none.
 *
 * It lets clicks through to the canvas beneath it, except on its own two
 * buttons — which only exist when the failure is one a second try can fix
 * (01/10/2026). That message does not clear itself, so it also carries the way
 * to close it.
 *
 * `top-20`, and the number is the point. The studio header floats over the top
 * of the canvas (`absolute top-3 h-14 z-20`: from 12 to 68 px), and the canvas
 * runs underneath it, so "the top of the canvas" is behind the header. The rail
 * of the sidebar starts at `top-20` for the same reason. From the F1a (27/09)
 * until 01/10/2026 this was `top-4`: every message a paste or a drop ever gave —
 * «Enviando…», each refusal, «A imagem entrou no canvas…» — was in the DOM and
 * behind the header, where nobody could read it. The proof of 27/09 read the
 * banner from the DOM and never noticed; the one of 01/10 asked the screen what
 * was at that point, and the answer was a project tab.
 */
function GestureBanner({ status, onDismiss }: { status: GestureStatus; onDismiss: () => void }) {
  const tone =
    status.tone === "refused"
      ? "border-warning/40 bg-surface text-warning"
      : "border-line bg-surface text-ink-muted";

  return (
    <div
      role="status"
      aria-live="polite"
      data-gesture-status={status.tone}
      className={`pointer-events-none absolute left-1/2 top-20 z-10 flex max-w-lg -translate-x-1/2 items-center
                  gap-3 rounded-lg border px-4 py-2 text-center text-xs leading-relaxed shadow-lg
                  shadow-black/40 ${tone}`}
    >
      <span>{status.text}</span>

      {status.retry ? (
        <span className="pointer-events-auto flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={status.retry}
            className="rounded-md border border-line px-2 py-0.5 text-[11px] text-ink transition-colors
                       hover:border-line-strong hover:bg-surface-hover"
          >
            {t.generation.upload.retry}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.generation.upload.dismiss}
            title={t.generation.upload.dismiss}
            className="rounded px-1.5 py-0.5 text-ink-faint transition-colors hover:bg-surface-hover hover:text-ink"
          >
            ✕
          </button>
        </span>
      ) : null}
    </div>
  );
}

/** How many more images a generating block can take. Zero for anything else. */
function freeSlots(
  target: Node | undefined,
  nodes: readonly Node[],
  edges: readonly Edge[],
  providers: ReturnType<typeof useImageCatalog>,
  characters: ReturnType<typeof useEntitiesStore.getState>["characters"],
): number {
  if (!target || (target.type !== "generator" && target.type !== "machine")) return 0;

  const modelId =
    typeof target.data.modelId === "string" ? target.data.modelId : defaultModelId(providers);
  const references = Array.isArray(target.data.references) ? target.data.references : [];

  return generatorCapacity({
    modelSlug: findModel(providers, modelId)?.slug ?? null,
    referenceCount: references.length,
    reserved: (() => {
      const character = personagemDoBloco(target, nodes, edges, characters);
      // P5b: the block's shot and look decide which image of her takes slot 1.
      if (target.type !== "generator") return sheetAnchorSlots(character);
      const own = typeof target.data.prompt === "string" ? target.data.prompt : "";
      const { shot, visual } = blockIdentity(target.data, joinPrompt(wiredPrompt(nodes, edges, target.id), own));
      return sheetAnchorSlots(
        character,
        shot,
        character?.activeVersion?.sheet.visuais.some((entry) => entry.chave === visual) ? visual : null,
      );
    })(),
  }).free;
}

/**
 * Quem vai ocupar a imagem 1 — e a pergunta é diferente nos dois blocos.
 *
 * No bloco de imagem, a personagem vem da **menção no prompt**: quem escreve
 * `@luna` reserva a vaga da folha. Na Máquina não há prompt para mencionar — a
 * personagem é a do **Roteiro que ela rege**, e o Roteiro a guarda no próprio
 * `data` (`StoryboardNodeData.personagem`, o handle sem `@`).
 *
 * Ler do grafo e não do banco é o que faz esta conta ser **síncrona**, que é o
 * requisito: ela responde no instante do fio, antes de a aresta existir, para
 * uma foto a mais ser recusada **em palavras** em vez de descoberta como erro
 * da API depois de pagar.
 */
function personagemDoBloco(
  bloco: Node,
  nodes: readonly Node[],
  edges: readonly Edge[],
  characters: ReturnType<typeof useEntitiesStore.getState>["characters"],
) {
  if (bloco.type !== "machine") {
    const prompt = typeof bloco.data.prompt === "string" ? bloco.data.prompt : "";

    // Um `@` escrito num Input de Prompt ligado reserva a vaga do mesmo jeito.
    return mentionedCharacter(
      joinPrompt(wiredPrompt(nodes, edges, bloco.id), prompt),
      characters,
    );
  }

  const roteiroId = findGoverningBoard(edges, bloco.id);
  const roteiro = roteiroId ? nodes.find((node) => node.id === roteiroId) : undefined;
  const handle = typeof roteiro?.data.personagem === "string" ? roteiro.data.personagem : null;

  if (!handle) return null;

  return Object.values(characters).find((personagem) => personagem.handle === handle) ?? null;
}

function EmptyCanvasHint() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="max-w-xs text-center">
        <p className="text-sm font-medium text-ink-muted">
          {t.studio.emptyStateTitle}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-faint">
          <span className="max-md:hidden">{t.studio.emptyStateBody}</span>
          <span className="md:hidden">{t.studio.emptyStateBodyPhone}</span>
        </p>
      </div>
    </div>
  );
}
