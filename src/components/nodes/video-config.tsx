"use client";

import type { ReactNode } from "react";

import type { CatalogModel } from "@/lib/ai/catalog-types";
import { t } from "@/lib/i18n/pt-BR";
import {
  durationsOf,
  findVideoOption,
  groupByLine,
  resolutionLabel,
  resolutionsOf,
  soundAvailable,
  splitModelName,
  type VideoChoice,
  type VideoOption,
} from "@/lib/video/video-options";

const copy = t.videoNode.config;

/**
 * A configuração de um vídeo, inteira e antes do clique — decisão do dono de
 * 14/12/2026: «tudo precisa ser possível configurar […] antes de enviar para
 * geração: a qualidade, a proporção, a duração».
 *
 * Cinco escolhas, nesta ordem, e cada uma só mostra o que o catálogo vende para
 * o modelo escolhido:
 *
 *   modelo      a linha (Kling, Seedance, Veo) e, dentro dela, a versão
 *   qualidade   as resoluções que aquele modelo tem
 *   duração     botões quando são poucas, régua quando são muitas
 *   proporção   «Da imagem» sempre; as outras, só onde o modelo deixa
 *   som         o som nativo do modelo, com o que ele acrescenta ao preço
 *
 * **Este componente não sabe o nome de modelo nenhum.** Não há `if (kling)`
 * aqui: um modelo com uma resolução só mostra uma, um que não gera som mostra a
 * chave apagada com o motivo. Modelo novo no catálogo aparece sem tocar na tela.
 *
 * E ele não guarda estado: recebe a escolha já resolvida e devolve o que a
 * pessoa mudou. Quem decide o que é uma escolha válida é `video-options`, a
 * mesma função que o servidor usa para achar o preço.
 */
export function VideoConfig({
  models,
  model,
  option,
  aspectRatio,
  onModel,
  onChoice,
  onAspectRatio,
}: {
  models: readonly CatalogModel[];
  model: CatalogModel | null;
  /** A linha do catálogo que a escolha atual compra. `null` enquanto o catálogo carrega. */
  option: VideoOption | null;
  aspectRatio: string | null;
  onModel: (modelId: string) => void;
  onChoice: (patch: Partial<VideoChoice>) => void;
  onAspectRatio: (value: string | null) => void;
}) {
  if (!model || !option) {
    return <p className="text-[11px] text-ink-faint">{copy.loading}</p>;
  }

  const lines = groupByLine(models);
  const currentLine = lines.find((group) => group.models.some((entry) => entry.id === model.id));
  const versions = currentLine?.models ?? [model];
  const options = model.videoOptions;
  const resolutions = resolutionsOf(options);
  const durations = durationsOf(options, option.resolution);
  const hasSound = soundAvailable(options, option.resolution);
  const silent = findVideoOption(options, { ...option, withAudio: false });
  const withSound = findVideoOption(options, { ...option, withAudio: true });
  const soundExtra = silent && withSound ? withSound.sparks - silent.sparks : 0;

  return (
    <div className="space-y-2.5">
      {/* ------------------------------------------------------------------
          Modelo — a linha, depois a versão
         ------------------------------------------------------------------ */}
      <Field label={copy.modelLabel}>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={copy.modelLabel}>
          {lines.map((group) => {
            const first = group.models[0];
            const active = group === currentLine;

            return (
              <Chip
                key={group.line}
                active={active}
                // Trocar de linha cai na PRIMEIRA versão dela — a mais nova, pela
                // ordem do catálogo. A escolha de duração e de qualidade é
                // reencaixada por quem recebe, não zerada.
                onClick={() => (active ? undefined : onModel(first.id))}
              >
                {splitModelName(first.displayName, first.line).lineLabel}
              </Chip>
            );
          })}
        </div>

        {versions.length > 1 ? (
          <div
            className="mt-1 flex flex-wrap gap-1"
            role="radiogroup"
            aria-label={copy.versionLabel}
          >
            {versions.map((entry) => (
              <Chip
                key={entry.id}
                quiet
                active={entry.id === model.id}
                title={`${entry.displayName} · ${copy.fromPrice} ${entry.sparks} ⚡`}
                onClick={() => onModel(entry.id)}
              >
                {splitModelName(entry.displayName, entry.line).versionLabel}
              </Chip>
            ))}
          </div>
        ) : null}
      </Field>

      {/* ------------------------------------------------------------------
          Qualidade
         ------------------------------------------------------------------ */}
      <Field label={copy.resolutionLabel}>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={copy.resolutionLabel}>
          {resolutions.map((resolution) => (
            <Chip
              key={resolution}
              active={resolution === option.resolution}
              onClick={() => onChoice({ resolution })}
            >
              {resolutionLabel(resolution)}
            </Chip>
          ))}
        </div>
      </Field>

      {/* ------------------------------------------------------------------
          Duração — botões até seis opções, régua acima disso
         ------------------------------------------------------------------ */}
      <Field label={copy.durationLabel} value={`${option.seconds}s`}>
        {durations.length <= MAX_DURATION_CHIPS ? (
          <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={copy.durationLabel}>
            {durations.map((seconds) => (
              <Chip
                key={seconds}
                active={seconds === option.seconds}
                onClick={() => onChoice({ seconds })}
              >
                {seconds}s
              </Chip>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="w-6 text-right text-[10px] tabular-nums text-ink-faint">
              {durations[0]}s
            </span>
            {/* A régua anda pelo ÍNDICE da lista, não pelos segundos: um modelo
                que vende 4, 6 e 8 não tem 5 nem 7, e um `step` fixo deixaria a
                pessoa parar onde não existe preço. */}
            <input
              type="range"
              min={0}
              max={durations.length - 1}
              step={1}
              value={Math.max(0, durations.indexOf(option.seconds))}
              onChange={(event) => onChoice({ seconds: durations[Number(event.target.value)] })}
              aria-label={copy.durationLabel}
              aria-valuetext={`${option.seconds} ${copy.secondsWord}`}
              className="nodrag nopan h-1 min-w-0 flex-1 cursor-pointer accent-accent"
            />
            <span className="w-6 text-[10px] tabular-nums text-ink-faint">
              {durations[durations.length - 1]}s
            </span>
          </div>
        )}
      </Field>

      {/* ------------------------------------------------------------------
          Proporção — «Da imagem» sempre; as outras, só onde o modelo deixa
         ------------------------------------------------------------------ */}
      <Field label={copy.aspectLabel}>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={copy.aspectLabel}>
          <Chip active={aspectRatio === null} onClick={() => onAspectRatio(null)}>
            {copy.aspectFromImage}
          </Chip>
          {model.aspectRatios.map((ratio) => (
            <Chip key={ratio} active={ratio === aspectRatio} onClick={() => onAspectRatio(ratio)}>
              {ratio}
            </Chip>
          ))}
        </div>
        {model.aspectRatios.length === 0 ? (
          <p className="mt-1 text-[10px] leading-snug text-ink-faint">{copy.aspectFixedHint}</p>
        ) : null}
      </Field>

      {/* ------------------------------------------------------------------
          Som do modelo
         ------------------------------------------------------------------ */}
      <Field label={copy.soundLabel}>
        <button
          type="button"
          role="switch"
          aria-checked={option.withAudio}
          disabled={!hasSound}
          onClick={() => onChoice({ withAudio: !option.withAudio })}
          className={`nodrag flex w-full items-center justify-between gap-2 rounded-lg border px-2
                      py-1.5 text-left text-[11px] transition-colors disabled:cursor-not-allowed
                      ${
                        option.withAudio
                          ? "border-accent bg-accent/10 text-ink"
                          : "border-line bg-surface text-ink-muted"
                      }`}
        >
          <span>
            {!hasSound ? copy.soundUnavailable : option.withAudio ? copy.soundOn : copy.soundOff}
          </span>
          {hasSound ? (
            <span className="shrink-0 tabular-nums text-ink-faint">
              {soundExtra > 0 ? `+${soundExtra} ⚡` : copy.soundSamePrice}
            </span>
          ) : null}
        </button>
        <p className="mt-1 text-[10px] leading-snug text-ink-faint">{copy.soundHint}</p>
      </Field>
    </div>
  );
}

/** Até quantas durações cabem em botões. Acima disso, a régua. */
const MAX_DURATION_CHIPS = 6;

function Field({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 flex items-baseline justify-between text-[11px] text-ink-muted">
        <span>{label}</span>
        {value ? <span className="tabular-nums text-ink">{value}</span> : null}
      </p>
      {children}
    </div>
  );
}

function Chip({
  active,
  quiet = false,
  title,
  onClick,
  children,
}: {
  active: boolean;
  /** A segunda fileira (as versões): mesma forma, um degrau mais discreta. */
  quiet?: boolean;
  title?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      title={title}
      onClick={onClick}
      className={`nodrag rounded-md border px-2 py-1 text-[11px] leading-none transition-colors
                  ${
                    active
                      ? "border-accent bg-accent/10 font-medium text-ink"
                      : `border-line text-ink-muted hover:border-ink-faint hover:text-ink
                         ${quiet ? "bg-transparent" : "bg-surface"}`
                  }`}
    >
      {children}
    </button>
  );
}

/** A escolha numa linha só — o que o botão vai comprar, dito antes do clique. */
export function videoChoiceSummary(
  model: CatalogModel,
  option: VideoOption,
  aspectRatio: string | null,
): string {
  return [
    model.displayName,
    resolutionLabel(option.resolution),
    `${option.seconds}s`,
    aspectRatio ?? copy.aspectFromImage.toLowerCase(),
    option.withAudio ? copy.summarySound : copy.summarySilent,
  ].join(" · ");
}
