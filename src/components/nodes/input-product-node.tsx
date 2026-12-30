"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type ClipboardEvent } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";

import { ToolButton, useFrameNode } from "@/components/nodes/block-parts";
import { NodeHeader } from "@/components/nodes/node-header";
import { useInputPicture } from "@/components/nodes/use-input-picture";
import { DownloadButton } from "@/components/nodes/download-button";
import { useProductReadingCatalog } from "@/components/nodes/use-product-reading-catalog";
import { ModelPicker } from "@/components/nodes/model-picker";
import {
  addPhotos,
  cardRoom,
  MAX_PHOTOS,
  placePhoto,
  PRODUCT_SIDES,
  readProductPhotos,
  sideOfPhoto,
  removePhoto,
  unmarkedPhotos,
  type ProductPhotos,
  type ProductSide,
  type ProductSides,
} from "@/lib/canvas/product-sides";
import { bringShopProduct, claimShopProduct, openShop, useShop } from "@/lib/affiliate/window-store";
import { usePhotoArrivals } from "@/lib/canvas/image-gesture";
import { useReferencePicker } from "@/lib/canvas/reference-picker-store";
import { useCanvasStore } from "@/lib/canvas/store";
import { t } from "@/lib/i18n/pt-BR";
import {
  findAudienceTerms,
  removeAudienceTerm,
  type AudienceMatch,
} from "@/lib/product-reading/audience-terms";
import {
  refreshReadingCatalog,
  type ReadingCatalogStatus,
} from "@/lib/product-reading/catalog-store";
import { readingGate, readingModelFor, type ReadingGate } from "@/lib/product-reading/gate";
import { productContext } from "@/lib/product-reading/product-context";
import { PRODUCT_DESCRIPTION_MAX, PRODUCT_NAME_MAX } from "@/lib/product-reading/limits";
import {
  checkLostReading,
  claimParkedReading,
  isWaiting,
  readProductCard,
  useProductReadings,
  type CardReading,
} from "@/lib/product-reading/read-card";
import { useBalance } from "@/lib/sparks/balance-store";

/**
 * "Input de Produto" — a name, up to five photos, and what the product IS.
 *
 * This is the product editor that used to be a dialog behind a sidebar list,
 * moved onto the canvas whole. Nothing was simplified on the way: the same
 * fields, the same ceiling. What changed is that it is no longer a
 * *registration* — there is no Arsenal row to create before you can use it, no
 * name to invent for a thing you will use once, and no list that outlives the
 * campaign. A product is rotativo, so it lives where the work is.
 *
 * Its photos arrive at a generating block **as a unit**, which is the whole
 * reason a product is one card instead of five loose images: the compiler says
 * "these are one object photographed from several angles" once, and insists on
 * fidelity once, instead of describing five products.
 *
 * ---------------------------------------------------------------------------
 * The product says what it is — Frente 1, F1 (02/10/2026)
 * ---------------------------------------------------------------------------
 *
 * A name is not a photo, and a photo is not a description: the model that draws
 * received a blouse and drew a dress (07/09). So the card now carries the
 * product's own words, and they arrive by three doors that never undo one
 * another — the keyboard, a pasted page, and «Ler a foto · N ⚡», which reads the
 * first photo and writes **only into what is empty** (invariant 11).
 *
 * The old «Instrução» IS the Descrição (owner's answer 9.1): the same key in the
 * card's data, a bigger box, a higher ceiling. A card made before today opens
 * with its text where it was, under the new name.
 *
 * The button is a gate that spends, so its anatomy follows the generating
 * block's: the button, and under it what it costs and what the wallet has —
 * said BEFORE the click. Everything it decides is decided by `readingGate`, a
 * pure function; this file only draws the answer.
 */

const copy = t.inputs.product;

export type InputProductNodeData = {
  nome?: string;
  /** Its photos, in the order they will be numbered. */
  assetIds?: string[];
  /** Which photo is the front, the back and the side. Every one optional (E5b). */
  sides?: ProductSides;
  /**
   * The Descrição. The key is the one the «Instrução» always had: renaming it
   * would have emptied every card made before 02/10/2026.
   */
  instrucao?: string;
  /** The TikTok Shop product the card was filled with (P1b). */
  shopProductId?: string;
  shopName?: string;
  /** The listing's photo, to tell it from one the person puts in its place. */
  shopAssetId?: string;
  /**
   * The reading model the card's selector was last put on. Absent means "the
   * product list's default", whatever the catalogue says that is today.
   */
  modelId?: string;
  /** The reading that wrote the Descrição, when one did — `extractions.id`. */
  readingId?: string;
};

export type InputProductNodeType = Node<InputProductNodeData, "input-product">;

export function InputProductNode({ id, data, selected }: NodeProps<InputProductNodeType>) {
  const updateNodeData = useCanvasStore((state) => state.updateNodeData);

  const nome = data.nome ?? "";
  const photos = readProductPhotos(data);
  const { assetIds } = photos;
  const descricao = data.instrucao ?? "";
  const { status } = productContext(nome, descricao);
  const firstSide = assetIds.length ? sideOfPhoto(photos.sides, assetIds[0]) : null;

  /**
   * The guard, at the source.
   *
   * How much room the *tightest* block this card feeds has left. Null when it
   * feeds none, and then only the five-photo ceiling applies. A sixth photo that
   * would not fit is refused here, with the reason visible, rather than
   * discovered as a smaller strip or an API refusal after the money is at risk
   * — the same rule as every other ceiling in this product: said before.
   */
  const freeInBlocks = useCanvasStore((state) => state.freeForInput(id));

  // ── The reading ──────────────────────────────────────────────────────────
  const { providers, status: catalogStatus } = useProductReadingCatalog();
  const balance = useBalance((state) => state.sparks);
  const reading = useProductReadings((state) => state.byCard[id]);

  // The selector's model: the one this card remembers, while it can still be
  // chosen; otherwise the product list's default — never Sonnet (answer 9.4).
  const model = readingModelFor(providers, data.modelId);

  // Waiting for an answer about a click: the reading itself, or whether it was
  // made. The photos stay as they are for as long as that lasts — the text that
  // arrives is about the photo that was first when the click happened.
  const waiting = isWaiting(reading);
  const isReading = reading?.phase === "reading";

  const gate = readingGate({
    lendo: waiting,
    fotos: assetIds.length,
    nome,
    descricao,
    modelo: model,
    saldo: balance,
  });

  // A reading that arrived while this card was off the canvas — another project
  // was open — is taken now. Nothing is asked of the server: it was already paid.
  useEffect(() => {
    claimParkedReading(id);
  }, [id]);

  // ── The audience warning ─────────────────────────────────────────────────
  // Deterministic, no call, 0 ⚡: a closed list read against what is in the two
  // fields, wherever the text came from.
  const nameTerms = useMemo(() => findAudienceTerms(nome), [nome]);
  const descriptionTerms = useMemo(() => findAudienceTerms(descricao), [descricao]);

  /**
   * One click removes one term. Never silently, never more than was clicked.
   *
   * Read fresh, and checked: the chip was drawn from the text of some render,
   * and the removal is by position. If what is at that position is no longer
   * what the chip says, the click does nothing.
   */
  function removeTerm(field: "nome" | "instrucao", match: AudienceMatch) {
    const node = useCanvasStore.getState().nodes.find((entry) => entry.id === id);
    const value = node?.data[field];
    const current = typeof value === "string" ? value : "";

    if (current.slice(match.start, match.end) !== match.text) return;

    updateNodeData(id, { [field]: removeAudienceTerm(current, match) });
  }

  // ── The description's ceiling, said out loud ─────────────────────────────
  // `maxLength` cuts a paste that does not fit, and says nothing. A marketplace
  // page is one of the three doors into this field, and it is longer than the
  // ceiling more often than not — so the cut is counted and shown.
  const [pasteCut, setPasteCut] = useState<number | null>(null);

  function handleDescriptionPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const field = event.currentTarget;
    // What the field will hold: a textarea keeps line breaks as one character.
    const pasted = event.clipboardData.getData("text").replace(/\r\n?/g, "\n");
    const kept = field.value.length - (field.selectionEnd - field.selectionStart);
    const overflow = kept + pasted.length - PRODUCT_DESCRIPTION_MAX;

    setPasteCut(overflow > 0 ? overflow : null);
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    // The note is about the paste, so the paste's own change keeps it; any
    // other edit clears it. Asked of the event itself rather than remembered in
    // a flag: a paste into a field that is already full changes nothing, fires
    // no change — and a flag would then swallow the next real edit.
    const native = event.nativeEvent;
    const fromPaste = "inputType" in native && native.inputType === "insertFromPaste";

    if (!fromPaste) setPasteCut(null);

    updateNodeData(id, { instrucao: event.target.value });
  }

  // ── The «?»: the description, opened inside the card ─────────────────────
  // Closed by default (T1d). A click opens the field here, and the screen frames
  // the whole card when it no longer fits — the Ajustes rule of T1c.
  const [editing, setEditing] = useState(false);
  const frameNode = useFrameNode(id);

  function toggleDescription() {
    if (!editing) frameNode();
    setEditing(!editing);
  }

  // ── The photos ───────────────────────────────────────────────────────────
  /** The photo being told which side it shows — one of «Outras fotos». */
  const [marking, setMarking] = useState<string | null>(null);
  /** A photo just pasted with no place: its question is already open, and optional. */
  const pasted = usePhotoArrivals((state) => (state.pasted?.nodeId === id ? state.pasted.assetId : null));
  const asked = pasted ?? marking;
  /** A photo on its way here: reading now would read the card without it. */
  const travel = useShop((state) => state.travels[id]);
  const bringing = travel !== undefined && !travel.failure;
  // Gone once the card has a photo of its own: trying again would replace it.
  const failure = data.shopProductId === undefined && assetIds.length > 0 ? undefined : travel?.failure;
  const receiving = usePhotoArrivals((state) => state.travelling === id);
  const travelling = receiving || bringing;

  // ── The product from the shop ────────────────────────────────────────────
  // The product arrived while this card was off the canvas.
  useEffect(() => {
    claimShopProduct(id);
  }, [id]);
  const shopOn = useShop((state) => state.enabled);
  const fromShop = data.shopProductId !== undefined;
  const others = unmarkedPhotos(photos);
  // The listing's photo, alone and with no side yet: shown at a side's size, above the places.
  const listing = fromShop && others.length === 1 && assetIds.length === 1 && others[0] === data.shopAssetId;
  const empty = !nome && !assetIds.length && !descricao && !fromShop;
  const findProduct = () => openShop((pick) => void bringShopProduct(id, pick));

  function mark(assetId: string | null) {
    if (pasted !== null) usePhotoArrivals.setState({ pasted: null });
    setMarking(assetId);
  }

  const atCeiling = assetIds.length >= MAX_PHOTOS;
  const blockIsFull = freeInBlocks !== null && freeInBlocks < 1;
  const canAdd = cardRoom(assetIds.length, freeInBlocks) > 0 && !waiting && !bringing;
  // The shop's photo takes the place of the card's: only a card with none asks the block for a place.
  const noShopRoom = assetIds.length === 0 && blockIsFull;
  const saidAbove = noShopRoom && shopOn && (empty || fromShop || Boolean(travel));

  /** Read fresh: the modal outlives the render that opened it. */
  function currentPhotos(): ProductPhotos {
    const node = useCanvasStore.getState().nodes.find((entry) => entry.id === id);

    return readProductPhotos(node?.data ?? {});
  }

  function openPicker() {
    useReferencePicker.getState().open({
      key: `${id}-${assetIds.length}`,
      scope: "produto",
      // Whichever runs out first: this card's own five, or the room left in the
      // block it feeds.
      remaining: cardRoom(assetIds.length, freeInBlocks),
      limit: MAX_PHOTOS,
      pasteTo: { nodeId: id, side: null, marked: false },
      onConfirm: (picked) => {
        const current = currentPhotos();
        const next = addPhotos(
          current,
          picked.map((image) => image.assetId),
          MAX_PHOTOS,
        );

        if (next.assetIds.length > current.assetIds.length) updateNodeData(id, next);
      },
    });
  }

  /** One photo for one side: a new one, or one already in the card. */
  function openSidePicker(side: ProductSide) {
    useReferencePicker.getState().open({
      key: `${id}-${side}`,
      scope: "produto",
      remaining: 1,
      limit: 1,
      pasteTo: { nodeId: id, side, marked: false },
      onConfirm: (picked) => {
        const image = picked[0];

        if (!image) return;

        const next = placePhoto(currentPhotos(), side, image.assetId);

        if (next.assetIds.length <= MAX_PHOTOS) updateNodeData(id, next);
      },
    });
  }

  function removeFromCard(assetId: string) {
    mark(null);
    updateNodeData(id, removePhoto(currentPhotos(), assetId));
  }

  const addHint = waiting
    ? copy.photosLocked
    : atCeiling
      ? copy.full
      : blockIsFull
        ? copy.blockFull
        : null;

  const audienceCount = nameTerms.length + descriptionTerms.length;

  return (
    <div
      className={`group/node w-80 rounded-xl border bg-surface-raised shadow-lg shadow-black/30
                  transition-colors ${selected ? "border-accent" : "border-line"}`}
    >
      <NodeHeader
        nodeId={id}
        kind="input-product"
        title={nome.trim() === "" ? copy.title : nome}
        removeHint={copy.remove}
      />

      <div className="p-3">
        {/* ── The name, and the «?» beside it ─────────────────────────────────
            T1d (16/12/2026): the name stays typed in place; the description
            lives behind the «?» — hover shows it, a click opens the field here,
            in the card. The audience warning is a dot on the «?». */}
        <div className="relative flex items-center gap-1.5">
          <input
            id={`product-name-${id}`}
            type="text"
            value={nome}
            maxLength={PRODUCT_NAME_MAX}
            disabled={isReading || bringing}
            aria-label={copy.nameLabel}
            placeholder={copy.namePlaceholder}
            onChange={(event) => updateNodeData(id, { nome: event.target.value })}
            className={`${FIELD_CLASS} min-w-0 flex-1`}
          />

          <div className="group/hint">
            <button
              type="button"
              onClick={toggleDescription}
              aria-expanded={editing}
              aria-label={editing ? copy.hint.close : copy.hint.open}
              data-description-hint={audienceCount > 0 ? "aviso" : descricao.trim() === "" ? "vazia" : "escrita"}
              className={`nodrag relative flex size-6 shrink-0 items-center justify-center rounded-full
                          border text-[13px] font-semibold transition-colors ${
                            editing
                              ? "border-accent bg-accent-soft text-ink"
                              : descricao.trim() === ""
                                ? "border-dashed border-line text-ink-faint hover:border-line-strong hover:text-ink"
                                : "border-line text-ink-muted hover:border-line-strong hover:text-ink"
                          }`}
            >
              ?
              {audienceCount > 0 ? (
                <span
                  data-audience-dot
                  title={copy.audience.dot}
                  className="absolute -right-0.5 -top-0.5 size-2 rounded-full border border-surface-raised bg-warning"
                />
              ) : null}
            </button>

            {/* The preview — only while the field is closed: open, the field
                itself is the preview. Inside the card's own width, so it never
                sits under a neighbouring node. */}
            {editing ? null : (
              <div
                role="tooltip"
                data-description-preview
                className="pointer-events-none absolute right-0 top-full z-20 mt-1 hidden w-full
                           rounded-lg border border-line bg-surface p-2 shadow-lg shadow-black/40
                           group-hover/hint:block"
              >
                <p className="mb-1 text-xs font-medium text-ink-muted">{copy.descriptionLabel}</p>
                {descricao.trim() === "" ? (
                  <p className="text-[13px] leading-relaxed text-ink-faint">{copy.hint.empty}</p>
                ) : (
                  <p className="line-clamp-[8] whitespace-pre-line text-[13px] leading-relaxed text-ink">
                    {descricao}
                  </p>
                )}
                {audienceCount > 0 ? (
                  <p className="mt-1.5 text-xs leading-relaxed text-warning">{copy.audience.title}</p>
                ) : null}
                <p className="mt-1.5 text-xs text-ink-faint">
                  {descricao.trim() === "" ? copy.hint.emptyHint : copy.hint.editHint}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] leading-relaxed text-ink-muted" data-product-context={status}>
          <span>{copy.context[status]}</span>
          {!editing && audienceCount > 0 ? (
            <button type="button" onClick={toggleDescription} className="nodrag text-warning hover:underline">
              {copy.reviewTerms} ({audienceCount})
            </button>
          ) : null}
        </div>

        {/* ── The shop (P1b) ──────────────────────────────────────────────── */}
        {bringing || failure || fromShop ? (
          <div className="mt-2 rounded-lg border border-line bg-surface px-2 py-1" data-product-shop>
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-xs text-ink-muted">{copy.shop.from(data.shopName ?? "")}</p>
              {fromShop && shopOn && !noShopRoom ? (
                <button
                  type="button"
                  disabled={waiting || travelling}
                  onClick={findProduct}
                  className="nodrag min-h-8 shrink-0 text-xs text-ink-muted underline underline-offset-2 disabled:opacity-40 max-sm:min-h-11"
                >
                  {copy.shop.change}
                </button>
              ) : null}
            </div>
            {noShopRoom && shopOn && !bringing ? (
              <p className="pb-1 text-xs leading-relaxed text-warning">{copy.blockFull}</p>
            ) : bringing ? (
              <p role="status" className="pb-1 text-xs text-ink-muted">{copy.shop.bringing}</p>
            ) : travel && failure ? (
              <>
                <p role="alert" className="text-xs leading-relaxed text-warning">
                  {copy.shop.failures[failure as keyof typeof copy.shop.failures] ??
                    t.tiktokAccounts.refusals[failure as keyof typeof t.tiktokAccounts.refusals]}
                </p>
                <div className="flex flex-wrap gap-x-3">
                  <button
                    type="button"
                    disabled={waiting}
                    onClick={failure === "expired" ? findProduct : () => void bringShopProduct(id, travel.pick)}
                    className="nodrag min-h-8 text-xs text-accent max-sm:min-h-11"
                  >
                    {failure === "expired" ? copy.shop.again : copy.shop.retry}
                  </button>
                  {failure === "expired" ? null : (
                    <button type="button" disabled={waiting} onClick={findProduct} className="nodrag min-h-8 text-xs text-accent max-sm:min-h-11">
                      {copy.shop.other}
                    </button>
                  )}
                </div>
              </>
            ) : null}
          </div>
        ) : empty && shopOn && noShopRoom ? (
          <p className="mt-2 text-xs leading-relaxed text-warning">{copy.blockFull}</p>
        ) : empty && shopOn ? (
          <button
            type="button"
            onClick={findProduct}
            className="nodrag mt-2 min-h-9 w-full rounded-md bg-accent text-[13px] font-medium text-white max-sm:min-h-11"
          >
            {copy.shop.find}
          </button>
        ) : null}

        {editing ? (
          <div className="mt-2" data-description-editor>
            <div className="mb-1 flex items-baseline justify-between">
              <label
                htmlFor={`product-description-${id}`}
                className="text-[13px] font-medium text-ink-muted"
              >
                {copy.descriptionLabel}
              </label>
              <ToolButton label={copy.hint.closeButton} onClick={toggleDescription} />
            </div>
            {/* `nowheel` beside `nodrag`: without it, scrolling a long description
                zooms the canvas — defect (a) of 07/09, which the scene dialog had. */}
            <textarea
              id={`product-description-${id}`}
              value={descricao}
              rows={5}
              maxLength={PRODUCT_DESCRIPTION_MAX}
              disabled={isReading || bringing}
              placeholder={copy.descriptionPlaceholder}
              onPaste={handleDescriptionPaste}
              onChange={handleDescriptionChange}
              className={`${FIELD_CLASS} nowheel block resize-none leading-relaxed`}
            />
            {/* The budget, under the box — quiet until the last tenth, which is the
                only stretch where knowing it changes what you write. */}
            <p
              aria-hidden
              className={`mt-1 text-right text-xs tabular-nums ${
                descricao.length > PRODUCT_DESCRIPTION_MAX * 0.9 ? "text-warning" : "text-ink-faint"
              }`}
            >
              {copy.descriptionCount(descricao.length, PRODUCT_DESCRIPTION_MAX)}
            </p>
            {pasteCut !== null ? (
              <p className="mt-1 text-xs leading-relaxed text-warning">
                {copy.descriptionCut(pasteCut)}
              </p>
            ) : null}

            {audienceCount > 0 ? (
              <div
                data-audience-warning
                className="mt-2 rounded-lg border border-warning/40 bg-warning/10 px-2 py-1.5"
              >
                <p className="text-[13px] font-medium leading-tight text-warning">
                  {copy.audience.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {copy.audience.hint}
                </p>
                <AudienceTerms
                  label={copy.audience.inName}
                  field="nome"
                  terms={nameTerms}
                  disabled={isReading}
                  onRemove={(match) => removeTerm("nome", match)}
                />
                <AudienceTerms
                  label={copy.audience.inDescription}
                  field="descricao"
                  terms={descriptionTerms}
                  disabled={isReading}
                  onRemove={(match) => removeTerm("instrucao", match)}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {/* ── The photos: Frente, Costas, Lado at sight ─────────────────────── */}
        <div className="mb-1 mt-3 flex items-baseline justify-between">
          <span className="text-[13px] font-medium text-ink-muted" title={copy.photosHint}>
            {copy.photosLabel}
          </span>
          <span className="text-xs text-ink-faint">
            {assetIds.length} {copy.photosOf} {MAX_PHOTOS}
          </span>
        </div>

        <div className="flex flex-col">
        {/* Three places with a name, and none of them asked for: the back is the
            one that changes what can be drawn, because nobody can copy what was
            never shown. */}
        <div className="grid grid-cols-3 gap-1.5">
          {PRODUCT_SIDES.map((side) => {
            const assetId = photos.sides[side];
            const label = copy.sides[side];

            return (
              <div key={side} className="text-center" data-product-side={side}>
                <div className="group/photo group/pic relative">
                  <button
                    type="button"
                    disabled={waiting || (!assetId && !canAdd)}
                    onClick={() => openSidePicker(side)}
                    title={
                      assetId
                        ? waiting
                          ? copy.photosLocked
                          : copy.sideReplace(label)
                        : (addHint ?? copy.sideAdd(label))
                    }
                    aria-label={assetId ? copy.sideReplace(label) : copy.sideAdd(label)}
                    className={`nodrag flex aspect-square w-full items-center justify-center
                               overflow-hidden rounded-md border bg-canvas text-ink-faint
                               transition-colors hover:border-line-strong hover:text-ink
                               disabled:cursor-not-allowed ${
                                 assetId ? "border-line" : "border-dashed border-line disabled:opacity-40"
                               }`}
                  >
                    {assetId ? <ProductPicture assetId={assetId} /> : <PlusGlyph />}
                  </button>

                  {assetId ? (
                    <>
                      <RemovePhotoButton locked={waiting} onRemove={() => removeFromCard(assetId)} />
                      <DownloadButton assetId={assetId} variant="mini" className="-bottom-1 -right-1" />
                    </>
                  ) : null}
                </div>
                <span className="mt-0.5 block text-xs text-ink-faint">{label}</span>
              </div>
            );
          })}
        </div>

        {/* The other photos, and the «+» — one quiet row. */}
        <div
          className={listing ? "-order-1 mb-1.5 grid grid-cols-3 items-center gap-x-1.5" : "mt-1.5 flex flex-wrap items-center gap-1.5"}
          data-product-others
        >
          {others.length > 0 && !listing ? (
            <span className="text-xs text-ink-faint">{copy.otherPhotos}</span>
          ) : null}
          {others.map((assetId) => (
            <div key={assetId} className="group/photo group/pic relative">
              <button
                type="button"
                disabled={waiting}
                onClick={() => mark(asked === assetId ? null : assetId)}
                title={waiting ? copy.photosLocked : copy.otherPhotoHint}
                aria-label={copy.otherPhotoHint}
                aria-expanded={asked === assetId}
                className={`nodrag block ${listing ? "aspect-square w-full" : "size-9"} overflow-hidden rounded-md border bg-canvas
                           transition-colors hover:border-line-strong disabled:cursor-not-allowed ${
                             asked === assetId ? "border-accent" : "border-line"
                           }`}
              >
                <ProductPicture assetId={assetId} />
              </button>

              <RemovePhotoButton locked={waiting} onRemove={() => removeFromCard(assetId)} />
              <DownloadButton assetId={assetId} variant="mini" className="-bottom-1 -right-1" />
            </div>
          ))}

          <button
            type="button"
            disabled={!canAdd}
            onClick={openPicker}
            title={addHint ?? copy.addPhoto}
            aria-label={copy.addPhoto}
            className="nodrag flex size-9 shrink-0 items-center justify-center rounded-md border
                       border-dashed border-line text-ink-faint transition-colors
                       hover:border-line-strong hover:text-ink
                       disabled:cursor-not-allowed disabled:opacity-40"
          >
            <PlusGlyph />
          </button>
          {listing ? (
            <span className="col-start-1 mt-0.5 text-center text-xs text-ink-faint">{copy.shop.listingPhoto}</span>
          ) : null}
        </div>
        </div>

        {receiving ? (
          <p role="status" className="mt-1 text-xs leading-relaxed text-ink-muted" data-receiving>
            {copy.receiving}
          </p>
        ) : null}

        {asked !== null && others.includes(asked) && !waiting ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-1" data-product-marking>
            <span className={`text-xs text-ink-faint ${asked === pasted ? "max-sm:w-full" : ""}`}>
              {asked === pasted ? copy.pastedMark : copy.markAs}
            </span>
            {PRODUCT_SIDES.map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => {
                  updateNodeData(id, placePhoto(currentPhotos(), side, asked));
                  mark(null);
                }}
                className="nodrag rounded-full border border-line px-2 py-0.5 text-xs text-ink-muted
                           transition-colors hover:border-accent hover:text-ink max-sm:min-h-11 max-sm:px-3"
              >
                {copy.sides[side]}
              </button>
            ))}
          </div>
        ) : null}

        {/* The refusal, in words, exactly where the click would have been — and
            otherwise the cost of the wire, in the unit the generating block
            counts in, said before the wire is drawn. */}
        <p
          className={`mt-1 text-xs leading-relaxed ${
            atCeiling || blockIsFull ? "text-warning" : "text-ink-faint"
          }`}
        >
          {saidAbove
            ? null
            : atCeiling
            ? copy.full
            : blockIsFull
              ? copy.blockFull
              : assetIds.length === 0
                ? bringing
                  ? null
                  : copy.emptyHint
                : `${copy.occupies} ${assetIds.length} ${
                    assetIds.length === 1 ? copy.referenceSingular : copy.referencePlural
                  }.`}
        </p>

        {assetIds.length > 1 && status !== "both" ? (
          <p className="mt-1 text-[11px] leading-relaxed text-ink-muted" data-reading-source>
            {firstSide ? copy.readSide(copy.sides[firstSide]) : copy.readOther}
          </p>
        ) : null}

        {/* ── «Ler a foto · 4 ⚡» e o modelo, one quiet line ────────────────
            The price is ON the button because it is the number R1 asks to be
            compared before the click: if it does not say what was expected,
            the click does not happen. Off, it still says the price — and why
            it is off goes in its tooltip, or in words under it when the
            person has something to do about it. */}
        <div
          className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-2"
          data-reading-line
        >
          <span title={gateHint(gate, assetIds.length, reading?.phase === "lost")} className="shrink-0">
            <button
              type="button"
              disabled={!gate.pode || travelling}
              data-reading-gate={gate.pode ? "pode" : gate.motivo}
              onClick={() => void readProductCard({ nodeId: id, model })}
              className="nodrag rounded-md px-1.5 py-0.5 text-[13px] font-medium text-accent
                         transition-colors hover:bg-accent-soft disabled:cursor-not-allowed
                         disabled:bg-transparent disabled:text-ink-faint"
            >
              {isReading ? copy.reading.buttonReading : copy.reading.button(gate.preco)}
            </button>
          </span>
          {/* O modelo, no desenho padrão dos blocos (T1j, 18/12/2026): um botão
              com o nome, que abre a janela por fornecedor com o preço de cada um. */}
          <span className="nodrag min-w-0">
            <ModelPicker
              label={copy.reading.modelLabel}
              title={copy.reading.modelLabel}
              note={copy.reading.modelNote}
              providers={providers}
              model={model}
              disabled={waiting}
              priceOf={(entry) => `${entry.sparks} ⚡`}
              onModel={(next) => updateNodeData(id, { modelId: next })}
            />
          </span>
        </div>

        <GateLine
          gate={gate}
          balance={balance}
          lost={reading?.phase === "lost"}
          catalogStatus={catalogStatus}
        />

        <Outcome nodeId={id} state={reading} balance={balance} />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        title={copy.outputHandle}
        className="!size-2.5 !border-2 !border-canvas !bg-accent"
      />
    </div>
  );
}

/**
 * Why the reading button is as it is, for its tooltip: what the click will
 * write when it can be clicked, the reason in one sentence when it cannot.
 */
function gateHint(gate: ReadingGate, photos: number, lost: boolean): string {
  const reading = copy.reading;

  if (gate.pode) {
    const fill =
      gate.plano.nome && gate.plano.descricao
        ? reading.willFillBoth
        : gate.plano.descricao
          ? reading.willFillDescription
          : reading.willFillName;

    return photos > 1 ? `${fill} ${reading.firstPhoto}` : fill;
  }

  switch (gate.motivo) {
    case "lendo":
      return lost ? reading.offLost : reading.offReading;
    case "sem_foto":
      return reading.offNoPhoto;
    case "sem_saldo":
      return reading.offNoBalance(gate.faltam ?? 0);
    case "sem_modelo":
      return reading.catalogNone;
    default:
      return reading.offNothingBlank;
  }
}

/**
 * What the button says about itself, BEFORE the click, under the quiet line:
 * the balance when it can be clicked, and — only when the person has something
 * to do about it — the reason it cannot. The rest of the reasons live in the
 * button's tooltip (`gateHint`), so a card whose fields are already written
 * does not carry a sentence about it forever.
 *
 * In the present and the future tense only. What already happened to the last
 * click is `Outcome`, below it, in the past: two lines that never have to agree,
 * because they are not about the same moment.
 */
function GateLine({
  gate,
  balance,
  lost,
  catalogStatus,
}: {
  gate: ReadingGate;
  balance: number | null;
  lost: boolean;
  catalogStatus: ReadingCatalogStatus;
}) {
  const reading = copy.reading;

  if (gate.pode) {
    return balance === null ? null : (
      <p className="mt-0.5 px-1.5 text-xs text-ink-faint" data-reading-balance>
        {copy.readingBalance(balance)}
      </p>
    );
  }

  if (gate.motivo === "sem_modelo") {
    if (catalogStatus === "failed") {
      return (
        <p className="mt-1 px-1.5 text-xs leading-relaxed text-warning">
          {reading.catalogFailed}{" "}
          <button
            type="button"
            onClick={() => void refreshReadingCatalog()}
            className="nodrag underline underline-offset-2 transition-colors hover:text-ink"
          >
            {reading.catalogRetry}
          </button>
        </p>
      );
    }

    return (
      <p className="mt-1 px-1.5 text-xs leading-relaxed text-ink-faint">
        {catalogStatus === "loading" ? reading.catalogLoading : reading.catalogNone}
      </p>
    );
  }

  if (gate.motivo === "sem_saldo") {
    return (
      <p className="mt-1 px-1.5 text-xs leading-relaxed text-warning">
        {reading.offNoBalance(gate.faltam ?? 0)}
        {balance !== null ? ` ${copy.readingBalance(balance)}` : null}
      </p>
    );
  }

  if (gate.motivo === "lendo" && lost) {
    return <p className="mt-1 px-1.5 text-xs leading-relaxed text-ink-faint">{reading.offLost}</p>;
  }

  return null;
}

/**
 * What happened to the last click on this card — and what happened to the
 * money, which is the half nobody may leave out.
 *
 * Every refusal ends in "Nada foi cobrado", and it is true of every one of them:
 * a refusal leaves no debit, and a failure is recorded as free. The one state
 * that does NOT say it is the lost answer — because there nobody knows, and this
 * card does not guess about money.
 */
function Outcome({
  nodeId,
  state,
  balance,
}: {
  nodeId: string;
  state: CardReading | undefined;
  balance: number | null;
}) {
  const reading = copy.reading;

  if (!state || state.phase === "reading") return null;

  if (state.phase === "done") {
    return (
      <div
        data-reading-outcome="done"
        className="mt-2 rounded-lg border border-line bg-surface px-2 py-1.5 text-center"
      >
        <p className="text-[13px] leading-relaxed text-ink-muted">
          {reading.done(state.charged, balance)}
        </p>
        <p className="text-xs leading-relaxed text-ink-faint">
          {reading.tally(state.plan.preenchidos, state.plan.preservados)}
        </p>
        {state.plan.preenchidos === 0 ? (
          <p className="mt-0.5 text-xs leading-relaxed text-warning">
            {reading.nothingWritten}
          </p>
        ) : null}
      </div>
    );
  }

  if (state.phase === "lost") {
    return (
      <div
        data-reading-outcome="lost"
        className="mt-2 rounded-lg border border-warning/40 bg-warning/10 px-2 py-1.5"
      >
        <p className="text-[13px] leading-relaxed text-ink-muted">
          {state.checked === 0 ? reading.lostFirst : reading.lostAgain}
        </p>
        <button
          type="button"
          disabled={state.checking}
          onClick={() => void checkLostReading(nodeId)}
          className="nodrag mt-1.5 h-7 w-full rounded-md border border-line bg-surface text-[13px]
                     font-medium text-ink transition-colors hover:border-line-strong
                     disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state.checking ? reading.lostChecking : reading.lostCheck}
        </button>
      </div>
    );
  }

  if (state.phase === "never_made") {
    return (
      <p
        data-reading-outcome="never_made"
        className="mt-2 text-center text-xs leading-relaxed text-ink-muted"
      >
        {reading.neverMade}
      </p>
    );
  }

  const sentence =
    state.reason === "price_changed"
      ? reading.failurePriceChanged(state.neededSparks)
      : state.reason === "insufficient_balance"
        ? reading.failureNoBalance(state.neededSparks, state.balanceSparks)
        : reading.failures[state.reason];

  return (
    <p
      data-reading-outcome={state.reason}
      className="mt-2 text-center text-xs leading-relaxed text-warning"
    >
      {sentence} {reading.notCharged}
    </p>
  );
}

/**
 * The terms the audience warning found in one field, each a button that removes
 * itself from the text.
 *
 * The chip shows the words exactly as they are written in the field — "Tam: M",
 * not "tamanho" — because that is what the click will take out.
 */
function AudienceTerms({
  label,
  field,
  terms,
  disabled,
  onRemove,
}: {
  label: string;
  field: "nome" | "descricao";
  terms: AudienceMatch[];
  disabled: boolean;
  onRemove: (match: AudienceMatch) => void;
}) {
  if (terms.length === 0) return null;

  return (
    <div className="mt-1.5">
      <p className="text-xs text-ink-faint">{label}</p>
      <div className="mt-0.5 flex flex-wrap gap-1">
        {terms.map((match) => (
          <button
            key={`${match.start}-${match.end}`}
            type="button"
            disabled={disabled}
            data-audience-term={field}
            onClick={() => onRemove(match)}
            title={copy.audience.removeHint(match.text)}
            aria-label={copy.audience.removeHint(match.text)}
            className="nodrag inline-flex max-w-full items-center gap-1 rounded-full border
                       border-warning/50 bg-surface px-1.5 py-0.5 text-xs text-ink
                       transition-colors hover:border-negative hover:text-negative
                       disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="truncate">{match.text}</span>
            <span aria-hidden className="text-[11px] leading-none">
              ✕
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function PlusGlyph() {
  return (
    <svg viewBox="0 0 14 14" className="size-3.5" aria-hidden>
      <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function RemovePhotoButton({ locked, onRemove }: { locked: boolean; onRemove: () => void }) {
  return (
    <button
      type="button"
      disabled={locked}
      onClick={onRemove}
      title={locked ? copy.photosLocked : copy.removePhotoHint}
      aria-label={copy.removePhoto}
      className="nodrag absolute -right-1 -top-1 flex size-4 items-center justify-center
                 rounded-full border border-line bg-surface text-[11px] leading-none
                 text-ink-muted opacity-0 transition-opacity
                 hover:border-negative hover:text-negative
                 focus:opacity-100 group-hover/photo:opacity-100
                 disabled:cursor-not-allowed disabled:hover:border-line
                 disabled:hover:text-ink-muted"
    >
      ✕
    </button>
  );
}

/**
 * One photo of the product, in its tile.
 *
 * A component of its own so each photo asks for its own picture through the
 * hook the other input cards use (`use-input-picture.ts`) — the signed
 * thumbnail, or the file itself for a moment after it was sent from this
 * browser. Five tiles mounting together still make one trip: `signAssets`
 * gathers every request of the same tick. And a photo added later signs alone,
 * where the list used to be signed whole again on every change.
 *
 * `contain`, never `cover` (02/10/2026 — the fix the Input de Imagem got on
 * 01/10). A product photo is the thing the whole card exists to carry: cut to a
 * square, a dress showed its waist and a necklace its pendant. The provider
 * always received the whole file; only this tile was cutting. The tile stays a
 * square that does not change size, on the same dark ground the other cards'
 * frames use.
 */
function ProductPicture({ assetId }: { assetId: string }) {
  const shown = useInputPicture(assetId);

  return shown ? (
    /* Short-lived signed URLs for a private bucket — or the file itself. */
    // eslint-disable-next-line @next/next/no-img-element
    <img src={shown} alt="" className="size-full object-contain" />
  ) : null;
}

const FIELD_CLASS =
  "nodrag w-full rounded-md border border-line bg-surface px-2 py-1 text-[13px] text-ink " +
  "placeholder:text-ink-faint transition-colors hover:border-line-strong " +
  "focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";
