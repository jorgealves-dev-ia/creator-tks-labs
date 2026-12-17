"use client";

import type { CatalogModel, CatalogProvider } from "@/lib/ai/catalog-types";
import { t } from "@/lib/i18n/pt-BR";

/**
 * The model selector, as a reusable primitive (spec §4.5). Extraction is its
 * first consumer; the generation nodes will be the next, which is why it lives in
 * ui/ and knows nothing about character sheets.
 *
 * A provider without a key is shown, not hidden: the user should be able to see
 * that OpenAI and Google exist and are one key away, instead of wondering why the
 * list is so short. Greyed out is the platform's own `disabled` on an option —
 * unselectable, visibly inert, and it needs no explaining beyond the tooltip.
 */

type ModelSelectProps = {
  id: string;
  providers: readonly CatalogProvider[];
  value: string | null;
  onChange: (modelId: string) => void;
  disabled?: boolean;
  /**
   * The resolution currently chosen, for capabilities priced by size.
   *
   * When set, every model is priced *at that size* instead of at its base
   * figure. Found in a real click-through: with 4K selected, the model field
   * still read "· 75 ⚡" while the line under the button read "110 ⚡", and two
   * prices on one screen look like two charges. A selector that shows a number
   * the bill will not match is worse than a selector that shows no number.
   *
   * Omitted by capabilities that have no size, such as extraction, which keep
   * the single price they have always had.
   */
  imageSize?: string;
  /**
   * The quiet form (T1d, 16/12/2026): the chosen model's name and a ▾, with the
   * platform's own select laid invisibly on top. The list it opens is the same
   * list, priced the same way — only the closed field is smaller. Used where the
   * price is already on the button beside it, so the closed field does not say
   * it a second time.
   */
  compact?: boolean;
  /** The field's name for a screen reader, when no label points at it. */
  ariaLabel?: string;
};

export function ModelSelect({
  id,
  providers,
  value,
  onChange,
  disabled,
  imageSize,
  compact,
  ariaLabel,
}: ModelSelectProps) {
  const options = (
    <>
      {value === null ? <option value="">{t.characterSheet.extraction.modelPlaceholder}</option> : null}

      {providers.map((provider) => (
        <optgroup key={provider.slug} label={labelFor(provider)}>
          {provider.models.map((model) => (
            <option
              key={model.id}
              value={model.id}
              disabled={provider.status !== "ready"}
              title={tooltipFor(provider)}
            >
              {model.displayName} · {priceLabel(model, imageSize)}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );

  if (compact) {
    const chosen = findModel(providers, value);

    return (
      <span
        className={`relative inline-flex min-w-0 items-center gap-1 rounded px-1 py-0.5 text-[11px]
                    text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink
                    ${disabled ? "opacity-50" : ""}`}
        data-model-select="compact"
      >
        <span className="truncate">
          {chosen?.displayName ?? t.characterSheet.extraction.modelPlaceholder}
        </span>
        <svg viewBox="0 0 10 10" className="size-2.5 shrink-0" aria-hidden>
          <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <select
          id={id}
          value={value ?? ""}
          disabled={disabled}
          aria-label={ariaLabel}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        >
          {options}
        </select>
      </span>
    );
  }

  return (
    <select
      id={id}
      value={value ?? ""}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm
                 text-ink transition-colors hover:border-line-strong
                 focus:border-accent focus:outline-none
                 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {options}
    </select>
  );
}

/**
 * What one model costs, in the unit the row is asking about.
 *
 * A model left selectable even when it does not sell the chosen size, on
 * purpose: picking it is how somebody would then change the quality, and a
 * disabled option would leave them with no way out of the combination they are
 * already in. The block below refuses to generate and says why — which is the
 * right place for a refusal, because it is where the money would be spent.
 */
function priceLabel(model: CatalogModel, imageSize: string | undefined): string {
  if (imageSize === undefined) return `${model.sparks} ⚡`;

  const sized = model.sizes.find((entry) => entry.size === imageSize);

  return sized ? `${sized.sparks} ⚡` : t.generation.node.modelSizeUnavailable;
}

/**
 * The heading of a provider that cannot be used says *why* it cannot: a missing
 * key is something the user can fix today, a missing adapter is something only we
 * can. Telling someone to configure a key they already configured — which is what
 * a single "unusable" state would do — is worse than saying nothing.
 */
function labelFor(provider: CatalogProvider): string {
  const extraction = t.characterSheet.extraction;

  if (provider.status === "ready") return provider.displayName;

  return provider.status === "missing_key"
    ? `${provider.displayName} ${extraction.missingKeySuffix}`
    : `${provider.displayName} ${extraction.noAdapterSuffix}`;
}

function tooltipFor(provider: CatalogProvider): string | undefined {
  const extraction = t.characterSheet.extraction;

  if (provider.status === "ready") return undefined;

  return provider.status === "missing_key"
    ? extraction.missingKeyTooltip
    : extraction.noAdapterTooltip;
}

/**
 * The model the selector should open on: the catalogue's default among the
 * providers that can actually run, or the first usable one. Returns null when
 * nothing is usable, which is what makes the panel able to say so instead of
 * offering a button that could only fail.
 */
export function defaultModelId(providers: readonly CatalogProvider[]): string | null {
  const usable = providers.filter((provider) => provider.status === "ready");

  for (const provider of usable) {
    const preferred = provider.models.find((model) => model.isDefault);
    if (preferred) return preferred.id;
  }

  return usable[0]?.models[0]?.id ?? null;
}

/** The price of one model, for the cost confirmation. */
export function findModel(providers: readonly CatalogProvider[], modelId: string | null) {
  if (!modelId) return null;

  for (const provider of providers) {
    const model = provider.models.find((entry) => entry.id === modelId);
    if (model) return model;
  }

  return null;
}
