"use client";

import { MiniMap, Panel, useReactFlow } from "@xyflow/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { INPUT_TYPES } from "@/components/canvas/node-sidebar";
import { NodeIcon, type NodeKind } from "@/components/nodes/node-icons";
import { arrangeFlow } from "@/lib/canvas/arrange";
import { COMFORT_ZOOM, VIEW_PADDING } from "@/lib/canvas/comfort-view";
import { useCanvasStore } from "@/lib/canvas/store";
import { isTypingTarget } from "@/lib/canvas/history";
import { t } from "@/lib/i18n/pt-BR";

const copy = t.studio.shortcuts;

/**
 * A caixa de ferramentas do canvas — T1j, 18/12/2026, pedido do dono.
 *
 * Tudo o que ficava aberto no rodapé (a barra de atalhos no meio, o zoom e o
 * minimapa à direita) mora agora atrás de **uma bússola** (o dono falou em
 * engrenagem e deixou trocar: engrenagem diz «configurações», e isto é navegar), no canto de baixo
 * à direita. Passar o mouse — ou clicar, ou chegar pelo Tab — abre a fileira
 * **para a esquerda**: aproximar, afastar, ver tudo, o mapa e o «?». Tirar o
 * mouse fecha, a não ser que a lista de atalhos esteja aberta.
 *
 * - **O mapa** é uma chave: ligado, fica aberto acima da engrenagem até ser
 *   desligado, para poder navegar por ele com a fileira fechada. A escolha fica
 *   guardada no navegador — é preferência de tela, não dado do fluxo.
 * - **O «?»**: passar o mouse mostra os quatro gestos que a barra mostrava; o
 *   clique (ou a tecla ?) abre a lista inteira. Esc fecha.
 * - **«Desfeito» / «Refeito»** continuam aparecendo no rodapé, só enquanto valem.
 *
 * **Lista só gestos que existem.** O Ctrl Z e o botão direito nasceram na T1f
 * justamente para a lista poder nomeá-los.
 */
const MAP_KEY = "tks.canvas.minimap";
const mapListeners = new Set<() => void>();

/** A preferência do mapa, lida do navegador — o servidor diz «desligado». */
function useMapPreference(): [boolean, () => void] {
  const on = useSyncExternalStore(
    (notify) => {
      mapListeners.add(notify);
      window.addEventListener("storage", notify);
      return () => {
        mapListeners.delete(notify);
        window.removeEventListener("storage", notify);
      };
    },
    () => window.localStorage.getItem(MAP_KEY) === "1",
    () => false,
  );

  function toggle() {
    window.localStorage.setItem(MAP_KEY, on ? "0" : "1");
    mapListeners.forEach((notify) => notify());
  }

  return [on, toggle];
}

export function CanvasToolbox({ flash }: { flash: string | null }) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [mapOn, toggleMap] = useMapPreference();
  /** The compass was pressed with a finger or a pen: there is no hover to close it. */
  const finger = useRef(false);

  function closeAll() {
    setHovered(false);
    setPinned(false);
    setListOpen(false);
  }

  useEffect(() => {
    // Touching anywhere outside the box closes it. The mouse closes it by leaving.
    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse" && !(event.target as Element).closest("[data-toolbox]")) closeAll();
    }

    function onKey(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;

      // "?" from any keyboard; Shift + / where a driver reports the key as /.
      if (event.key === "?" || (event.key === "/" && event.shiftKey)) {
        event.preventDefault();
        setListOpen((current) => !current);
      } else if (event.key === "Escape") {
        setListOpen(false);
      }
    }

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer, true);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);

  const expanded = hovered || pinned || listOpen;

  /**
   * «Reorganizar» (T1j): o fluxo inteiro em colunas na ordem das portas, num
   * lote só — um passo no Ctrl Z —, e depois o enquadramento de tudo. O
   * enquadrar espera dois quadros: o React Flow precisa receber as posições
   * novas antes de calcular a caixa.
   */
  function arrange() {
    const { nodes, edges, onNodesChange } = useCanvasStore.getState();
    const moves = arrangeFlow(nodes, edges);

    if (moves.size > 0) {
      onNodesChange([...moves].map(([id, position]) => ({ type: "position" as const, id, position })));
    }

    requestAnimationFrame(() =>
      requestAnimationFrame(() => void fitView({ maxZoom: COMFORT_ZOOM, padding: VIEW_PADDING, duration: 400 })),
    );
  }

  return (
    <>
      {flash ? (
        // On a phone the bottom line is taken: the word goes above it.
        <Panel position="bottom-center" className="!mb-4 max-md:!mb-20">
          <span
            role="status"
            data-history-flash
            className="rounded-lg border border-line bg-surface/85 px-3 py-1.5 text-[11px] text-ink-muted
                       backdrop-blur-sm"
          >
            {flash}
          </span>
        </Panel>
      ) : null}

      {mapOn ? (
        <MiniMap
          position="bottom-right"
          pannable
          zoomable
          ariaLabel={copy.toolbox.map}
          // On a phone the compass opens upwards: the map stays to its left.
          className="!bottom-16 !right-4 !m-0 !rounded-lg !border !border-line !bg-surface max-md:!right-16
                     max-md:!bottom-[calc(4rem+env(safe-area-inset-bottom))]
                     max-md:[@media(max-height:480px)]:!right-28"
          maskColor="rgba(10, 10, 14, 0.7)"
          nodeColor="#3a3a48"
        />
      ) : null}

      <Panel
        data-toolbox
        position="bottom-right"
        className="!bottom-4 !right-4 !m-0 max-md:!right-3 max-md:!bottom-[calc(11px+env(safe-area-inset-bottom))]"
      >
        {listOpen ? (
          <div className="absolute bottom-full right-0 mb-2">
            <ShortcutList onClose={() => setListOpen(false)} />
          </div>
        ) : null}

        <div
          role="toolbar"
          aria-label={copy.toolbox.label}
          data-canvas-toolbox={expanded ? "aberta" : "fechada"}
          // A touch also fakes a mouse entering and a focus, and neither ever leaves:
          // only the real mouse hovers, and only the keyboard's focus opens.
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setHovered(false);
          }}
          onFocus={(event) => {
            if (event.target.matches(":focus-visible")) setHovered(true);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as globalThis.Node | null)) setHovered(false);
          }}
          className="flex flex-row-reverse items-center gap-1 rounded-xl border border-line bg-surface/90 p-1
                     shadow-lg shadow-black/35 backdrop-blur-sm max-md:p-0"
        >
          <button
            type="button"
            onPointerDown={(event) => {
              finger.current = event.pointerType !== "mouse";
            }}
            onClick={(event) => {
              // `detail` is 0 on a click from the keyboard.
              if (finger.current && event.detail > 0 && expanded) closeAll();
              else setPinned((current) => !current);
            }}
            aria-expanded={expanded}
            aria-label={copy.toolbox.label}
            title={copy.toolbox.label}
            data-toolbox-compass
            className={`flex size-8 items-center justify-center rounded-lg transition-colors max-md:size-11
                        hover:bg-surface-hover hover:text-ink ${expanded ? "text-ink" : "text-ink-muted"}`}
          >
            <CompassIcon spinning={expanded} />
          </button>

          {expanded ? (
            // On a phone the tools stand above the compass, in two columns on a
            // short screen; the shortcut list takes their place.
            <div
              className={`contents max-md:absolute max-md:bottom-full max-md:right-0 max-md:mb-2 max-md:grid
                          max-md:after:absolute max-md:after:inset-x-0 max-md:after:top-full max-md:after:h-2
                          max-md:rounded-xl max-md:border max-md:border-line max-md:bg-surface max-md:shadow-lg
                          max-md:shadow-black/35 max-md:[@media(max-height:480px)]:w-max
                          max-md:[@media(max-height:480px)]:grid-cols-2 ${listOpen ? "max-md:hidden" : ""}`}
            >
              <ToolButton label={copy.toolbox.zoomIn} onClick={() => void zoomIn({ duration: 200 })} data="zoom-in">
                <path d="M8 3.5v9M3.5 8h9" />
              </ToolButton>
              <ToolButton label={copy.toolbox.zoomOut} onClick={() => void zoomOut({ duration: 200 })} data="zoom-out">
                <path d="M3.5 8h9" />
              </ToolButton>
              <ToolButton label={copy.toolbox.arrange} onClick={arrange} data="arrange">
                <path d="M2.5 3h4v3h-4zM2.5 10h4v3h-4zM9.5 6.5h4v3h-4zM6.5 4.5h1.5v6.5H6.5M8 8h1.5" />
              </ToolButton>
              <ToolButton
                label={copy.toolbox.fit}
                onClick={() => void fitView({ maxZoom: COMFORT_ZOOM, padding: VIEW_PADDING, duration: 300 })}
                data="fit"
              >
                <path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" />
              </ToolButton>
              <ToolButton
                label={mapOn ? copy.toolbox.mapHide : copy.toolbox.mapShow}
                onClick={toggleMap}
                pressed={mapOn}
                data="map"
              >
                <path d="M2.5 4l3.5-1.5 4 1.5 3.5-1.5v9.5L10 13.5l-4-1.5-3.5 1.5zM6 2.5V12M10 4v9.5" />
              </ToolButton>

              <span className="group/help relative flex">
                <ToolButton
                  label={copy.open}
                  onClick={() => setListOpen((current) => !current)}
                  pressed={listOpen}
                  data="help"
                  tip={false}
                >
                  <path d="M6 6.2a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.3v.4" />
                  <circle cx="8" cy="12" r="0.6" fill="currentColor" stroke="none" />
                </ToolButton>
                {listOpen ? null : (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full right-0 mb-2 hidden w-max rounded-lg border
                               border-line-strong bg-canvas px-3 py-2 text-xs text-ink-faint shadow-xl shadow-black/40
                               group-has-[:focus-visible]/help:block group-hover/help:block"
                  >
                    <span className="block space-y-0.5">
                      {copy.short.map((item) => (
                        <span key={item.keys} className="block whitespace-nowrap">
                          <kbd className="font-sans text-ink">{item.keys}</kbd> · {item.does}
                        </span>
                      ))}
                    </span>
                    <span className="mt-1.5 block text-[11px] text-ink-faint">{copy.open}</span>
                  </span>
                )}
              </span>
            </div>
          ) : null}
        </div>
      </Panel>
    </>
  );
}

function ToolButton({
  label,
  onClick,
  pressed,
  data,
  tip = true,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  data: string;
  /** O nome acima do botão, ao pousar o ponteiro. */
  tip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className="group/tool relative flex">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={pressed}
        data-toolbox-button={data}
        className={`flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-surface-hover
                    max-md:size-11 hover:text-ink ${pressed ? "bg-accent/15 text-ink" : "text-ink-muted"}`}
      >
        <svg
          viewBox="0 0 16 16"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          {children}
        </svg>
      </button>
      {tip ? (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap
                     rounded-md border border-line-strong bg-canvas px-2 py-1 text-xs text-ink shadow-xl
                     shadow-black/40 group-has-[:focus-visible]/tool:block group-hover/tool:block"
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}

/** Uma bússola: o que mora aqui serve para se mover pelo canvas, não para configurar. */
function CompassIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`size-4 transition-transform duration-300 ${spinning ? "rotate-45" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="8" cy="8" r="6.3" />
      <path d="M10.6 5.4L9 9 5.4 10.6 7 7z" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

function ShortcutList({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-label={copy.title}
      data-shortcut-list
      className="w-[22rem] rounded-xl border border-line bg-surface-raised p-3 shadow-lg
                 shadow-black/40 max-md:max-h-[calc(100dvh-9.5rem)] max-md:w-[min(22rem,calc(100vw-1.5rem))]
                 max-md:overflow-y-auto"
    >
      <div className="mb-2 flex items-center">
        <p className="flex-1 text-xs font-medium text-ink">{copy.title}</p>
        <button
          type="button"
          onClick={onClose}
          title={copy.closeHint}
          className="rounded px-1.5 py-0.5 text-[10px] text-ink-faint transition-colors
                     hover:bg-surface-hover hover:text-ink"
        >
          {copy.close}
        </button>
      </div>

      <dl className="space-y-1">
        {copy.list.map((item) => (
          <div key={item.does} className="flex gap-3 text-[11px]">
            <dt className="flex-1 text-ink-muted">{item.does}</dt>
            <dd className="text-right text-ink">{item.keys}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">{copy.note}</p>
    </div>
  );
}

const BLOCKS: readonly { kind: NodeKind; label: string }[] = [
  { kind: "generator", label: t.generation.node.title },
  { kind: "video-generator", label: t.videoNode.title },
  { kind: "clip-generator", label: t.clipNode.title },
  { kind: "storyboard", label: t.storyboardNode.title },
  { kind: "machine", label: t.machineNode.title },
];

/**
 * «Adicionar aqui» — the right click on the canvas background (T1f).
 *
 * The same cards the sidebar makes, born at the point of the click instead of
 * the middle of the screen. Any click elsewhere, Esc, or moving the canvas
 * closes it.
 */
export function AddHereMenu({
  at,
  onClose,
}: {
  /** Where the right click happened, in screen pixels. */
  at: { x: number; y: number };
  onClose: () => void;
}) {
  const { screenToFlowPosition } = useReactFlow();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState<{ left: number; top: number } | null>(null);

  // Placed in the wrapper's coordinates, and kept inside the screen: a menu
  // opened near the bottom edge opens upwards.
  useEffect(() => {
    const menu = ref.current;
    const wrapper = menu?.offsetParent as HTMLElement | null;

    if (!menu || !wrapper) return;

    const box = wrapper.getBoundingClientRect();
    const left = Math.min(at.x - box.left, box.width - menu.offsetWidth - 8);
    const top = Math.min(at.y - box.top, box.height - menu.offsetHeight - 8);

    setOffset({ left: Math.max(8, left), top: Math.max(8, top) });
  }, [at]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    function onPointer(event: PointerEvent) {
      if (!ref.current?.contains(event.target as globalThis.Node)) onClose();
    }

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer, true);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
    };
  }, [onClose]);

  function add(kind: NodeKind) {
    useCanvasStore.getState().onNodesChange([
      {
        type: "add",
        item: {
          id: crypto.randomUUID(),
          type: kind,
          position: screenToFlowPosition(at),
          data: {},
        },
      },
    ]);
    onClose();
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={t.studio.addMenu.title}
      data-add-menu
      style={offset ?? { left: -9999, top: -9999 }}
      className="absolute z-50 w-56 rounded-xl border border-line bg-surface-raised p-1.5 shadow-lg
                 shadow-black/40"
      onContextMenu={(event) => event.preventDefault()}
    >
      <p className="px-2 pb-1 pt-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-faint">
        {t.studio.addMenu.title}
      </p>

      <MenuGroup label={t.studio.addMenu.inputs} items={INPUT_TYPES} onPick={add} />
      <MenuGroup label={t.studio.addMenu.blocks} items={BLOCKS} onPick={add} />
    </div>
  );
}

function MenuGroup({
  label,
  items,
  onPick,
}: {
  label: string;
  items: readonly { kind: NodeKind; label: string }[];
  onPick: (kind: NodeKind) => void;
}) {
  return (
    <div className="mt-1">
      <p className="px-2 py-0.5 text-[10px] text-ink-faint">{label}</p>
      {items.map((item) => (
        <button
          key={item.kind}
          type="button"
          role="menuitem"
          data-add-kind={item.kind}
          onClick={() => onPick(item.kind)}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs text-ink
                     transition-colors hover:bg-surface-hover"
        >
          <NodeIcon kind={item.kind} className="size-3.5 text-ink-muted" />
          {item.label}
        </button>
      ))}
    </div>
  );
}
