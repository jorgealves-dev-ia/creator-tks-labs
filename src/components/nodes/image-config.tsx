"use client";

import { useRef, useState, type ReactNode } from "react";

import { BlockDialog, MenuItem, PopMenu } from "@/components/nodes/pop-menu";
import { AspectIcon, Pill } from "@/components/nodes/video-config";
import type { CatalogModel, CatalogProvider } from "@/lib/ai/catalog-types";
import { FORMAT_PRESETS, IMAGE_SIZES } from "@/lib/generation/presets";
import { t } from "@/lib/i18n/pt-BR";

const copy = t.generation.node;
const bar = t.generation.block.imageBar;

/**
 * O motor do Gerar Imagem, no mesmo desenho do Gerar Vídeo (T1h, 17/12/2026):
 * uma barra de botões, cada um com o valor em uso, que abre as opções no clique.
 *
 *   modelo       uma janela, por fornecedor, com o preço na qualidade escolhida
 *   formato      um menu com os canais e a proporção de cada um
 *   qualidade    um menu com o preço de cada resolução — as que o modelo não
 *                vende ficam na lista, apagadas, dizendo por quê
 *   quantidade   − e +, de 1 a 4: quatro opções atrás de um menu seriam três
 *                cliques a mais que o «+»
 *
 * Não guarda nada: recebe a escolha e devolve o que a pessoa mudou. O preço que
 * aparece aqui é o do catálogo, o mesmo que o botão de gerar mostra.
 */
export function ImageConfig({
  providers,
  model,
  presetId,
  imageSize,
  quantity,
  minQuantity,
  maxQuantity,
  onModel,
  onPreset,
  onImageSize,
  onQuantity,
  trailing,
  tags,
}: {
  providers: readonly CatalogProvider[];
  model: CatalogModel | null;
  presetId: string;
  imageSize: string;
  quantity: number;
  minQuantity: number;
  maxQuantity: number;
  onModel: (modelId: string) => void;
  onPreset: (presetId: string) => void;
  onImageSize: (size: string) => void;
  onQuantity: (quantity: number) => void;
  /** O que fecha a barra — hoje, o botão de Ajustes. */
  trailing?: ReactNode;
  /** As etiquetas do que está em uso, logo depois do botão de Ajustes. */
  tags?: ReactNode;
}) {
  const [open, setOpen] = useState<"model" | "format" | "quality" | null>(null);
  const formatRef = useRef<HTMLButtonElement>(null);
  const qualityRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(null);

  const preset = FORMAT_PRESETS.find((entry) => entry.id === presetId) ?? null;

  return (
    <div className="flex flex-wrap items-center gap-1.5" data-image-config>
      <Pill label={copy.modelLabel} onClick={() => setOpen("model")} data-config="model" strong>
        {model?.displayName ?? t.characterSheet.extraction.modelPlaceholder}
      </Pill>

      <Pill
        ref={formatRef}
        label={copy.formatLabel}
        onClick={() => setOpen("format")}
        data-config="format"
        icon={<AspectIcon ratio={preset?.ratio ?? null} />}
      >
        {preset ? preset.ratio : copy.formatLabel}
      </Pill>

      <Pill
        ref={qualityRef}
        label={copy.qualityLabel}
        onClick={() => setOpen("quality")}
        data-config="quality"
      >
        {imageSize}
      </Pill>

      {/* Quantidade: − N + */}
      <div
        className="nodrag flex h-8 items-center gap-0.5 rounded-lg border border-line bg-surface px-1"
        title={copy.quantityLabel}
        data-config="quantity"
      >
        <StepButton
          label={copy.quantityFewer}
          glyph="−"
          disabled={quantity <= minQuantity}
          onClick={() => onQuantity(quantity - 1)}
        />
        <span aria-live="polite" className="min-w-8 text-center text-xs font-medium tabular-nums text-ink">
          {bar.quantity(quantity)}
        </span>
        <StepButton
          label={copy.quantityMore}
          glyph="+"
          disabled={quantity >= maxQuantity}
          onClick={() => onQuantity(quantity + 1)}
        />
      </div>

      {trailing}
      {tags}

      {open === "model" ? (
        <BlockDialog title={bar.modelTitle} note={bar.modelNote(imageSize)} width="32rem" onClose={close}>
          <div className="space-y-4" data-model-dialog>
            {providers.map((provider) => (
              <section key={provider.slug}>
                <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
                  {provider.displayName}
                  {provider.status === "ready" ? null : (
                    <span className="ml-2 normal-case tracking-normal text-warning">
                      {provider.status === "missing_key"
                        ? t.characterSheet.extraction.missingKeyTooltip
                        : t.characterSheet.extraction.noAdapterTooltip}
                    </span>
                  )}
                </h3>
                <div className="space-y-1.5">
                  {provider.models.map((entry) => {
                    const sized = entry.sizes.find((item) => item.size === imageSize) ?? null;
                    const active = entry.id === model?.id;

                    return (
                      <button
                        key={entry.id}
                        type="button"
                        aria-pressed={active}
                        disabled={provider.status !== "ready"}
                        onClick={() => {
                          onModel(entry.id);
                          close();
                        }}
                        data-model={entry.id}
                        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left
                                    transition-colors disabled:cursor-not-allowed disabled:opacity-40
                                    ${
                                      active
                                        ? "border-accent bg-accent/10"
                                        : "border-line bg-surface-raised hover:border-line-strong"
                                    }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-ink">{entry.displayName}</span>
                          <span className="mt-1 flex flex-wrap gap-1">
                            {entry.sizes.map((item) => (
                              <span
                                key={item.size}
                                className="rounded-md border border-line px-1.5 py-0.5 text-xs text-ink-muted"
                              >
                                {item.size} · {item.sparks} ⚡
                              </span>
                            ))}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                          {sized ? `${sized.sparks} ⚡` : copy.modelSizeUnavailable}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </BlockDialog>
      ) : null}

      {open === "format" ? (
        <PopMenu anchor={formatRef} label={copy.formatLabel} width={272} onClose={close}>
          {FORMAT_PRESETS.map((entry) => (
            <MenuItem
              key={entry.id}
              active={entry.id === presetId}
              note={entry.ratio}
              onClick={() => {
                onPreset(entry.id);
                close();
              }}
            >
              <span className="flex items-center gap-2">
                <AspectIcon ratio={entry.ratio} />
                {entry.pt}
              </span>
            </MenuItem>
          ))}
        </PopMenu>
      ) : null}

      {open === "quality" ? (
        <PopMenu anchor={qualityRef} label={copy.qualityLabel} width={248} onClose={close}>
          {IMAGE_SIZES.map((size) => {
            const price = model?.sizes.find((entry) => entry.size === size) ?? null;

            return (
              <MenuItem
                key={size}
                active={size === imageSize}
                disabled={price === null}
                note={price ? `${price.sparks} ⚡` : copy.qualityUnavailable}
                onClick={() => {
                  onImageSize(size);
                  close();
                }}
              >
                {size}
              </MenuItem>
            );
          })}
        </PopMenu>
      ) : null}
    </div>
  );
}

function StepButton({
  label,
  glyph,
  disabled,
  onClick,
}: {
  label: string;
  glyph: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-6 items-center justify-center rounded-md text-sm text-ink-muted transition-colors
                 hover:bg-surface-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
    >
      {glyph}
    </button>
  );
}
