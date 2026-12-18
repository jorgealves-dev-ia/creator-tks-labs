"use client";

import { useState, type ReactNode } from "react";

import { BlockDialog } from "@/components/nodes/pop-menu";
import { Pill } from "@/components/nodes/video-config";
import type { CatalogModel, CatalogProvider } from "@/lib/ai/catalog-types";
import { t } from "@/lib/i18n/pt-BR";

/**
 * A escolha de modelo, no desenho padrão dos blocos (T1j, 18/12/2026).
 *
 * Decisão do dono: todo bloco que escolhe modelo — e, com ele, proporção,
 * qualidade, duração, quantidade, Ajustes — usa o desenho do Gerar Imagem e do
 * Gerar Vídeo: **um botão com o valor em uso, que abre as opções numa janela**.
 * O `<select>` do navegador (a lista cinza, no tamanho do zoom do canvas) fica
 * para trás. Bloco novo que escolhe modelo nasce com isto.
 *
 * A janela agrupa por fornecedor e mostra o fornecedor sem chave ou sem
 * adaptador **apagado, dizendo por quê** — saber que existe e está a uma chave
 * de distância é informação; sumir com ele seria a lista mentindo por omissão.
 *
 * Não sabe o que o modelo faz: quem chama diz o preço de cada um (`priceOf`) e,
 * se quiser, uma linha a mais sob o nome (`detailOf`).
 */
export function ModelDialog({
  title,
  note,
  providers,
  activeId,
  priceOf,
  detailOf,
  onModel,
  onClose,
}: {
  title: string;
  note?: string;
  providers: readonly CatalogProvider[];
  activeId: string | null;
  /** O preço à direita, já no formato da casa («4 ⚡»). */
  priceOf: (model: CatalogModel) => ReactNode;
  /** Uma linha opcional sob o nome — o Gerar Imagem mostra o preço de cada resolução. */
  detailOf?: (model: CatalogModel) => ReactNode;
  onModel: (modelId: string) => void;
  onClose: () => void;
}) {
  return (
    <BlockDialog title={title} note={note} width="32rem" onClose={onClose}>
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
                const active = entry.id === activeId;
                const detail = detailOf?.(entry) ?? null;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={active}
                    disabled={provider.status !== "ready"}
                    onClick={() => {
                      onModel(entry.id);
                      onClose();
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
                      {detail}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-ink-muted">{priceOf(entry)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </BlockDialog>
  );
}

/**
 * O botão e a janela juntos — para o bloco que só precisa escolher o modelo
 * (hoje, o «Ler a foto» do card de Produto).
 */
export function ModelPicker({
  label,
  title,
  note,
  providers,
  model,
  priceOf,
  detailOf,
  disabled,
  onModel,
}: {
  /** O que o botão escolhe, para o leitor de tela e a dica. */
  label: string;
  title: string;
  note?: string;
  providers: readonly CatalogProvider[];
  model: CatalogModel | null;
  priceOf: (model: CatalogModel) => ReactNode;
  detailOf?: (model: CatalogModel) => ReactNode;
  disabled?: boolean;
  onModel: (modelId: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pill label={label} onClick={() => setOpen(true)} disabled={disabled} data-config="model" strong>
        {model?.displayName ?? t.characterSheet.extraction.modelPlaceholder}
      </Pill>

      {open ? (
        <ModelDialog
          title={title}
          note={note}
          providers={providers}
          activeId={model?.id ?? null}
          priceOf={priceOf}
          detailOf={detailOf}
          onModel={onModel}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
