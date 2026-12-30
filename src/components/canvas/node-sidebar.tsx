"use client";

import { getViewportForBounds, useReactFlow, useStore } from "@xyflow/react";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";

import { CharacterPicker } from "@/components/character-sheet/character-picker";
import { CharacterWizard } from "@/components/character-sheet/character-wizard";
import { UnlinkCharacter } from "@/components/character-sheet/unlink-character";
import { Portrait, VersionBadge } from "@/components/character-sheet/identity";
import { NodeIcon, type NodeKind } from "@/components/nodes/node-icons";
import { bringShopProduct, openShop, useShop } from "@/lib/affiliate/window-store";
import { placeNewNode } from "@/lib/canvas/arrange";
import { NODE_TYPE_MIME } from "@/lib/canvas/drag";
import { portForCard, TONE_STROKE } from "@/lib/canvas/ports";
import { useReferencePicker } from "@/lib/canvas/reference-picker-store";
import { useCanvasStore } from "@/lib/canvas/store";
import { useEntitiesStore } from "@/lib/entities/store";
import { useCharacterPortraits } from "@/lib/entities/use-portraits";
import { t } from "@/lib/i18n/pt-BR";
import { MotionLibrary } from "@/components/styles/motion-library-dialog";
import { useStyleLibrary } from "@/lib/styles/library-store";

/**
 * Collapsed rail that widens when the pointer gets close. `focus-within` gives
 * keyboard users the same reach.
 *
 * Collapsed, a character is its portrait; expanded, it is a full row. That is
 * what makes the rail useful at 56px wide instead of merely present.
 */
export function NodeSidebar() {
  const { screenToFlowPosition, setCenter, getZoom } = useReactFlow();

  /**
   * O painel e os limites de zoom, lidos do próprio React Flow.
   *
   * Nunca copiados: o `minZoom`/`maxZoom` são props do `<ReactFlow>` e uma
   * segunda cópia aqui só existiria para poder discordar da primeira no dia em
   * que alguém mudasse uma delas.
   */
  const pane = useStore((state) => ({
    width: state.width,
    height: state.height,
    minZoom: state.minZoom,
    maxZoom: state.maxZoom,
  }));
  const characters = useEntitiesStore((state) => state.characters);
  const order = useEntitiesStore((state) => state.order);
  const linkedIds = useEntitiesStore((state) => state.linkedIds);
  const openEditor = useEntitiesStore((state) => state.openEditor);
  const nodes = useCanvasStore((state) => state.nodes);
  const projectId = useCanvasStore((state) => state.projectId);
  const portraits = useCharacterPortraits();

  const [motions,setMotions] = useState(false);
  const [creating, setCreating] = useState(false);
  const [picking, setPicking] = useState(false);
  /** Quem está no diálogo de desvincular, se alguém. */
  const [unlinking, setUnlinking] = useState<string | null>(null);

  /**
   * Quem trabalha **neste** projeto (Etapa D2).
   *
   * A ordem continua sendo a da lista do usuário, não a dos vínculos: a pessoa
   * aprendeu onde cada personagem fica no trilho, e reordenar por data de
   * vínculo mudaria esse mapa a cada vez que ela trouxesse alguém.
   */
  const visible = order.filter((id) => linkedIds.has(id));

  // Resolvida aqui e não guardada no estado: um objeto copiado para dentro do
  // useState envelheceria no primeiro rename, e o diálogo mostraria o nome
  // antigo de quem ele está prestes a tirar.
  const unlinkingCharacter = unlinking ? characters[unlinking] : undefined;

  const onCanvas = new Set(
    nodes
      .map((node) => node.data.entityId)
      .filter((entityId): entityId is string => typeof entityId === "string"),
  );

  /**
   * Onde o card nasce (T1j, 18/12/2026, pedido do dono): um input à esquerda do
   * bloco de geração mais perto do centro da tela, na ordem das portas; o resto
   * no centro da tela. Nos dois casos descendo até achar espaço livre — nunca
   * um em cima do outro. Arrastar do Arsenal ou o botão direito continuam
   * soltando onde a pessoa escolheu.
   */
  function addNode(type: string, data: Record<string, unknown>) {
    const center = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    const position = placeNewNode(type, useCanvasStore.getState().nodes, center);

    const id = crypto.randomUUID();
    useCanvasStore.getState().onNodesChange([{ type: "add", item: { id, type, position, data } }]);
    return id;
  }

  function addToCanvas(entityId: string) {
    addNode("character", { entityId });
  }

  function addGenerator() {
    // The block starts empty on purpose: an empty prompt with no mention is the
    // one state the button explains rather than the one it hides.
    addNode("generator", {});
  }

  /**
   * O bloco de vídeo nasce vazio pelo mesmo motivo — e com um a mais: ele nasce
   * **sem imagem**, que é o estado que o card explica ("conecte uma imagem") em
   * vez de esconder. Pré-conectar a alguma coisa seria escolher por quem clicou.
   */
  function addVideoGenerator() {
    addNode("video-generator", {});
  }

  /**
   * O bloco de Roteiro nasce vazio pelo mesmo motivo dos outros dois — e os
   * defaults dele (canal, nº de cenas, modelo) são resolvidos **dentro** do
   * card, não semeados aqui. Gravar um canal no `data` no instante da criação
   * congelaria a escolha de hoje no grafo de quem nunca abriu o seletor, e um
   * default que virou dado salvo é um default que ninguém consegue mudar depois.
   */
  function addStoryboard() {
    addNode("storyboard", {});
  }

  /**
   * A Máquina nasce vazia e SEM roteiro ligado, pelo mesmo motivo dos outros
   * três — e com um a mais: ela não escolhe qual roteiro reger. Quem escolhe é o
   * fio, e pré-ligar a Máquina ao primeiro Roteiro que houvesse no canvas seria
   * decidir por quem clicou.
   *
   * O template que já nasce com o par montado é a Fase 4, e é outro gesto.
   */
  function addMachine() {
    addNode("machine", {});
  }

  /**
   * O template: Roteiro + Máquina, ligados e enquadrados, num clique.
   *
   * **O enquadramento é metade da entrega, e é medido.** A Fase 1 contou três
   * gestos de montagem — clicar na prateleira · **enquadrar** · arrastar o fio —
   * e o do meio não era um capricho: o Roteiro estava em `y = 1162` num viewport
   * de 675 px, e as duas pontas do fio não cabiam na tela juntas. Um template que
   * põe o par onde ninguém o vê remove dois gestos dos três.
   *
   * **`setCenter` e não `fitView`, e a razão é mecânica.** O `fitView` descobre
   * os limites a partir de `measured`, que só existe depois de o node ter sido
   * desenhado; pedido para dois nodes criados neste instante, ele os descarta,
   * cai num retângulo de área zero e manda a tela para a origem no zoom máximo.
   * Aqui os limites não precisam ser descobertos — o store acabou de escolher as
   * duas posições e conhece os dois tamanhos, e devolve a caixa pronta.
   *
   * **O zoom é derivado, nunca uma constante.** Quem calcula é o
   * `getViewportForBounds` do próprio React Flow — a mesma função que o `fitView`
   * usa por dentro, com os mesmos limites e o mesmo arredondamento —, alimentada
   * com a caixa do par em vez de com nodes medidos. O `Math.min` com o zoom atual
   * é a única diferença de comportamento: aproximar quem estava longe seria
   * mexer no enquadramento de quem não pediu.
   */
  function addStoryboardFlow() {
    const { bounds } = useCanvasStore.getState().addStoryboardMachine({
      center: screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      }),
    });

    // 80px em cada lado, e a margem é SIMÉTRICA de propósito: o `setCenter`
    // centra o par no painel, então uma margem assimétrica teria o zoom
    // calculado por ela e a posição decidida por outra coisa — a folga extra que
    // se pedisse em cima reapareceria metade em cima e metade embaixo.
    //
    // 80 porque o painel ocupa a janela inteira e o cabeçalho (56px) e o trilho
    // recolhido (56px) ficam POR CIMA dele. Com 80 simétricos, o par nasce 24px
    // abaixo do cabeçalho em vez de encostado nele — medido: com uma margem
    // menor a folga do topo dava exatamente 56, e um card colado no cabeçalho lê
    // como um card cortado por ele.
    const { zoom: cabe } = getViewportForBounds(
      bounds,
      pane.width,
      pane.height,
      pane.minZoom,
      pane.maxZoom,
      "80px",
    );

    void setCenter(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, {
      zoom: Math.min(getZoom(), cabe),
      duration: 400,
    });
  }

  const sheetRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLElement>(null);

  /**
   * Todo atalho passa por aqui, no trilho e no painel: o painel do celular fecha
   * **antes** de a ação acontecer, para nada abrir embaixo dele, e o foco volta
   * ao botão «Arsenal», de onde a janela que abrir o devolve. No computador o
   * painel está fechado e o `close()` não faz nada.
   */
  function act(run: () => void) {
    sheetRef.current?.close();
    run();
  }

  /**
   * Para o que não devolve o foco sozinho (sem isto ele cai no corpo da
   * página). Na volta seguinte, e não já: um `<dialog>` modal ainda aberto
   * deixa o botão inerte. No computador o botão não é exibido, e nada acontece.
   */
  const backToOpener = () => setTimeout(() => openerRef.current?.focus());

  /**
   * **Uma lista só** descreve os atalhos (módulos, fase 2): o trilho e o painel
   * do celular leem daqui, e por isso não divergem. Personagens fica fora dela
   * por ser uma lista de gente, e não de atalhos.
   */
  const imageShortcut: Shortcut = {
    name: t.generation.node.title,
    title: t.generation.node.sidebarHint,
    hint: t.generation.node.sidebarHint,
    // The same glyph the block wears on the canvas: the rail is where you learn
    // what to look for out there.
    tile: <Tile className={BLOCK_TILE}><NodeIcon kind="generator" className="size-4" /></Tile>,
    run: addGenerator,
  };

  const clipShortcut: Shortcut = {
    name: t.studio.arsenal.clip.title,
    title: t.studio.arsenal.clip.hint,
    hint: t.studio.arsenal.clip.hint,
    tile: <Tile className={BLOCK_TILE}><NodeIcon kind="clip-generator" className="size-4" /></Tile>,
    run: () => addNode("clip-generator", {}),
  };

  // The card is only born when a product is chosen.
  const shopOn = useShop((state) => state.enabled);
  const shopShortcut: Shortcut = {
    name: t.shop.title,
    title: t.shop.hint,
    hint: t.shop.hint,
    tile: <Tile className={SOFT_TILE}>{SHOP_GLYPH}</Tile>,
    run: () => openShop((pick) => void bringShopProduct(addNode("input-product", {}), pick)),
  };

  const groups: ShelfGroup[] = [
    {
      ...t.studio.arsenal.product,
      module: true,
      items: [
        {
          name: t.videoNode.title,
          title: t.videoNode.generatingHint,
          hint: t.videoNode.sidebarHint,
          tile: <Tile className={BLOCK_TILE}><NodeIcon kind="video-generator" className="size-4" /></Tile>,
          run: addVideoGenerator,
        },
        ...(shopOn ? [shopShortcut] : []),
      ],
    },
    {
      // Um bloco só: o módulo inteiro é o botão.
      ...t.studio.arsenal.clip,
      module: true,
      solo: true,
      items: [clipShortcut],
    },
    {
      ...t.studio.arsenal.story,
      module: true,
      items: [
        {
          name: t.storyboardNode.title,
          title: t.storyboardNode.sidebarHint,
          hint: t.storyboardNode.sidebarHint,
          tile: <Tile className={BLOCK_TILE}><NodeIcon kind="storyboard" className="size-4" /></Tile>,
          run: addStoryboard,
        },
        {
          // O glifo da Máquina é deitado com soquetes — a única silhueta assim
          // no canvas —, para ser achada a baixo zoom antes de qualquer texto.
          name: t.machineNode.title,
          title: t.machineNode.sidebarHint,
          hint: t.machineNode.sidebarHint,
          tile: <Tile className={BLOCK_TILE}><NodeIcon kind="machine" className="size-4" /></Tile>,
          run: addMachine,
        },
        {
          // Um fluxo NÃO é um tipo de node — é um gesto que cria dois dos que já
          // existem, ligados. Por isso o glifo é desenhado aqui e não em
          // `node-icons.tsx`, que é indexado por `NodeKind`.
          name: t.studio.templateStoryboard.title,
          title: t.studio.templateStoryboard.hint,
          hint: t.studio.templateStoryboard.hint,
          tile: <Tile className={SOFT_TILE}>{FLOW_GLYPH}</Tile>,
          run: addStoryboardFlow,
        },
      ],
    },
    {
      // A shelf of *types*, not of things: the rail offers a kind of card and
      // the card holds everything else.
      title: t.inputs.sidebarTitle,
      items: INPUT_TYPES.map((type) => ({
        name: type.label,
        title: type.hint,
        tile: (
          <Tile style={toneTile(type.kind)}>
            <NodeIcon kind={type.kind} className="size-4" />
          </Tile>
        ),
        drag: type.kind,
        run: () => addNode(type.kind, {}),
      })),
    },
    {
      title: t.generation.gallery.sidebar,
      phoneTitle: t.studio.arsenal.galleryOnPhone,
      items: [
        // A Galeria é uma janela para o que este projeto já produziu: sem
        // projeto aberto não há o que mostrar, e o item some.
        ...(projectId
          ? [
              {
                name: t.generation.gallery.sidebar,
                title: t.generation.gallery.sidebarHint,
                hint: t.generation.gallery.sidebarHint,
                tile: <Tile className={SOFT_TILE}>{GALLERY_GLYPH}</Tile>,
                run: () => useReferencePicker.getState().browse({ projectId }),
              },
            ]
          : []),
        {
          name: t.styleLibrary.sidebarTitle,
          title: t.styleLibrary.sidebarHint,
          tile: <Tile className={SOFT_TILE}>{STYLES_GLYPH}</Tile>,
          run: () => useStyleLibrary.getState().open({ mode: "flow" }),
        },
        {
          name: "Meus movimentos",
          title: "Biblioteca de movimentos",
          tile: <Tile className={MOTIONS_TILE}><NodeIcon kind="input-motion" className="size-4" /></Tile>,
          run: () => setMotions(true),
        },
      ],
    },
  ];

  /**
   * As personagens do projeto e as duas portas para trazer alguém. No trilho o
   * texto só aparece com ele aberto (`show`); no painel, sempre — e os dois
   * botões pequenos de cada linha ganham a área de um dedo.
   */
  const characterRows = (show: (className: string) => string, small: string) => (
    <>
      {visible.map((id) => {
        const character = characters[id];
        if (!character) return null;

        const isOnCanvas = onCanvas.has(id);

        return (
          <div
            key={id}
            className="mx-1.5 flex min-h-11 items-center gap-3 rounded-lg px-1.5 transition-colors
                       hover:bg-surface-hover"
          >
            <button
              type="button"
              onClick={() => act(() => openEditor(id))}
              title={character.displayName}
              className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left"
            >
              <Portrait
                name={character.displayName}
                src={portraits[character.id]}
                className="size-8"
              />

              <span className={show("min-w-0 flex-1")}>
                <span className="block truncate text-xs font-medium text-ink">
                  {character.displayName}
                </span>
                <span className="block truncate text-[11px] text-ink-muted">
                  @{character.handle}
                </span>
              </span>

              <span className={show("")}>
                <VersionBadge versionNumber={character.activeVersion?.number ?? null} />
              </span>
            </button>

            <span className={show("flex shrink-0 items-center gap-1")}>
              {isOnCanvas ? (
                <span className="text-[11px] text-ink-muted">
                  {t.characterSheet.sidebar.onCanvas}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => act(() => addToCanvas(id))}
                  title={t.characterSheet.sidebar.addToCanvas}
                  aria-label={t.characterSheet.sidebar.addToCanvas}
                  className={`flex ${small} items-center justify-center rounded-md border
                             border-line text-ink-muted transition-colors
                             hover:border-line-strong hover:text-ink`}
                >
                  <svg viewBox="0 0 14 14" className="size-3" aria-hidden>
                    <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6"
                          strokeLinecap="round" />
                  </svg>
                </button>
              )}

              {/* Desvincular mora aqui, e não no editor, porque o editor é a
                  casa do excluir. Duas ações com dois pesos não podem ter a
                  mesma vizinhança: quem procura "tirar daqui" olha para a
                  lista do projeto, não para a ficha da personagem. */}
              <button
                type="button"
                onClick={() => act(() => setUnlinking(id))}
                title={t.characterSheet.sidebar.unlink}
                aria-label={`${t.characterSheet.sidebar.unlink}: ${character.displayName}`}
                className={`flex ${small} items-center justify-center rounded-md text-ink-faint
                           transition-colors hover:bg-line hover:text-ink`}
              >
                <svg viewBox="0 0 14 14" className="size-3" aria-hidden>
                  <path d="M2 7h10" stroke="currentColor" strokeWidth="1.6"
                        strokeLinecap="round" />
                </svg>
              </button>
            </span>
          </div>
        );
      })}

      <div className="px-1.5">
        <button
          type="button"
          onClick={() => act(() => setCreating(true))}
          title={t.characterSheet.sidebar.newCharacter}
          className={ROW}
        >
          <Tile className={DASHED_TILE}>
            <svg viewBox="0 0 14 14" className="size-3" aria-hidden>
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6"
                    strokeLinecap="round" />
            </svg>
          </Tile>
          <span className={show("truncate text-xs font-medium text-ink-muted")}>
            {t.characterSheet.sidebar.newCharacter}
          </span>
        </button>

        {/* A outra metade do "de onde vem uma personagem": criar, ou trazer
            uma que já existe. */}
        <button
          type="button"
          onClick={() => act(() => setPicking(true))}
          title={t.characterSheet.sidebar.addExistingHint}
          className={ROW}
        >
          <Tile className={DASHED_TILE}>
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
              <circle cx="6" cy="5.5" r="2.6" stroke="currentColor" strokeWidth="1.3"
                      fill="none" />
              <path d="M1.6 13.4c0-2.4 2-4 4.4-4s4.4 1.6 4.4 4" stroke="currentColor"
                    strokeWidth="1.3" fill="none" strokeLinecap="round" />
              <path d="M12.4 5.2v4M10.4 7.2h4" stroke="currentColor" strokeWidth="1.3"
                    strokeLinecap="round" />
            </svg>
          </Tile>
          <span className={show("truncate text-xs font-medium text-ink-muted")}>
            {t.characterSheet.sidebar.addExisting}
          </span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside
        ref={railRef}
        aria-label={t.studio.sidebarTitle}
        className="rail group absolute bottom-3 left-3 top-20 z-10 flex w-14 flex-col
                   overflow-hidden rounded-xl border border-line bg-surface/70
                   shadow-lg shadow-black/30 backdrop-blur-xl
                   transition-[width] duration-200 ease-out
                   hover:w-72 focus-within:w-72 max-md:hidden"
      >
        <div className="flex h-12 shrink-0 items-center gap-3 px-4">
          {ARSENAL_GLYPH}
          <span className={revealed("text-sm font-medium text-ink")}>
            {t.studio.sidebarTitle}
          </span>
        </div>

        <div className="rail-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden pb-2">
          <RailSection label={t.characterSheet.sidebar.title} first />
          {characterRows(revealed, "size-6")}

          <div aria-hidden className="mx-4 my-2 h-px shrink-0 bg-line" />
          <div className="px-1.5">
            <ShortcutButton item={imageShortcut} act={act} rail />
          </div>

          {groups.map((group) =>
            group.solo ? (
              <button
                key={group.title}
                type="button"
                onClick={() => act(group.items[0].run)}
                title={group.hint}
                className="relative block w-full shrink-0 rounded-lg text-left transition-colors hover:bg-surface-hover"
              >
                <RailSection label={group.title} strong />
                <span className="flex min-h-11 items-center gap-3 px-3 transition-[padding] duration-200 group-hover:pl-7 group-focus-within:pl-7">
                  {group.items[0].tile}
                  <span className={revealed("w-48 shrink-0 text-[11px] leading-4 text-ink-muted")}>{group.hint}</span>
                </span>
                <span aria-hidden className={revealed("absolute right-3 top-3 text-lg leading-none text-[#a78bfa]")}>
                  +
                </span>
              </button>
            ) : (
            <div key={group.title} className="shrink-0">
              <RailSection label={group.title} hint={group.hint} />
              {/* Os blocos de um módulo andam um pouco para o lado só com o
                  trilho aberto: fechado, o ícone fica na coluna dos outros. */}
              <div
                className={`px-1.5 ${group.module ? "transition-[padding] duration-200 group-hover:pl-5.5 group-focus-within:pl-5.5" : ""}`}
              >
                {group.items.map((item) => (
                  <ShortcutButton key={item.name} item={item} act={act} rail indent={group.module} />
                ))}
              </div>
            </div>
            ),
          )}

          {/* `hidden`, e não transparente: fechado, o trilho não guarda lugar para texto. */}
          <p className="mt-3 hidden px-4 text-[11px] leading-relaxed text-ink-muted group-hover:block group-focus-within:block">
            {t.studio.sidebarComingSoon}
          </p>
        </div>
      </aside>

      {/* No celular (abaixo de 768 px) o trilho dá lugar a um botão e a um
          painel de baixo. O `<dialog>` nativo já faz o que o painel precisa: o
          foco entra nele, Esc fecha e o foco volta ao botão. */}
      <button
        ref={openerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => sheetRef.current?.showModal()}
        className="absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 z-10 flex h-11 items-center gap-2
                   rounded-xl border border-line-strong bg-surface px-3 text-sm font-medium text-ink shadow-lg
                   shadow-black/30 md:hidden"
      >
        {ARSENAL_GLYPH}
        {t.studio.sidebarTitle}
      </button>

      <dialog
        ref={sheetRef}
        aria-label={t.studio.sidebarTitle}
        // O clique no vão em volta tem o próprio `<dialog>` como alvo.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        // A janela alargou com o painel aberto: o botão sumiu, e o foco vai para o trilho.
        onClose={(event) => {
          const focused = document.activeElement;
          const lost = focused === document.body || event.currentTarget.contains(focused);
          if (lost && !openerRef.current?.checkVisibility()) railRef.current?.querySelector("button")?.focus();
        }}
        className="arsenal-sheet fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-2xl
                   border-t border-line-strong bg-surface p-0 text-ink backdrop:bg-black/60"
      >
        <div className="flex max-h-[min(80dvh,calc(100dvh-8.5rem))] flex-col">
          <div className="flex h-12 shrink-0 items-center justify-between pl-4 pr-1">
            <h2 className="text-sm font-medium">{t.studio.sidebarTitle}</h2>
            <button
              type="button"
              onClick={() => sheetRef.current?.close()}
              aria-label={t.studio.arsenal.close}
              className="flex size-11 items-center justify-center rounded-lg text-xl text-ink-muted"
            >
              ×
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pb-4">
            <p className="px-4 pb-1 text-[11px] font-medium uppercase tracking-wide text-ink-muted">
              {t.characterSheet.sidebar.title}
            </p>
            {characterRows((className) => className, "size-11")}

            <div aria-hidden className="mx-4 my-2 h-px bg-line" />
            <div className="px-1.5">
              <ShortcutButton item={imageShortcut} act={act} />
            </div>

            {groups.map((group) =>
              group.solo ? (
                <button
                  key={group.title}
                  type="button"
                  onClick={() => act(group.items[0].run)}
                  className="flex min-h-13 w-full items-center gap-3 border-t border-line px-3 py-1 text-left"
                >
                  {group.items[0].tile}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-ink">{group.title}</span>
                    <span className="block text-[11px] leading-snug text-ink-muted">{group.hint}</span>
                  </span>
                </button>
              ) : (
              <details key={group.title} className="group/shelf border-t border-line">
                <summary className="flex min-h-13 cursor-pointer list-none items-center gap-3 px-3 py-1">
                  {group.items[0]?.tile}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-ink ${group.module ? "text-[13px] font-semibold" : "text-xs font-medium"}`}>
                      {group.phoneTitle ?? group.title}
                    </span>
                    {group.hint ? (
                      <span className="block text-[11px] leading-snug text-ink-muted">{group.hint}</span>
                    ) : null}
                  </span>
                  <span aria-hidden className="px-1 text-ink-muted group-open/shelf:rotate-90">
                    ▸
                  </span>
                </summary>
                <div className="ml-6 border-l-2 border-line px-1.5 pb-1">
                  {group.items.map((item) => (
                    <ShortcutButton key={item.name} item={item} act={act} />
                  ))}
                </div>
              </details>
              ),
            )}

            <p className="border-t border-line px-4 pt-3 text-[11px] leading-relaxed text-ink-muted">
              {t.studio.sidebarComingSoon}
            </p>
          </div>
        </div>
      </dialog>

      {motions && <MotionLibrary close={()=>{setMotions(false);backToOpener();}} choose={motion=>addNode("input-motion",{motion})}/>}

      {creating ? (
        <CharacterWizard
          onClose={() => setCreating(false)}
          // Nasce vinculada ao projeto onde foi criada (item 1.3).
          projectId={projectId}
          // The card appears as soon as the character exists, not only at the
          // end: the wizard can be abandoned, and a draft character is a
          // legitimate state that must not be invisible.
          onCreated={(character) => addToCanvas(character.id)}
        />
      ) : null}

      {picking && projectId ? (
        <CharacterPicker
          projectId={projectId}
          onClose={() => {
            setPicking(false);
            backToOpener();
          }}
        />
      ) : null}

      {/* Fora do <aside>, de propósito: o trilho tem `overflow-hidden` para o
          seu próprio scroll, e um popover desenhado lá dentro seria cortado na
          borda de 56px. */}
      {unlinkingCharacter ? (
        <UnlinkCharacter
          entityId={unlinkingCharacter.id}
          handle={unlinkingCharacter.handle}
          onDone={() => {
            setUnlinking(null);
            backToOpener();
          }}
        />
      ) : null}
    </>
  );
}

/** Um atalho do Arsenal: o que o trilho e o painel do celular desenham. */
type Shortcut = {
  name: string;
  /** A frase inteira, no ponteiro parado em cima. */
  title: string;
  hint?: string;
  tile: ReactNode;
  /** Só os Inputs se arrastam para o canvas. */
  drag?: NodeKind;
  run: () => void;
};

type ShelfGroup = {
  title: string;
  phoneTitle?: string;
  hint?: string;
  /** Um módulo: os blocos dele ficam um pouco para dentro. */
  module?: boolean;
  /** Um módulo de um bloco só: não há lista a abrir, um toque já o cria. */
  solo?: boolean;
  items: Shortcut[];
};

/**
 * Uma linha do Arsenal. A folga em volta é dela, e não de quem a guarda: o fundo
 * que acende no ponteiro precisa sobrar dos quatro lados do ícone e do texto. Os
 * 6 px daqui somam com os 6 px de fora e deixam o ícone no meio do trilho fechado.
 */
const ROW =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-surface-hover";

function ShortcutButton({
  item,
  act,
  rail = false,
  indent = false,
}: {
  item: Shortcut;
  act: (run: () => void) => void;
  rail?: boolean;
  indent?: boolean;
}) {
  const drag = rail ? item.drag : undefined;

  return (
    <button
      type="button"
      draggable={drag ? true : undefined}
      onDragStart={
        drag
          ? (event) => {
              event.dataTransfer.setData(NODE_TYPE_MIME, drag);
              event.dataTransfer.effectAllowed = "move";
            }
          : undefined
      }
      onClick={() => act(item.run)}
      title={item.title}
      className={ROW}
    >
      {item.tile}
      {/* Largura fixa no trilho: fechado, o texto não pode quebrar de outro
          jeito e mudar a altura da linha. É a medida que deixa o texto dentro
          do fundo aceso já com a barra de rolagem à vista. */}
      <span
        className={rail ? revealed(`${indent ? "w-48" : "w-52"} shrink-0`) : "min-w-0 flex-1"}
      >
        <span className="block truncate text-xs font-medium text-ink">{item.name}</span>
        {/* A frase inteira, quebrando a linha se precisar: rolar o Arsenal é
            normal, ler pela metade não (dono, 28/12/2026). */}
        {item.hint ? (
          <span className="block whitespace-normal text-[11px] leading-snug text-ink-muted">{item.hint}</span>
        ) : null}
      </span>
    </button>
  );
}

function Tile({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span aria-hidden className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${className}`} style={style}>
      {children}
    </span>
  );
}

/**
 * The Inputs shelf, as data — in the order of the Gerar Imagem's ports (T1j):
 * personagem, produto, cenário, pose, referência, texto.
 *
 * One entry per type, and adding the next three is three lines here plus a node
 * component — which is the point of the shelf being types rather than things.
 */
export const INPUT_TYPES: readonly { kind: NodeKind; label: string; hint: string }[] = [
  {
    kind: "input-sheet",
    label: t.inputs.sheet.title,
    hint: t.inputs.sidebarHint,
  },
  {
    kind: "input-product",
    label: t.inputs.product.title,
    hint: t.inputs.sidebarHint,
  },
  {
    kind: "input-scene",
    label: t.inputs.scene.title,
    hint: t.inputs.sidebarHint,
  },
  {
    kind: "input-pose",
    label: t.inputs.pose.title,
    hint: t.inputs.sidebarHint,
  },
  {
    kind: "input-image",
    label: t.inputs.image.title,
    hint: t.inputs.sidebarHint,
  },
  {
    kind: "input-motion",
    label: "Input de Movimento",
    hint: "Use um trecho de vídeo de até 30 segundos",
  },
  {
    kind: "input-prompt",
    label: t.inputs.prompt.title,
    hint: t.inputs.sidebarHint,
  },
];

/**
 * Os ladrilhos do Arsenal (T1j, 18/12/2026 — o dono achou os ícones «muito
 * apagados, sem graça»). Três pesos, e cada um diz o que a coisa é:
 *
 * - **bloco**: roxo claro e transparente, como os inputs, com o ícone em roxo
 *   aceso — é o que produz (a cor cheia do primeiro desenho saiu no mesmo dia:
 *   «neon demais», nas palavras do dono);
 * - **input**: a cor da porta onde ele entra, a mesma da bolinha e do fio, para
 *   o Arsenal ensinar o caminho antes do primeiro fio;
 * - **o resto** (galeria, fluxos prontos): neutro, mas aceso.
 */
const BLOCK_TILE = "border-accent/35 bg-accent/12 text-[#a78bfa]";
const SOFT_TILE = "border-line-strong bg-surface-hover text-ink";
const DASHED_TILE = "border-dashed border-line-strong text-ink-muted";
const MOTIONS_TILE = "border-line text-accent";

const ARSENAL_GLYPH = (
  <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-ink-muted" aria-hidden>
    <rect x="1.5" y="1.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <rect x="9.5" y="1.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <rect x="1.5" y="9.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <rect x="9.5" y="9.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3" fill="none" />
  </svg>
);

/** O par e o fio: a moldura dividida do Roteiro, a silhueta deitada da Máquina e o traço que as liga. */
const FLOW_GLYPH = (
  <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
    <rect x="3.25" y="1.5" width="9.5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
    <path d="M6.4 1.5v5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M8 6.5v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <rect x="1.5" y="9.5" width="13" height="5" rx="2.5" stroke="currentColor" strokeWidth="1.3" fill="none" />
  </svg>
);

const GALLERY_GLYPH = (
  <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
    <rect x="1.5" y="2.5" width="13" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <path d="M1.5 11l3.2-3.2 2.4 2.4 3-3 4.4 4.4" stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="10.4" cy="6" r="1.1" fill="currentColor" />
  </svg>
);

const SHOP_GLYPH = (
  <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
    <path d="M3 5h10l-.8 9H3.8zM5.5 5V4a2.5 2.5 0 0 1 5 0v1" fill="none" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/** Uma grade de quatro cartões: a biblioteca. */
const STYLES_GLYPH = (
  <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
    <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <rect x="9" y="1.5" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <rect x="1.5" y="9" width="5.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.3" fill="none" />
    <path d="M10.6 10.2v3.2l2.6-1.6z" fill="currentColor" />
  </svg>
);

function toneTile(kind: NodeKind): CSSProperties {
  const tone = portForCard("generator", kind)?.tone ?? "imagem";
  const color = TONE_STROKE[tone];

  return {
    color,
    backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
    borderColor: `color-mix(in srgb, ${color} 38%, transparent)`,
  };
}

/**
 * Text that only exists once the rail is open. Kept in one place so every label
 * fades in together instead of each remembering its own set of classes.
 *
 * Only for text that sits **beside** something — a name next to a portrait, a
 * badge at the end of a row. It hides by opacity, so whatever it is applied to
 * keeps its size; on a line whose height comes from an icon that costs nothing,
 * and on a paragraph of its own it costs the paragraph's whole height. See
 * the rail's footer and `RailSection` for the two cases where that matters.
 */
function revealed(className: string): string {
  return `${className} whitespace-nowrap opacity-0 transition-opacity duration-150
          group-hover:opacity-100 group-focus-within:opacity-100`;
}

/**
 * A faixa que separa os grupos do trilho.
 *
 * **A mesma altura aberta ou fechada**: nada abaixo dela se mexe quando o trilho
 * abre. O que muda é o que ela *é* — fechada, um traço no meio; aberta, o traço
 * sobe e entra o nome do grupo (e a frase, nos módulos), com respiro dos dois
 * lados dele. A primeira não tem traço: não há o que separar acima dela.
 */
function RailSection({ label, hint, first = false, strong = false }: { label: string; hint?: string; first?: boolean; strong?: boolean }) {
  return (
    <div className={`relative shrink-0 px-4 ${first ? "h-5" : hint ? "mt-2 h-12" : "mt-2 h-8"}`}>
      {first ? null : (
        <span
          aria-hidden
          className="absolute inset-x-4 top-[calc(50%-4px)] h-px bg-line group-hover:top-0 group-focus-within:top-0"
        />
      )}

      <div className={revealed(`flex h-full flex-col justify-center ${first ? "" : "pt-1.5"}`)}>
        {hint ? (
          <>
            <span className="block text-[13px] font-semibold leading-4 text-ink">{label}</span>
            <span className="block truncate text-[11px] leading-4 text-ink-muted">{hint}</span>
          </>
        ) : strong ? (
          <span className="block text-[13px] font-semibold leading-4 text-ink">{label}</span>
        ) : (
          <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">{label}</span>
        )}
      </div>
    </div>
  );
}
