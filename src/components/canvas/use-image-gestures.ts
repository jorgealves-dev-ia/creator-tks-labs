"use client";

import { useReactFlow } from "@xyflow/react";
import { useCallback, useEffect, useRef, useState, type DragEvent, type RefObject } from "react";

import { prepareImages, refusalMessage } from "@/lib/assets/upload-client";
import type { UploadOrigin } from "@/lib/assets/upload-label";
import {
  cardTakes,
  occupant,
  oneAtATime,
  runGesture,
  usePhotoArrivals,
  type GestureScreen,
  type GestureStatus,
  type PhotoTarget,
  type UploadPreview,
} from "@/lib/canvas/image-gesture";
import { useCanvasStore } from "@/lib/canvas/store";
import { isPastedAddress } from "@/lib/canvas/pasted-address";
import { t } from "@/lib/i18n/pt-BR";

export type { GestureStatus, UploadPreview };

/**
 * Pasting (Ctrl+V) and dropping image files on the canvas — F1a,
 * docs/plano-produto-diz.md.
 *
 * Each image becomes an Input de Imagem, loose where the gesture happened and
 * without a wire — whoever pasted decides what it feeds. And each one travels
 * the SAME road as the «Enviar imagem» button: the same function, the same
 * Storage folder, the same thumbnail, the same registration, the same limits.
 * There is no second way in.
 *
 * This file LISTENS — clipboard, pointer, drag. What the gesture does once the
 * files are checked lives in `lib/canvas/image-gesture.ts`, where it can be
 * proved without a browser.
 *
 * ---------------------------------------------------------------------------
 * What is NOT taken, on purpose
 * ---------------------------------------------------------------------------
 *
 *   an image pasted INTO a text field — pasting in a field stays pasting text:
 *     the handler steps aside for anything editable, and for any open dialog;
 *   a LINK dragged from another tab — fetching a stranger's address would be a
 *     second road, and a server fetching third-party URLs. It gets a sentence
 *     instead of the browser navigating away from the canvas;
 *   the ADDRESS of an image, pasted — the same refusal, for the same reason,
 *     and since 01/10/2026 with its own sentence instead of silence;
 *   a drag that STARTED on this page — an image already in the app is not a
 *     file from outside, and must not become a copy of itself.
 */

const copy = t.generation.upload;

/** How long a finished message stays on screen before it clears itself. */
const MESSAGE_MS = 8000;

/** Anything a paste should go INTO instead of onto the canvas. */
function editableOf(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;

  if (target instanceof HTMLElement && target.isContentEditable) return target;

  return target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
}

/** The card whose Nome is being typed in: the only field an image goes through. */
function nameCardOf(field: Element | null): string | null {
  return field?.id.startsWith("product-name-") ? field.id.slice("product-name-".length) : null;
}

/**
 * THE one place that says which product card a picture is for — paste, drop and
 * the light all ask it: the card under the pointer; else the card whose Nome is
 * being typed in; else the only marked card, while it is on screen. Null is a
 * new card of Imagem, as always.
 */
function productTarget(
  wrapper: HTMLElement | null,
  point: { x: number; y: number } | null,
  field: Element | null = null,
): PhotoTarget | null {
  const under = point ? document.elementFromPoint(point.x, point.y) : null;
  const card = under?.closest(".react-flow__node-input-product");

  if (under && card) {
    const side = under.closest("[data-product-side]")?.getAttribute("data-product-side");

    return { nodeId: card.getAttribute("data-id")!, side: (side as PhotoTarget["side"]) ?? null, marked: false };
  }

  const named = nameCardOf(field);

  if (named) return { nodeId: named, side: null, marked: false };

  const selected = useCanvasStore.getState().nodes.filter((node) => node.selected);

  if (!wrapper || selected.length !== 1 || selected[0].type !== "input-product") return null;

  const view = wrapper.getBoundingClientRect();
  const box = wrapper.querySelector(`.react-flow__node[data-id="${selected[0].id}"]`)?.getBoundingClientRect();
  const seen = box && box.right > view.left && box.left < view.right && box.bottom > view.top && box.top < view.bottom;

  return seen ? { nodeId: selected[0].id, side: null, marked: true } : null;
}

export function useImageGestures(wrapperRef: RefObject<HTMLDivElement | null>) {
  const { screenToFlowPosition } = useReactFlow();
  const [status, setStatus] = useState<GestureStatus | null>(null);
  /** The pictures on screen while their files travel — drawn by the canvas, never part of the graph. */
  const [previews, setPreviews] = useState<UploadPreview[]>([]);

  /**
   * The last pointer position on the page, in screen coordinates — where a paste
   * lands when it is inside the canvas.
   *
   * Tracked on the DOCUMENT, in the capture phase, on move AND on press — and
   * never cleared by a "leave". Found in the live validation of 27/09: clicking
   * the canvas background starts React Flow's pan gesture, which fires a leave on
   * the wrapper, and a click-then-Ctrl+V (the most common way to paste) landed in
   * the centre instead of under the pointer. Whether the point is on the canvas
   * is asked at paste time, against the canvas' own rectangle.
   */
  const pointer = useRef<{ x: number; y: number } | null>(null);
  /**
   * False from the moment the window is left until the pointer moves again: the
   * point is still where a new card is born, but it no longer chooses a product
   * card — the person may be coming back by the keyboard.
   */
  const fresh = useRef(false);
  /** The element lit as the destination. */
  const lit = useRef<HTMLElement | null>(null);

  const light = useCallback(
    (target: PhotoTarget | null) => {
      if (lit.current) Object.assign(lit.current.style, { outline: "", boxShadow: "" });

      const node = target && wrapperRef.current?.querySelector(`.react-flow__node[data-id="${target.nodeId}"]`);

      lit.current = node
        ? node.querySelector<HTMLElement>(target.side ? `[data-product-side="${target.side}"] button` : ":scope > div")
        : null;

      // Outline AND tint: a marked card already has a purple border of its own. The tint is an inset
      // shadow, so the card keeps its solid background.
      if (lit.current) {
        Object.assign(lit.current.style, {
          outline: "2px solid var(--color-accent)",
          boxShadow: "inset 0 0 0 999px var(--color-accent-soft)",
        });
      }
    },
    [wrapperRef],
  );
  /** One gesture at a time: a second one while the first is still sending is refused in words. */
  const sending = useRef(false);
  /** Set by a drag that began on this page, so its drop is never taken for a file from outside. */
  const internalDrag = useRef(false);

  useEffect(() => {
    // A message that offers «Tentar de novo» waits for an answer: clearing it
    // by itself would take the offer away while someone was reading it.
    if (!status || status.tone === "busy" || status.retry) return;

    const timer = setTimeout(() => setStatus(null), MESSAGE_MS);

    return () => clearTimeout(timer);
  }, [status]);

  /**
   * The gesture itself: check everything, then show, send and place.
   *
   * The point on the canvas is fixed at the moment of the gesture — converted
   * to canvas coordinates BEFORE the upload, so panning while it sends does not
   * move where the cards land. So is the moment that names a pasted image.
   */
  const place = useCallback(
    (files: File[], origin: UploadOrigin, at: { x: number; y: number }, target: PhotoTarget | null) => {
      const screen: GestureScreen = { busy: sending, showStatus: setStatus, showPreviews: setPreviews };
      const moment = new Date();
      const position = screenToFlowPosition(at);
      // Read before anything is waited for: what these say is what was on screen at the gesture.
      const workflowId = useCanvasStore.getState().workflowId;
      const aimed = target && { ...target, held: occupant(target) };

      return oneAtATime(screen, async () => {
        let taken = files;

        // Cut BEFORE the upload: what a card has no room for is never sent.
        if (aimed) {
          const takes = cardTakes(aimed);

          if ("refuse" in takes) {
            setStatus({ tone: "refused", text: takes.refuse });
            return;
          }

          taken = files.slice(0, takes.take);
        }

        const prepared = await prepareImages(taken);

        if (!prepared.ok) {
          const text = refusalMessage(prepared);

          if (text) setStatus({ tone: "refused", text });

          return;
        }

        const leftOut = files.length - taken.length;

        await runGesture(
          { images: prepared.images, origin, moment, workflowId, position, target: aimed, leftOut },
          screen,
        );
      });
    },
    [screenToFlowPosition],
  );

  // Files pasted in a card's window come in here. Busy, the window keeps them; free, it ends first and
  // only then does the card say how much room it has.
  useEffect(() => {
    usePhotoArrivals.setState({
      intake: (files, target, picker) => {
        if (sending.current) return false;

        // A place for one picture: the pasted one takes it, and what was picked is left.
        (target.side ? picker.close : picker.confirm)();
        void place(files, "colar", { x: 0, y: 0 }, target);

        return true;
      },
    });

    return () => usePhotoArrivals.setState({ intake: null });
  }, [place]);

  const dismiss = useCallback(() => setStatus(null), []);

  // ── Paste ────────────────────────────────────────────────────────────────
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const field = editableOf(event.target) ?? editableOf(document.activeElement);

      // Only a picture, pasted in a product's Nome, leaves a field: with text beside it, the text wins.
      if (field && (!nameCardOf(field) || !event.clipboardData?.files.length || event.clipboardData.getData("text/plain"))) {
        return;
      }

      // A modal owns the keyboard while it is open — the picker, the character
      // editor, a scene dialog. A paste there is not a paste on the canvas.
      // Prevented: the card's window took this paste, and may be closing right now.
      if (event.defaultPrevented || document.querySelector("dialog[open]")) return;

      const files = Array.from(event.clipboardData?.files ?? []);

      if (files.length === 0) {
        // «Copiar endereço da imagem» instead of «Copiar imagem»: a line of text
        // where a picture was meant. The canvas does not fetch it — that would
        // be a second road in — but it no longer answers with silence.
        if (isPastedAddress(event.clipboardData?.getData("text/plain") ?? "")) {
          setStatus({ tone: "refused", text: copy.pastedAddress });
        }

        return;
      }

      event.preventDefault();

      // Under the pointer when it is over the canvas; otherwise the centre of
      // what is on screen.
      const box = wrapperRef.current?.getBoundingClientRect();
      const p = pointer.current;
      const onCanvas = box && p && p.x >= box.left && p.x <= box.right && p.y >= box.top && p.y <= box.bottom;
      const at = onCanvas
        ? p
        : box
          ? { x: box.left + box.width / 2, y: box.top + box.height / 2 }
          : { x: 0, y: 0 };

      const target = productTarget(wrapperRef.current, fresh.current ? p : null, field);

      void place(files, "colar", at, target);
    }

    /** What Ctrl (or ⌘) held down shows: where a paste would go right now. */
    function lightPaste() {
      const field = editableOf(document.activeElement);
      const closed = document.querySelector("dialog[open]") || (field && !nameCardOf(field));

      light(closed ? null : productTarget(wrapperRef.current, fresh.current ? pointer.current : null, field));
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Control" || event.key === "Meta") lightPaste();
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.key === "Control" || event.key === "Meta") light(null);
    }

    function onBlur() {
      fresh.current = false;
      light(null);
    }

    function onDragOver(event: globalThis.DragEvent) {
      if (internalDrag.current || !event.dataTransfer?.types.includes("Files")) return;

      const inside = wrapperRef.current?.contains(event.target as globalThis.Node);
      const at = { x: event.clientX, y: event.clientY };

      light(inside ? productTarget(wrapperRef.current, at) : null);
    }

    function onDragLeave(event: globalThis.DragEvent) {
      if (!event.relatedTarget) light(null);
    }

    function onDropped() {
      light(null);
    }

    function onPointer(event: PointerEvent) {
      pointer.current = { x: event.clientX, y: event.clientY };
      fresh.current = true;

      if (event.ctrlKey || event.metaKey) lightPaste();
      else if (lit.current) light(null);
    }

    function onDragStart() {
      internalDrag.current = true;
    }

    function onDragEnd() {
      internalDrag.current = false;
    }

    document.addEventListener("paste", onPaste);
    document.addEventListener("pointermove", onPointer, true);
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("dragend", onDragEnd);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("dragover", onDragOver);
    document.addEventListener("dragleave", onDragLeave);
    document.addEventListener("drop", onDropped, true);
    window.addEventListener("blur", onBlur);

    return () => {
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("pointermove", onPointer, true);
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("dragend", onDragEnd);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("dragover", onDragOver);
      document.removeEventListener("dragleave", onDragLeave);
      document.removeEventListener("drop", onDropped, true);
      window.removeEventListener("blur", onBlur);
    };
  }, [light, place, wrapperRef]);

  // ── Drag from outside ────────────────────────────────────────────────────
  /** True when this drag is one the canvas takes: a file, or a link to refuse in words. */
  const acceptsDrag = useCallback((event: DragEvent) => {
    if (internalDrag.current) return false;

    const types = event.dataTransfer.types;

    return types.includes("Files") || types.includes("text/uri-list");
  }, []);

  /** Handles the drop when it is a file or a link; returns false to leave it to the caller. */
  const handleFileDrop = useCallback(
    (event: DragEvent): boolean => {
      if (!acceptsDrag(event)) return false;

      event.preventDefault();

      const files = Array.from(event.dataTransfer.files);

      if (files.length > 0) {
        const at = { x: event.clientX, y: event.clientY };

        void place(files, "soltar", at, productTarget(wrapperRef.current, at));
      } else {
        setStatus({ tone: "refused", text: copy.link });
      }

      return true;
    },
    [acceptsDrag, place, wrapperRef],
  );

  return { status, dismiss, previews, acceptsDrag, handleFileDrop };
}
