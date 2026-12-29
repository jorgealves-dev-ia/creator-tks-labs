"use client";

import { useId } from "react";

import { Chip, ChoiceRow } from "@/components/nodes/choice-controls";
import { BlockDialog } from "@/components/nodes/pop-menu";
import {
  CLIP_CAMERAS,
  CLIP_LOOKS,
  CLIP_MUSIC_LIMIT,
  CLIP_PACES,
  CLIP_SPEAKERS,
  CLIP_SPEECH_LIMIT,
  type ClipDirections,
  type ClipSpeech,
} from "@/lib/generation/video-contract";
import { t } from "@/lib/i18n/pt-BR";

/** The two windows of «Criar um vídeo». The screen keeps keys; the sentences live on the server. */
const copy = t.clipNode;

/** «Voz e trilha»: where the voice of this video comes from, what it says, and its music. */
export function VoiceDialog({
  on,
  canSound,
  addsSound,
  soundExtra,
  text,
  speaker,
  note,
  quoted,
  music,
  boarding,
  onChange,
  onClose,
}: {
  on: boolean;
  canSound: boolean;
  /** The model has a sound switch, and choosing the voice turns it on. */
  addsSound: boolean;
  /** What turning it on adds to the price; 0 when it is already on or costs the same. */
  soundExtra: number;
  text: string;
  speaker: ClipSpeech["speaker"];
  /** The warning about the line, the same the block shows. */
  note: string | null;
  /** The text itself has words between quotation marks: with no voice chosen they still go. */
  quoted: boolean;
  music: string;
  /** In «Storyboard» an empty music field means no music; elsewhere the model decides. */
  boarding: boolean;
  onChange: (patch: { voice?: boolean; speechText?: string; speaker?: ClipSpeech["speaker"]; music?: string }) => void;
  onClose: () => void;
}) {
  const field = useId();
  const length = text.trim().length;
  const musicLength = music.trim().length;
  const soundOn = soundExtra > 0 ? copy.voice.turnsSoundOnFor(soundExtra) : copy.voice.turnsSoundOn;
  const options = [
    { value: false, title: copy.voice.none, hint: quoted ? copy.voice.noneQuoted : canSound ? copy.voice.noneMusic : copy.voice.noneHint, disabled: false },
    {
      value: true,
      title: copy.voice.model,
      hint: canSound ? copy.voice.modelHint + (addsSound ? ` ${soundOn}` : "") : copy.voice.noSound,
      disabled: !canSound,
    },
  ];

  return (
    <BlockDialog title={copy.voice.title} note={copy.voice.dialogNote} mutedNote onClose={onClose}>
      <div className="space-y-3" data-voice-dialog>
        <div className="space-y-1.5" role="radiogroup" aria-label={copy.voice.title}>
          {options.map((option) => (
            <button
              key={String(option.value)}
              type="button"
              role="radio"
              aria-checked={on === option.value}
              disabled={option.disabled && on !== option.value}
              onClick={() => onChange({ voice: option.value })}
              data-voice={option.value ? "model" : "none"}
              className={`nodrag block w-full rounded-xl border px-3 py-2.5 text-left transition-colors
                          disabled:cursor-not-allowed ${
                            on === option.value
                              ? "border-accent bg-accent/10"
                              : "border-line bg-surface-raised hover:border-line-strong"
                          }`}
            >
              <span className={`block text-sm font-medium text-ink ${option.disabled ? "opacity-50" : ""}`}>{option.title}</span>
              <span className="mt-0.5 block text-xs text-ink-muted">{option.hint}</span>
            </button>
          ))}
        </div>

        {on ? (
          <>
            <p className="text-xs text-ink-muted">{copy.voice.varies}</p>

            <div>
              <label htmlFor={field} className="mb-1 flex justify-between text-[11px] text-ink-muted">
                <span>{copy.voice.textLabel}</span>
                <span className={`tabular-nums ${length > CLIP_SPEECH_LIMIT ? "text-warning" : ""}`}>
                  {length}/{CLIP_SPEECH_LIMIT}
                </span>
              </label>
              {/* No `maxLength`: a paste is never cut in silence, or an emoji in half. */}
              <textarea
                id={field}
                rows={3}
                value={text}
                onChange={(event) => onChange({ speechText: event.target.value })}
                className="nodrag nowheel w-full resize-y rounded-lg border border-line bg-surface px-2 py-1.5
                           text-sm text-ink focus:border-accent focus:outline-none"
              />
              {length > CLIP_SPEECH_LIMIT ? (
                <p role="alert" className="text-[11px] text-warning">{copy.voice.tooLong}</p>
              ) : note ? (
                <p role="status" className="text-[11px] text-warning">{note}</p>
              ) : null}
            </div>

            <div>
              <p className="mb-1 text-[11px] text-ink-muted">{copy.voice.speakerLabel}</p>
              <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={copy.voice.speakerLabel}>
                {CLIP_SPEAKERS.map((value) => (
                  <Chip key={value} active={speaker === value} onClick={() => onChange({ speaker: value })}>
                    {copy.voice.speakers[value]}
                  </Chip>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-ink-faint">{copy.voice.speakerHints[speaker]}</p>
            </div>
          </>
        ) : null}

        <div className="border-t border-line pt-3" data-music>
          <label htmlFor={`${field}-music`} className="mb-1 flex justify-between text-[11px] text-ink-muted">
            <span>{copy.music.label}</span>
            <span className={`tabular-nums ${musicLength > CLIP_MUSIC_LIMIT ? "text-warning" : ""}`}>
              {musicLength}/{CLIP_MUSIC_LIMIT}
            </span>
          </label>
          <textarea
            id={`${field}-music`}
            rows={2}
            value={music}
            placeholder={copy.music.placeholder}
            // A model without sound takes no music; what was typed can still be erased.
            disabled={!canSound && !music}
            onChange={(event) => onChange({ music: event.target.value })}
            className="nodrag nowheel w-full resize-y rounded-lg border border-line bg-surface px-2 py-1.5
                       text-sm text-ink focus:border-accent focus:outline-none disabled:opacity-50"
          />
          <p className={`text-[11px] ${musicLength > CLIP_MUSIC_LIMIT || (music && !canSound) ? "text-warning" : "text-ink-muted"}`}>
            {!canSound
              ? copy.music.noSound
              : musicLength > CLIP_MUSIC_LIMIT
                ? copy.music.tooLong
                : `${boarding ? copy.music.hintBoard : copy.music.hint}${addsSound && !on ? ` ${soundOn}` : ""}`}
          </p>
        </div>
      </div>
    </BlockDialog>
  );
}

/** «Ajustes»: camera, pace and look. «Automático» adds nothing to the request. */
export function AdjustDialog({
  directions,
  hasPicture,
  onChange,
  onClose,
}: {
  directions: ClipDirections;
  /** With a picture the look is the picture's own. */
  hasPicture: boolean;
  onChange: (patch: Partial<Record<keyof ClipDirections, string | null>>) => void;
  onClose: () => void;
}) {
  const words = copy.adjust;

  return (
    <BlockDialog title={t.generation.block.adjustments} note={words.dialogNote} mutedNote onClose={onClose}>
      <div className="space-y-3" data-adjust-dialog>
        <ChoiceRow
          label={words.camera}
          auto={words.cameraAuto}
          options={CLIP_CAMERAS}
          labels={words.cameras}
          value={directions.camera ?? null}
          onChange={(camera) => onChange({ camera })}
        />
        <ChoiceRow
          label={words.pace}
          auto={words.auto}
          options={CLIP_PACES}
          labels={words.paces}
          value={directions.pace ?? null}
          onChange={(pace) => onChange({ pace })}
        />
        <div data-look>
          <div inert={hasPicture} className={hasPicture ? "opacity-40" : ""}>
            <ChoiceRow
              label={words.look}
              auto={words.auto}
              options={CLIP_LOOKS}
              labels={words.looks}
              value={hasPicture ? null : (directions.look ?? null)}
              onChange={(look) => onChange({ look })}
            />
          </div>
          {hasPicture ? <p className="mt-1 text-[11px] text-ink-muted">{words.lookFromPicture}</p> : null}
        </div>
      </div>
    </BlockDialog>
  );
}
