"use client";

import { ReactFlowProvider } from "@xyflow/react";
import { useEffect, useLayoutEffect, useRef } from "react";

import { SheetEditor } from "@/components/character-sheet/sheet-editor";
import { Lightbox } from "@/components/nodes/lightbox";
import { PromptInspector } from "@/components/nodes/prompt-inspector";
import { ReferencePicker } from "@/components/nodes/reference-picker";
import { ShopWindow } from "@/components/social/shop-window";
import { StyleLibrary } from "@/components/styles/style-library";
import type { CanvasGraph } from "@/lib/canvas/graph";
import { receiveOpening, type CanvasOpening } from "@/lib/canvas/opening";
import { usePromptInspector } from "@/lib/canvas/prompt-inspector-store";
import { useEntitiesStore } from "@/lib/entities/store";
import type { CharacterEntity } from "@/lib/entities/types";
import { useBalance } from "@/lib/sparks/balance-store";

import { FlowCanvas } from "./flow-canvas";
import { NodeSidebar } from "./node-sidebar";
import type { FlowTabData } from "./flow-tabs";
import type { ProjectTabData } from "./project-tab";
import { StudioHeader } from "./studio-header";
import { seedTikTokPosts } from "@/components/social/tiktok-publish";
import type { TikTokPost } from "@/lib/social/types";

type StudioProps = {
  /**
   * O cliente aberto. Sempre existe: `/studio` sem um cliente válido volta para
   * a tela inicial (`src/app/studio/page.tsx`), em vez de abrir outro.
   */
  project: ProjectTabData;
  /** Os fluxos do cliente, na ordem da barra (C2). */
  flows: FlowTabData[];
  /** O fluxo aberto — sempre um dos `flows`. */
  workflowId: string;
  /** Passa direto para a barra, que assina o canal de `projects`. */
  userId: string;
  graph: CanvasGraph;
  version: number;
  /** The canvas's first answers, still on their way — `lib/canvas/opening.ts`. */
  opening: CanvasOpening;
  balanceCents: number;
  characters: CharacterEntity[];
  /** Quais delas trabalham no projeto aberto — `project_entities`. */
  linkedCharacterIds: string[];
  /** Os envios ao TikTok da pessoa, para a linha de cada vídeo. */
  tiktokPosts: TikTokPost[];
  /** A conta dona da plataforma — a única que abre o pedido montado. */
  isOwner: boolean;
};

export function Studio({
  project,
  flows,
  workflowId,
  userId,
  graph,
  version,
  opening,
  balanceCents,
  characters,
  linkedCharacterIds,
  isOwner,
  tiktokPosts,
}: StudioProps) {
  useSeedArsenal(characters, linkedCharacterIds, balanceCents);

  // A layout effect, and it has to be: effects run children first, so by the time
  // a plain effect ran here every card would already have asked the server. All
  // layout effects of a commit run before any of its plain effects.
  useLayoutEffect(() => receiveOpening(opening), [opening]);

  const allowInspector = usePromptInspector((state) => state.setAllowed);

  useEffect(() => allowInspector(isOwner), [allowInspector, isOwner]);

  useEffect(() => seedTikTokPosts(tiktokPosts), [tiktokPosts]);

  return (
    <ReactFlowProvider>
      <div className="relative h-dvh w-full overflow-hidden bg-canvas">
        <FlowCanvas
          // Remounting per FLOW re-seeds the store and flushes the previous
          // canvas's pending save. Per flow, not per client (C2): two flows of
          // one client are two canvases.
          key={workflowId}
          projectId={project.id}
          workflowId={workflowId}
          graph={graph}
          version={version}
        />
        <NodeSidebar />

        <StudioHeader
          project={project}
          flows={flows}
          activeFlowId={workflowId}
          balanceCents={balanceCents}
          userId={userId}
          isOwner={isOwner}
        />

        {/* Rendered once, above everything: both the card and the sidebar open it. */}
        <SheetEditor />

        {/* Also once, and for a harder reason: a modal inside a React Flow node
            sits inside a CSS transform, which would position it against the
            canvas and scale it with the zoom. */}
        <ReferencePicker />
        <StyleLibrary />
        {isOwner ? <PromptInspector /> : null}
        {isOwner ? <ShopWindow /> : null}
        <Lightbox />
      </div>
    </ReactFlowProvider>
  );
}

/**
 * Hands the server's Arsenal — the characters, their project links and the
 * balance — to the client stores.
 *
 * In an effect rather than during render on purpose: the stores are module-level
 * singletons, and on the server that module is shared by every request in the
 * process. Seeding while rendering would let one visitor's characters — or one
 * visitor's balance — end up in another visitor's page.
 *
 * ---------------------------------------------------------------------------
 * Três semeaduras, três tempos de vida — e o do meio era um bug esperando
 * ---------------------------------------------------------------------------
 *
 * A lista de personagens é do **usuário** e é semeada uma vez: trocar de aba
 * não muda quem ela conhece. Os **vínculos** são do projeto e são semeados a
 * cada troca. O saldo já se recomportava assim.
 *
 * Essa separação não é elegância — é o que faz a Etapa D2 funcionar. Trocar de
 * aba é um `<Link href="/?p=…">`: o Server Component roda de novo e manda
 * `props` novas, mas o `Studio` **não desmonta**, então um efeito com `[]` nunca
 * mais rodaria. Semear a lista inteira de novo aqui resolveria a lista e
 * quebraria outra coisa — `characters` carrega `draftStatus`, `revision` e
 * `lastSavedAt`, e o editor é um overlay que sobrevive à troca de aba. Quem
 * estivesse escrevendo perderia o rascunho no meio da frase.
 *
 * Semear só o conjunto de vínculos não tem esse custo, porque o conjunto não
 * carrega estado de ninguém: ele é uma resposta a "quem trabalha aqui".
 */
function useSeedArsenal(
  characters: CharacterEntity[],
  linkedCharacterIds: string[],
  balanceCents: number,
) {
  const initial = useRef({ characters });

  useEffect(() => {
    useEntitiesStore.getState().seed(initial.current.characters);
  }, []);

  // A dependência é o conteúdo, não o array: o servidor devolve uma lista nova a
  // cada render, e comparar por identidade re-semearia a cada tecla. Mesmo
  // truque de use-portraits, pelo mesmo motivo.
  const linkKey = linkedCharacterIds.join(",");

  useEffect(() => {
    useEntitiesStore.getState().seedLinks(linkKey === "" ? [] : linkKey.split(","));
  }, [linkKey]);

  // The balance re-seeds whenever the server sends a new one, unlike the two
  // lists above. That is what makes the optimistic subtraction after a batch
  // safe: the block takes the charges off immediately so the number moves when
  // the button is pressed, and the router.refresh() that follows brings the
  // wallet's own figure back over the top of it.
  useEffect(() => {
    useBalance.getState().seed(balanceCents);
  }, [balanceCents]);
}
