"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { t } from "@/lib/i18n/pt-BR";

/**
 * The two overlays a block opens (T1g, 17/12/2026): a menu under the button
 * that asked for it, and a small centred window.
 *
 * Both are a native `<dialog>` opened with `showModal()`, like every other
 * window of the product. That puts them in the browser's top layer, which is
 * what a block on the canvas needs: they are drawn **at the size of the
 * screen, not at the zoom of the canvas**, and no neighbouring card can cover
 * them. A panel inside the node would shrink with the canvas — the reason the
 * owner had to zoom in to read the configuration.
 *
 * Esc, the click outside and the focus trap come with the element.
 */

const GAP = 6;
const EDGE = 8;

/** A menu anchored under (or, without room, above) the button that opened it. */
export function PopMenu({
  anchor,
  label,
  width = 224,
  sheetOnPhone = false,
  focusChecked = false,
  onClose,
  children,
}: {
  anchor: RefObject<HTMLElement | null>;
  /** What the menu chooses, for the screen reader. */
  label: string;
  width?: number;
  /** On a narrow screen the menu comes from the bottom, not from beside its button. */
  sheetOnPhone?: boolean;
  /** Opens with the focus on the marked item, so that Enter never picks another one. */
  focusChecked?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null);
  // Pinned to the bottom by CSS: before it opens the menu has no height to measure. It only opens on a tap.
  const onPhone = sheetOnPhone && window.innerWidth < 640;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    if (focusChecked) dialog?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }, [focusChecked]);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const from = anchor.current?.getBoundingClientRect();

    if (!dialog || !from || onPhone) return;

    const height = dialog.getBoundingClientRect().height;
    const below = from.bottom + GAP;
    const top =
      below + height > window.innerHeight - EDGE && from.top - GAP - height > EDGE
        ? from.top - GAP - height
        : Math.min(below, Math.max(EDGE, window.innerHeight - EDGE - height));
    const left = Math.min(Math.max(EDGE, from.left), window.innerWidth - EDGE - width);

    setPlace({ top, left });
  }, [anchor, width, onPhone]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current?.close();
      }}
      style={
        onPhone
          ? { top: "auto", bottom: EDGE, left: (window.innerWidth - width) / 2, width }
          : { top: place?.top ?? 0, left: place?.left ?? 0, width, opacity: place ? 1 : 0 }
      }
      className="nowheel fixed m-0 max-h-[70vh] overflow-y-auto rounded-xl border border-line-strong
                 bg-surface-raised p-1.5 text-ink shadow-2xl shadow-black/50 backdrop:bg-transparent"
      data-pop-menu
    >
      {children}
    </dialog>
  );
}

/** One line of a menu: what it is on the left, what it costs or means on the right. */
export function MenuItem({
  active,
  disabled,
  note,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  note?: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm
                  transition-colors disabled:cursor-not-allowed disabled:opacity-40
                  ${active ? "bg-accent/15 text-ink" : "text-ink-muted hover:bg-surface-hover hover:text-ink"}`}
    >
      <span className="min-w-0 flex-1">{children}</span>
      {note ? <span className="shrink-0 text-xs tabular-nums text-ink-faint">{note}</span> : null}
      <svg viewBox="0 0 12 12" className={`size-3 shrink-0 ${active ? "text-accent" : "invisible"}`} aria-hidden>
        <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** A small centred window, with a title and a way out. */
export function BlockDialog({
  title,
  note,
  mutedNote = false,
  width = "28rem",
  full = false,
  onClose,
  children,
}: {
  title: string;
  note?: string;
  /** The subtitle in the tone of a field's help, easier to read. */
  mutedNote?: boolean;
  width?: string;
  /** The whole screen on a phone. */
  full?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current?.close();
      }}
      style={{ width: `min(${width}, 94vw)` }}
      className={`nowheel fixed inset-0 m-auto max-h-[86vh] overflow-hidden rounded-2xl border border-line
                 bg-surface p-0 text-ink shadow-2xl shadow-black/50 backdrop:bg-black/60 ${
                   full ? "max-sm:h-dvh max-sm:max-h-none max-sm:!w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0" : ""
                 }`}
      data-block-dialog
    >
      <div className={`flex max-h-[86vh] flex-col ${full ? "max-sm:h-full max-sm:max-h-none" : ""}`}>
        <div className="flex items-start gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-medium text-ink">{title}</h2>
            {note ? <p className={`mt-0.5 text-xs leading-snug ${mutedNote ? "text-ink-muted" : "text-ink-faint"}`}>{note}</p> : null}
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t.generation.block.close}
            title={t.generation.block.close}
            className="flex size-7 shrink-0 items-center justify-center rounded-lg text-ink-faint
                       transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </dialog>
  );
}

/**
 * What something is, said when the pointer rests on it — at a size that reads.
 * The browser's own `title` takes a second to show and is tiny; this is for the
 * explanations the owner asked to have at hand.
 */
export function HoverTip({
  tip,
  side = "top",
  children,
}: {
  tip: ReactNode;
  side?: "top" | "right";
  children: ReactNode;
}) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-30 hidden w-max max-w-60 rounded-lg border border-line-strong
                    bg-canvas px-2.5 py-1.5 text-xs font-normal leading-snug text-ink shadow-xl
                    shadow-black/40 group-focus-within/tip:block group-hover/tip:block
                    ${side === "top" ? "bottom-full right-0 mb-1.5" : "left-full top-1/2 ml-2 -translate-y-1/2"}`}
      >
        {tip}
      </span>
    </span>
  );
}
