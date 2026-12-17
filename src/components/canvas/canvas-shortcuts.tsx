"use client";

import { Panel, useReactFlow } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";

import { INPUT_TYPES } from "@/components/canvas/node-sidebar";
import { NodeIcon, type NodeKind } from "@/components/nodes/node-icons";
import { useCanvasStore } from "@/lib/canvas/store";
import { isTypingTarget } from "@/lib/canvas/history";
import { t } from "@/lib/i18n/pt-BR";

const copy = t.studio.shortcuts;

/**
 * The shortcut bar at the foot of the canvas — T1f, 16/12/2026.
 *
 * In the middle, because the left corner is where the sidebar opens over the
 * canvas and the right one belongs to the minimap and the zoom. One quiet line
 * with the four gestures people look for, and a «?» with the whole list. The
 * key ? opens and closes the list; Esc closes it.
 *
 * **It lists only gestures that exist.** Ctrl Z and the right click were built
 * in the same phase precisely so this bar could name them.
 */
export function ShortcutBar({ flash }: { flash: string | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;

      // "?" from any keyboard; Shift + / where a driver reports the key as /.
      if (event.key === "?" || (event.key === "/" && event.shiftKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Panel position="bottom-center" className="!mb-4">
      {open ? <ShortcutList onClose={() => setOpen(false)} /> : null}

      <div
        aria-label={copy.bar}
        data-shortcut-bar
        className="flex items-center gap-3 rounded-lg border border-line bg-surface/85 px-3 py-1.5
                   text-[10px] text-ink-faint backdrop-blur-sm"
      >
        {flash ? (
          <span className="text-ink-muted" data-history-flash role="status">
            {flash}
          </span>
        ) : (
          copy.short.map((item) => (
            <span key={item.keys} className="whitespace-nowrap">
              <kbd className="font-sans text-ink-muted">{item.keys}</kbd> · {item.does}
            </span>
          ))
        )}

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          title={copy.open}
          aria-label={copy.open}
          data-shortcut-help
          className="flex size-5 items-center justify-center rounded border border-line text-[10px]
                     font-semibold text-ink-muted transition-colors hover:border-line-strong
                     hover:text-ink"
        >
          ?
        </button>
      </div>
    </Panel>
  );
}

function ShortcutList({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-label={copy.title}
      data-shortcut-list
      className="mb-2 w-[22rem] rounded-xl border border-line bg-surface-raised p-3 shadow-lg
                 shadow-black/40"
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
