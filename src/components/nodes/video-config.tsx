"use client";

import { useRef, useState, type ReactNode, type RefObject } from "react";

import { BlockDialog, HoverTip, MenuItem, PopMenu } from "@/components/nodes/pop-menu";
import { ownsItsSound } from "@/lib/canvas/clip";
import type { CatalogModel } from "@/lib/ai/catalog-types";
import { t } from "@/lib/i18n/pt-BR";
import { aspectChoices, resolveFraming } from "@/lib/video/framing";
import {
  durationsOf,
  groupByLine,
  resolutionLabel,
  resolutionsOf,
  resolveVideoChoice,
  soundAvailable,
  soundExtraOf,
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
 * **Uma barra de botões, cada um com o valor em uso** (T1g, 17/12/2026). Até
 * ali as cinco escolhas ficavam abertas, uma fileira de botões por escolha, e o
 * bloco pagava a altura de todas o tempo todo. Agora cada uma mostra o que está
 * valendo e abre as opções no clique:
 *
 *   modelo      uma janela, com as linhas (Kling, Seedance, Veo), as versões e o
 *               que cada uma vende
 *   proporção   um menu: «Da imagem», as do modelo e as que a casa recorta
 *   qualidade   um menu, com o preço de cada resolução
 *   duração     um menu quando são poucas, uma régua quando são muitas
 *   som         uma chave, na mesma linha
 *
 * **Este componente não sabe o nome de modelo nenhum.** Não há `if (kling)`
 * aqui: um modelo com uma resolução só mostra uma, um que não gera som mostra a
 * chave apagada com o motivo. Modelo novo no catálogo aparece sem tocar na tela.
 *
 * E ele não guarda a escolha: recebe a escolha já resolvida e devolve o que a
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
  trailing,
  motion = null,
  unavailable,
  imageTag,
  lockedSound,
  textAspects,
  aspects,
  alwaysSound,
  hideSecondView,
}: {
  models: readonly CatalogModel[];
  model: CatalogModel | null;
  /** A linha do catálogo que a escolha atual compra. `null` enquanto o catálogo carrega. */
  option: VideoOption | null;
  aspectRatio: string | null;
  onModel: (modelId: string) => void;
  onChoice: (patch: Partial<VideoChoice>) => void;
  onAspectRatio: (value: string | null) => void;
  /** O que fecha a barra, na linha do som — hoje, o botão de Ajustes. */
  trailing?: ReactNode;
  /**
   * Presente quando o bloco copia o movimento de um vídeo: a duração é a do
   * trecho (nula enquanto não há trecho), o vídeo sai mudo, e a janela mostra o
   * preço DESTE trecho em cada modelo.
   */
  motion?: { seconds: number | null } | null;
  /** Por que um modelo não se escolhe agora: ele aparece apagado na janela, com esta frase. */
  unavailable?: (model: CatalogModel) => string | null;
  /** A tag of its own on each model, said first: how many pictures it takes. */
  imageTag?: (model: CatalogModel) => string | null;
  /** O modelo que sempre gera som: a chave fica ligada e travada, e a dica é esta. */
  lockedSound?: string;
  /** As proporções de um vídeo que nasce só de texto: o menu oferece só estas, sem imagem a recortar. */
  textAspects?: readonly string[];
  /** Com imagem, as proporções que o bloco oferece; «Da imagem» continua. */
  aspects?: readonly string[];
  /** Na janela de modelos: quem gera sempre com som diz isso, e a imagem de costas não se anuncia. */
  alwaysSound?: (model: CatalogModel) => boolean;
  hideSecondView?: boolean;
}) {
  const [open, setOpen] = useState<"model" | "aspect" | "quality" | "duration" | null>(null);
  const aspectRef = useRef<HTMLButtonElement>(null);
  const qualityRef = useRef<HTMLButtonElement>(null);
  const durationRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(null);

  if (!model || !option) {
    return <p className="text-xs text-ink-faint">{copy.loading}</p>;
  }

  const options = model.videoOptions;
  const resolutions = resolutionsOf(options);
  const durations = durationsOf(options, option.resolution);
  const hasSound = soundAvailable(options, option.resolution);
  const soundExtra = soundExtraOf(options, option);
  /** O preço que a escolha teria com uma coisa trocada — o que o menu mostra ao lado. */
  const priceWith = (patch: Partial<VideoChoice>) =>
    resolveVideoChoice(options, { ...option, ...patch })?.sparks ?? null;

  return (
    <div className="flex flex-wrap items-center gap-1.5" data-video-config>
      {/* ── Modelo ── */}
      <Pill label={copy.modelLabel} onClick={() => setOpen("model")} data-config="model" strong>
        {model.displayName}
      </Pill>

      {/* ── Proporção ── */}
      <Pill
        ref={aspectRef}
        label={copy.aspectLabel}
        onClick={() => setOpen("aspect")}
        data-config="aspect"
        icon={<AspectIcon ratio={aspectRatio} />}
      >
        {aspectRatio ?? copy.aspectFromImage}
      </Pill>

      {/* ── Qualidade ── */}
      <Pill
        ref={qualityRef}
        label={copy.resolutionLabel}
        onClick={() => setOpen("quality")}
        data-config="quality"
      >
        {resolutionLabel(option.resolution)}
      </Pill>

      {/* ── Duração ── */}
      {motion ? (
        <HoverTip tip={copy.motionDurationTip}>
          <span
            tabIndex={0}
            data-config="duration"
            className="nodrag flex h-8 items-center gap-1 rounded-lg border border-dashed border-line px-2 text-xs text-ink-muted"
          >
            {motion.seconds === null ? copy.durationLabel : `${motion.seconds}s`} {copy.motionDuration}
          </span>
        </HoverTip>
      ) : (
        <Pill
          ref={durationRef}
          label={copy.durationLabel}
          onClick={() => setOpen("duration")}
          data-config="duration"
        >
          {option.seconds}s
        </Pill>
      )}

      {/* ── Som do modelo: uma chave, na mesma linha ── */}
      <HoverTip
        tip={
          motion
            ? copy.motionSoundTip
            : lockedSound
            ? lockedSound
            : !hasSound
            ? // Kling 4: native audio with no switch on the route; the catalogue has no column to say so.
              ownsItsSound(model.slug)
              ? copy.soundOwn
              : copy.soundUnavailable
            : `${option.withAudio ? copy.soundTipOn : copy.soundTipOff} ${
                soundExtra > 0 ? copy.soundTipExtra(soundExtra) : copy.soundTipSame
              } ${copy.soundTipVoice}`
        }
      >
        <button
          type="button"
          role="switch"
          aria-checked={lockedSound ? true : option.withAudio}
          aria-label={copy.soundLabel}
          disabled={Boolean(lockedSound) || !hasSound}
          onClick={() => onChoice({ withAudio: !option.withAudio })}
          data-config="sound"
          className="nodrag flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2
                     text-xs text-ink-muted transition-colors hover:border-line-strong
                     disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copy.soundShort}
          <span
            aria-hidden
            className={`relative h-4 w-7 rounded-full transition-colors ${
              lockedSound || option.withAudio ? "bg-accent" : "bg-line-strong"
            }`}
          >
            <span
              className={`absolute top-0.5 size-3 rounded-full bg-canvas transition-[left] ${
                lockedSound || option.withAudio ? "left-3.5" : "left-0.5"
              }`}
            />
          </span>
        </button>
      </HoverTip>

      {trailing}

      {/* ------------------------------------------------------------------
          As janelas e os menus. Desenhados na camada de cima do navegador:
          do tamanho da tela, não do zoom do canvas.
         ------------------------------------------------------------------ */}
      {open === "model" ? (
        <ModelDialog
          models={models}
          current={model}
          motion={motion}
          unavailable={unavailable}
          imageTag={imageTag}
          alwaysSound={alwaysSound}
          hideSecondView={hideSecondView}
          onPick={(modelId) => {
            onModel(modelId);
            close();
          }}
          onClose={close}
        />
      ) : null}

      {open === "aspect" ? (
        <PopMenu anchor={aspectRef} label={copy.aspectLabel} width={248} onClose={close}>
          {textAspects ? null : (
            <MenuItem
              active={aspectRatio === null}
              onClick={() => {
                onAspectRatio(null);
                close();
              }}
            >
              {copy.aspectFromImage}
            </MenuItem>
          )}
          {(textAspects ?? aspects ?? aspectChoices(model.aspectRatios)).map((ratio) => {
            const crops = !textAspects && resolveFraming(model.aspectRatios, ratio)?.kind === "crop";

            return (
              <MenuItem
                key={ratio}
                active={ratio === aspectRatio}
                note={crops ? copy.aspectCrop : undefined}
                onClick={() => {
                  onAspectRatio(ratio);
                  close();
                }}
              >
                <span className="flex items-center gap-2">
                  <AspectIcon ratio={ratio} />
                  {ratio}
                </span>
              </MenuItem>
            );
          })}
          {!textAspects && (aspects ?? aspectChoices(model.aspectRatios)).some(
            (ratio) => resolveFraming(model.aspectRatios, ratio)?.kind === "crop",
          ) ? (
            <p className="mt-1 border-t border-line px-2.5 pb-1 pt-2 text-xs leading-snug text-ink-faint">
              {motion ? copy.motionAspectHint : copy.aspectCropHint}
            </p>
          ) : null}
        </PopMenu>
      ) : null}

      {open === "quality" ? (
        <PopMenu anchor={qualityRef} label={copy.resolutionLabel} onClose={close}>
          {resolutions.map((resolution) => {
            const sparks = priceWith({ resolution });

            return (
              <MenuItem
                key={resolution}
                active={resolution === option.resolution}
                note={sparks === null ? undefined : `${sparks} ⚡`}
                onClick={() => {
                  onChoice({ resolution });
                  close();
                }}
              >
                {resolutionLabel(resolution)}
              </MenuItem>
            );
          })}
        </PopMenu>
      ) : null}

      {open === "duration" ? (
        <PopMenu anchor={durationRef} label={copy.durationLabel} width={248} onClose={close}>
          {durations.length <= MAX_DURATION_ITEMS ? (
            durations.map((seconds) => {
              const sparks = priceWith({ seconds });

              return (
                <MenuItem
                  key={seconds}
                  active={seconds === option.seconds}
                  note={sparks === null ? undefined : `${sparks} ⚡`}
                  onClick={() => {
                    onChoice({ seconds });
                    close();
                  }}
                >
                  {seconds}s
                </MenuItem>
              );
            })
          ) : (
            <div className="px-2.5 py-2">
              <p className="flex items-baseline justify-between text-sm text-ink">
                <span className="tabular-nums">{option.seconds}s</span>
                <span className="text-xs tabular-nums text-ink-faint">{option.sparks} ⚡</span>
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs tabular-nums text-ink-faint">{durations[0]}s</span>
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
                  autoFocus
                  className="h-1 min-w-0 flex-1 cursor-pointer accent-accent"
                />
                <span className="text-xs tabular-nums text-ink-faint">
                  {durations[durations.length - 1]}s
                </span>
              </div>
            </div>
          )}
        </PopMenu>
      ) : null}
    </div>
  );
}

/** Até quantas durações cabem numa lista. Acima disso, a régua. */
const MAX_DURATION_ITEMS = 8;

/** Um botão da barra: o valor em uso e a seta de quem abre. */
export function Pill({
  ref,
  label,
  icon,
  strong = false,
  disabled,
  onClick,
  children,
  ...rest
}: {
  ref?: RefObject<HTMLButtonElement | null>;
  /** O que este botão escolhe — dito ao leitor de tela e na dica. */
  label: string;
  icon?: ReactNode;
  strong?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  "data-config"?: string;
}) {
  return (
    <button
      ref={ref}
      type="button"
      title={label}
      aria-label={`${label}: ${typeof children === "string" ? children : ""}`}
      aria-haspopup="dialog"
      disabled={disabled}
      onClick={onClick}
      className={`nodrag flex h-8 max-w-full items-center gap-1.5 rounded-lg border px-2 text-xs
                  transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50
                  ${strong ? "border-accent/50 bg-accent/10 font-medium text-ink" : "border-line bg-surface text-ink"}`}
      {...rest}
    >
      {icon}
      <span className="truncate">{children}</span>
      <svg viewBox="0 0 10 10" className="size-2.5 shrink-0 text-ink-faint" aria-hidden>
        <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** O retângulo da proporção, no formato dela. Sem proporção, o contorno de uma foto. */
export function AspectIcon({ ratio }: { ratio: string | null }) {
  const [w, h] = ratio ? ratio.split(":").map(Number) : [0, 0];
  const wide = w > 0 && h > 0 ? w / h : 1;
  const width = wide >= 1 ? 12 : Math.max(5, Math.round(12 * wide));
  const height = wide >= 1 ? Math.max(5, Math.round(12 / wide)) : 12;

  return (
    <span className="flex size-3.5 shrink-0 items-center justify-center" aria-hidden>
      <span
        className={`rounded-[2px] border border-current ${ratio ? "" : "border-dashed"}`}
        style={{ width, height }}
      />
    </span>
  );
}

/**
 * A janela dos modelos: as linhas, as versões de cada uma e o que cada versão
 * vende — lido do catálogo, sem nome de modelo no código.
 */
function ModelDialog({
  models,
  current,
  motion,
  unavailable,
  imageTag,
  alwaysSound,
  hideSecondView,
  onPick,
  onClose,
}: {
  models: readonly CatalogModel[];
  current: CatalogModel;
  motion: { seconds: number | null } | null;
  unavailable?: (model: CatalogModel) => string | null;
  /** A tag of its own on each model, said first: how many pictures it takes. */
  imageTag?: (model: CatalogModel) => string | null;
  alwaysSound?: (model: CatalogModel) => boolean;
  hideSecondView?: boolean;
  onPick: (modelId: string) => void;
  onClose: () => void;
}) {
  return (
    <BlockDialog
      title={motion ? copy.motionDialogTitle : copy.modelDialogTitle}
      note={motion ? copy.motionDialogNote : copy.modelDialogNote}
      width="34rem"
      onClose={onClose}
    >
      <div className="space-y-4" data-model-dialog>
        {groupByLine(models).map((group) => (
          <section key={group.line}>
            <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
              {splitModelName(group.models[0].displayName, group.models[0].line).lineLabel}
            </h3>
            <div className="space-y-1.5">
              {group.models.map((entry) => {
                const resolutions = resolutionsOf(entry.videoOptions);
                const seconds = [...new Set(entry.videoOptions.map((item) => item.seconds))].sort(
                  (a, b) => a - b,
                );
                const active = entry.id === current.id;
                // Com um trecho ligado, o preço é o dele — e quem não o vende não se escolhe.
                const clipSeconds = motion?.seconds ?? null;
                const quote =
                  clipSeconds === null
                    ? null
                    : entry.videoOptions.find((item) => item.seconds === clipSeconds && !item.withAudio);
                const reason = unavailable?.(entry) ?? null;
                const unsold = clipSeconds !== null && !quote;
                const tags = [
                  imageTag?.(entry) ?? null,
                  resolutions.length > 0
                    ? copy.tagRange(
                        resolutionLabel(resolutions[0]),
                        resolutionLabel(resolutions[resolutions.length - 1]),
                      )
                    : null,
                  seconds.length > 0
                    ? copy.tagRange(`${seconds[0]}s`, `${seconds[seconds.length - 1]}s`)
                    : null,
                  alwaysSound?.(entry) ? copy.tagAlwaysSound : entry.videoOptions.some((item) => item.withAudio) ? copy.tagSound : null,
                  entry.secondView && !hideSecondView ? copy.tagSecondView : null,
                ].filter((tag): tag is string => tag !== null);

                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-pressed={active}
                    disabled={unsold || reason !== null}
                    onClick={() => onPick(entry.id)}
                    data-model={entry.id}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left
                                transition-colors disabled:cursor-not-allowed ${reason ? "" : "disabled:opacity-50"}
                                ${
                                  active
                                    ? "border-accent bg-accent/10"
                                    : "border-line bg-surface-raised hover:border-line-strong"
                                }`}
                  >
                    <span className={reason ? "min-w-0 flex-1 opacity-50" : "min-w-0 flex-1"}>
                      <span className="block text-sm font-medium text-ink">{entry.displayName}</span>
                      <span className="mt-1 flex flex-wrap gap-1">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-line px-1.5 py-0.5 text-xs text-ink-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                      {reason
                        ? reason
                        : quote
                        ? copy.motionPrice(quote.sparks)
                        : unsold
                          ? copy.motionUnavailable(clipSeconds)
                          : copy.modelFrom(
                              entry.videoOptions.length > 0
                                ? Math.min(...entry.videoOptions.map((item) => item.sparks))
                                : entry.sparks,
                            )}
                    </span>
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
