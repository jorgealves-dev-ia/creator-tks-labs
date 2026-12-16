"use client";

import { ChoiceRow, Collapsible } from "@/components/nodes/choice-controls";
import { useEntitiesStore } from "@/lib/entities/store";
import { distinctHandles, findMentions, withMentionedHandle } from "@/lib/generation/mentions";
import { t } from "@/lib/i18n/pt-BR";
import { useStyleLibrary } from "@/lib/styles/library-store";
import {
  ANGLE_LABELS,
  BODY_KEYS,
  BODY_LABELS,
  CAMERA_LABELS,
  FRAME_KEYS,
  FRAME_LABELS,
  MIRROR_KEYS,
  MIRROR_LABELS,
  FINISH_KEYS,
  FINISH_LABELS,
  MOVEMENT_KEYS,
  MOVEMENT_LABELS,
  SCENARIO_KEYS,
  SCENARIO_LABELS,
  STYLE_MENU,
  STYLE_ORDER,
  isPhotographicVisual,
  readImageStyle,
  readVideoStyle,
  videoStyleSummary,
  type ImageStyleChoice,
  type StyleKey,
  type VideoStyleChoice,
} from "@/lib/styles/menu";
import {
  asksFrame,
  asksMirror,
  needsPlainFootwear,
  resolveFrame,
  resolveMirror,
  seenFromBehind,
  type Outfit,
} from "@/lib/styles/outfit";

const copy = t.styles;

/**
 * «Estilo» — the one name on screen (docs/plano-estilos-video.md §3.1).
 *
 * A list and not a grid of chips: eleven names in a column this narrow would be
 * four rows of buttons before the first real question. The grid, with a video in
 * each card, is phase E4, and it will open from this same place.
 *
 * Nothing here knows an English phrase, and there is nowhere to read one: the
 * engine composes the request on the server, behind the scenes (§4.6).
 */
export function StyleSelect({
  id,
  value,
  note,
  libraryFor,
  onChange,
}: {
  id: string;
  value: StyleKey | null;
  /** O bloco que a biblioteca marca no «Usar» (E4). Sem ele, o link não aparece. */
  libraryFor?: string;
  /** Where the choice came from, when it was not made in this block. */
  note?: string | null;
  onChange: (value: StyleKey | null) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium text-ink-muted">
        {copy.label}
        {note ? <span className="font-normal text-ink-faint"> · {note}</span> : null}
      </label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(event) =>
          onChange(STYLE_ORDER.find((key) => key === event.target.value) ?? null)
        }
        className={SELECT_CLASS}
      >
        <option value="">{copy.none}</option>
        {STYLE_ORDER.map((key) => (
          <option key={key} value={key}>
            {STYLE_MENU[key].pt}
          </option>
        ))}
      </select>
      <p className="mt-1 text-[10px] leading-snug text-ink-faint">
        {value ? STYLE_MENU[value].hint : copy.noneHint}
      </p>
      {libraryFor ? (
        <button
          type="button"
          onClick={() => useStyleLibrary.getState().open({ mode: "block", nodeId: libraryFor })}
          className="nodrag mt-1 text-[10px] font-medium text-accent hover:underline"
        >
          {t.styleLibrary.open}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Swapping the style keeps every answer that still makes sense in the new one —
 * the readers of the menu drop the ones the new style does not accept.
 */
export function withVideoStyleKey(
  current: VideoStyleChoice | null,
  key: StyleKey | null,
): VideoStyleChoice | null {
  // The finish belonged to the image the old style came from; a style chosen by
  // hand brings its own.
  return key === null ? null : readVideoStyle({ ...current, key, finish: null });
}

export function withImageStyleKey(
  current: ImageStyleChoice | null,
  key: StyleKey | null,
): ImageStyleChoice | null {
  return key === null ? null : readImageStyle({ ...current, key });
}

/** What the wires already answer — the questions that stand down because of it. */
export type ImageStyleContext = {
  poseHeard: boolean;
  scenarioHeard: boolean;
  /** A character is mentioned, or a Character Sheet card is heard. */
  hasIdentity: boolean;
  visualKey: string;
  /** The products on the heard wires: a shoe among them, every back photographed. */
  outfit: Outfit;
  /** The front of this scene is wired in: it gives the person, the clothes and the place. */
  frontHeard: boolean;
};

/**
 * The adjustments of an image style: each style asks only what makes sense for
 * it, and a question somebody already answered with a picture is not asked again
 * — it says who answered.
 */
export function ImageStyleAdjustments({
  style,
  context,
  onChange,
}: {
  style: ImageStyleChoice;
  context: ImageStyleContext;
  onChange: (style: ImageStyleChoice) => void;
}) {
  const entry = STYLE_MENU[style.key];
  const { outfit, scenarioHeard, frontHeard } = context;
  const fromBehind = seenFromBehind(style, context.poseHeard);
  // Offered only when there is a back to copy — and kept on screen while chosen,
  // so a photo taken away never hides the answer that now needs changing.
  const angles = entry.angles.filter(
    (angle) => angle !== "de_costas" || outfit.backs || style.angle === "de_costas",
  );
  // What the engine would do if nobody chose — said on the chip that leaves it
  // to the engine, so «o motor escolhe» is never a closed box.
  const autoFrame = resolveFrame({ ...style, frame: null }, outfit);
  const autoMirror = resolveMirror({ choice: { ...style, mirror: null }, outfit, scenarioHeard });

  return (
    <>
      {asksFrame(style.key) && !context.poseHeard ? (
        <div>
          <ChoiceRow
            label={copy.frame}
            auto={
              autoFrame === "corpo_inteiro"
                ? copy.frameAuto.corpo_inteiro
                : copy.frameAuto.ate_a_barra
            }
            options={FRAME_KEYS}
            labels={FRAME_LABELS}
            value={style.frame}
            onChange={(frame) => onChange({ ...style, frame })}
          />
          {!frontHeard && needsPlainFootwear(style, outfit) ? (
            <p className="mt-1 text-[10px] leading-snug text-ink-faint">{copy.plainFootwear}</p>
          ) : null}
        </div>
      ) : null}

      {asksMirror(style.key) && outfit.pieces > 0 && !fromBehind ? (
        outfit.backs ? (
          <ChoiceRow
            label={copy.mirror}
            auto={copy.mirrorAuto(autoMirror === "com")}
            options={MIRROR_KEYS}
            labels={MIRROR_LABELS}
            value={style.mirror}
            onChange={(mirror) => onChange({ ...style, mirror })}
          />
        ) : (
          <p className="text-[10px] leading-snug text-ink-faint" data-mirror-hint>
            {copy.mirrorNeedsBack(outfit.missingBack[0] ?? "")}
          </p>
        )
      ) : null}

      {context.poseHeard ? (
        <p className="text-[10px] leading-snug text-ink-faint">{copy.poseRules}</p>
      ) : angles.length > 1 ? (
        <ChoiceRow
          label={copy.angle}
          auto={copy.auto}
          options={angles}
          labels={ANGLE_LABELS}
          value={style.angle}
          onChange={(angle) => onChange({ ...style, angle })}
        />
      ) : null}

      {context.scenarioHeard ? (
        <p className="text-[10px] leading-snug text-ink-faint">{copy.scenarioFromCard}</p>
      ) : frontHeard ? null : (
        <ChoiceRow
          label={copy.scenario}
          auto={copy.auto}
          options={SCENARIO_KEYS}
          labels={SCENARIO_LABELS}
          value={style.scenario}
          onChange={(scenario) => onChange({ ...style, scenario })}
        />
      )}

      {entry.showsBody && !context.hasIdentity && !frontHeard ? (
        <ChoiceRow
          label={copy.body}
          auto={copy.auto}
          options={BODY_KEYS}
          labels={BODY_LABELS}
          value={style.body}
          onChange={(body) => onChange({ ...style, body })}
        />
      ) : null}

      {isPhotographicVisual(context.visualKey) ? (
        <ChoiceRow
          label={copy.finish}
          auto={`${copy.autoFinish} (${FINISH_LABELS[entry.finish]})`}
          options={FINISH_KEYS}
          labels={FINISH_LABELS}
          value={style.finish}
          onChange={(finish) => onChange({ ...style, finish })}
        />
      ) : (
        <p className="text-[10px] leading-snug text-ink-faint">{copy.drawingPausesFinish}</p>
      )}
    </>
  );
}

/**
 * «Personagem» — the `@` for whoever does not know the `@`.
 *
 * It writes the mention into the text and holds nothing of its own: the sentence
 * stays the only place that says who is in the picture, so the list and the `@`
 * can never disagree. Only the characters that work in this client are offered,
 * like the suggestion list of the prompt field.
 */
export function CharacterSelect({
  id,
  prompt,
  cardPrompt = "",
  disabled,
  onChange,
}: {
  id: string;
  prompt: string;
  /** The words of the wired Prompt cards: a `@` there already says who it is. */
  cardPrompt?: string;
  disabled: boolean;
  onChange: (prompt: string) => void;
}) {
  const characters = useEntitiesStore((state) => state.characters);
  const order = useEntitiesStore((state) => state.order);
  const linkedIds = useEntitiesStore((state) => state.linkedIds);

  const offered = order
    .map((characterId) => characters[characterId])
    .filter((character) => character !== undefined && linkedIds.has(character.id));
  const fromCard = distinctHandles(findMentions(cardPrompt));
  const mentioned = [...new Set([...distinctHandles(findMentions(prompt)), ...fromCard])];

  if (offered.length === 0 && mentioned.length === 0) return null;

  const many = mentioned.length > 1;
  const current = mentioned[0] ?? "";
  // Somebody typed a handle this client does not have. It stays visible, or the
  // list would claim "nobody" over a text that names someone.
  const unknown = current !== "" && !offered.some((character) => character.handle === current);

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium text-ink-muted">
        {copy.character}
      </label>
      <select
        id={id}
        value={many ? "" : current}
        disabled={disabled || many || fromCard.length > 0}
        title={fromCard.length > 0 ? copy.characterFromCard : undefined}
        onChange={(event) =>
          onChange(withMentionedHandle(prompt, event.target.value === "" ? null : event.target.value))
        }
        className={SELECT_CLASS}
      >
        <option value="">{many ? "—" : copy.characterNone}</option>
        {unknown && !many ? <option value={current}>@{current}</option> : null}
        {offered.map((character) => (
          <option
            key={character.id}
            value={character.handle}
            disabled={!character.activeVersion}
          >
            @{character.handle}
            {character.activeVersion ? "" : ` · ${copy.characterNoVersion}`}
          </option>
        ))}
      </select>
      {many ? (
        <p className="mt-1 text-[10px] leading-snug text-warning">{copy.characterManyHint}</p>
      ) : null}
    </div>
  );
}

const SELECT_CLASS =
  "nodrag w-full rounded-lg border border-line bg-surface px-1.5 py-1.5 text-xs text-ink " +
  "transition-colors hover:border-line-strong focus:border-accent focus:outline-none " +
  "disabled:cursor-not-allowed disabled:opacity-50";

/** The style of a video block: the choice, the summary, and the closed adjustments. */
export function VideoStylePanel({
  nodeId,
  style,
  fromImage,
  backInUse = false,
  onChange,
}: {
  nodeId: string;
  style: VideoStyleChoice | null;
  /** The style arrived with the connected image and nobody touched it. */
  fromImage: boolean;
  /** The picture from behind is wired in and this model receives it (E5c). */
  backInUse?: boolean;
  onChange: (style: VideoStyleChoice | null) => void;
}) {
  return (
    <section className="space-y-2">
      <StyleSelect
        id={`video-style-${nodeId}`}
        value={style?.key ?? null}
        libraryFor={nodeId}
        note={style && fromImage ? copy.fromImage : null}
        onChange={(key) => onChange(withVideoStyleKey(style, key))}
      />

      {style ? (
        <Collapsible title={copy.adjustments} note={copy.adjustmentsNote}>
          <ChoiceRow
            label={copy.movement}
            auto={copy.auto}
            options={MOVEMENT_KEYS}
            labels={MOVEMENT_LABELS}
            value={style.movement}
            onChange={(movement) => onChange({ ...style, movement })}
          />
          <ChoiceRow
            label={copy.camera}
            auto={copy.autoCamera}
            options={STYLE_MENU[style.key].cameras}
            labels={CAMERA_LABELS}
            value={style.camera}
            onChange={(camera) => onChange({ ...style, camera })}
          />
        </Collapsible>
      ) : null}

      {style?.camera === "afasta" ? (
        <p className="text-[10px] leading-snug text-warning">{copy.cameraAway}</p>
      ) : null}
      {style?.key === "provador" ? (
        <p className="text-[10px] leading-snug text-ink-faint">
          {backInUse ? copy.backFromImage : copy.backInVideo}
        </p>
      ) : null}

      {style ? (
        <p className="text-[10px] leading-snug text-ink-muted" data-style-summary>
          {videoStyleSummary(style)}
        </p>
      ) : null}
    </section>
  );
}

