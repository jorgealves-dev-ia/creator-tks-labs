import { useRef, useState } from "react";

import type { SheetUpdater } from "@/components/character-sheet/field-row";
import { OptionSelect } from "@/components/character-sheet/option-select";
import { VisuaisEditor } from "@/components/character-sheet/visuais-editor";
import { Button } from "@/components/ui/button";
import { UPLOAD_IMAGE_TYPES } from "@/lib/assets/image-bytes";
import { IDADE_APARENTE, singleGroup } from "@/lib/character-sheet/dictionary";
import { type CharacterSheet, withValue } from "@/lib/character-sheet/schema";
import { prepareImageFile } from "@/lib/entities/prepare-image-file";
import { uploadCharacterImage } from "@/lib/entities/upload-character-image";
import { t } from "@/lib/i18n/pt-BR";

const { visual, resumo } = t.characterSheet.wizard;
const images = t.characterSheet.editor.images;

/** The base images of the photo path (P5c): the face is required; body and back help the shots without one. */
type BaseSlot = "folha_completa" | "turnaround_frente" | "turnaround_costas";

/** The quick path only supplies a visual anchor. No paid extraction or inferred DNA. */
export function PhotoIdentityStep({
  entityId,
  handle,
  sheet,
  update,
  onBusy,
  onSaveV1,
  onComplete,
}: {
  entityId: string;
  handle: string;
  sheet: CharacterSheet;
  update: SheetUpdater;
  onBusy: (busy: boolean) => void;
  onSaveV1: () => Promise<string | null>;
  onComplete: () => void;
}) {
  const [urls, setUrls] = useState<Partial<Record<BaseSlot, string>>>({});
  const [busy, setBusy] = useState<BaseSlot | "save" | "looks" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasPhoto = Boolean(sheet.imagens_canonicas.folha_completa);

  async function upload(slot: BaseSlot, file: File) {
    if (busy) return;
    setBusy(slot);
    onBusy(true);
    setError(null);
    try {
      const prepared = await prepareImageFile(file);
      if (!prepared.ok) {
        setError(prepared.reason === "too_large" ? images.tooLarge : visual.invalid);
        return;
      }
      const result = await uploadCharacterImage(entityId, slot, prepared.file);
      if (!result.ok) {
        setError(images.uploadFailed);
        return;
      }

      update((draft) => {
        draft.imagens_canonicas[slot] = result.image.assetId;
        // Only new characters created through this shortcut get the neutral outfit.
        if (slot === "folha_completa") {
          draft.padroes_variaveis.traje_canonico.valor = "compressao_esportiva";
        }
      });
      setUrls((known) => ({ ...known, [slot]: result.image.url }));
    } catch {
      setError(images.uploadFailed);
    } finally {
      setBusy(null);
      onBusy(false);
    }
  }

  async function freeze() {
    if (!hasPhoto || busy) return;
    setBusy("save");
    onBusy(true);
    try {
      setError(await onSaveV1());
    } catch {
      setError(resumo.saveFailed);
    } finally {
      setBusy(null);
      onBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-4 py-2" aria-busy={Boolean(busy)}>
      <div>
        <h3 className="text-sm font-medium text-ink">@{handle}</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">{visual.hint}</p>
      </div>
      <fieldset className="space-y-4" disabled={Boolean(busy)}>
        <PhotoButton
          label={visual.face}
          url={urls.folha_completa ?? null}
          busy={busy === "folha_completa"}
          large
          onFile={(file) => void upload("folha_completa", file)}
        />
        <div className="grid grid-cols-2 gap-2">
          <PhotoButton
            label={`${visual.body} · ${visual.optional}`}
            url={urls.turnaround_frente ?? null}
            busy={busy === "turnaround_frente"}
            onFile={(file) => void upload("turnaround_frente", file)}
          />
          <PhotoButton
            label={`${visual.back} · ${visual.optional}`}
            url={urls.turnaround_costas ?? null}
            busy={busy === "turnaround_costas"}
            onFile={(file) => void upload("turnaround_costas", file)}
          />
        </div>
        <p className="text-xs leading-relaxed text-ink-muted">{visual.roles}</p>
        <div>
          <label htmlFor="visual-age" className="mb-1.5 block text-xs font-medium text-ink-muted">
            {visual.age}
          </label>
          <OptionSelect
            id="visual-age"
            groups={singleGroup(IDADE_APARENTE)}
            value={sheet.dna_visual.idade_aparente.valor}
            onChange={(key) =>
              update((draft) => {
                const dna = draft.dna_visual;
                dna.idade_aparente = withValue(dna.idade_aparente, key);
              })
            }
          />
        </div>
      </fieldset>
      <VisuaisEditor
        entityId={entityId}
        sheet={sheet}
        update={update}
        onBusy={(looksBusy) => {
          setBusy(looksBusy ? "looks" : null);
          onBusy(looksBusy);
        }}
      />
      <p className="text-xs leading-relaxed text-ink-muted">
        {visual.neutral} {hasPhoto ? visual.ready : null}
      </p>
      {error ? <p role="alert" className="text-xs text-negative">{error}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" disabled={Boolean(busy)} className="h-9 px-3" onClick={onComplete}>
          {visual.complete}
        </Button>
        <Button disabled={!hasPhoto || Boolean(busy)} className="h-9 px-4" onClick={freeze}>
          {busy === "save" ? resumo.saving : resumo.saveV1}
        </Button>
      </div>
    </div>
  );
}

/** One base image of the photo path: the face large, body and back small beside each other. */
function PhotoButton({
  label,
  url,
  busy,
  large = false,
  onFile,
}: {
  label: string;
  url: string | null;
  busy: boolean;
  large?: boolean;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={UPLOAD_IMAGE_TYPES.join(",")}
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={`flex w-full flex-col items-center gap-2 rounded-xl border border-dashed
                   border-accent/50 bg-accent-soft text-ink transition-colors hover:border-accent
                   disabled:cursor-wait ${large ? "p-4 text-sm font-medium" : "p-2 text-xs"}`}
      >
        {url ? (
          // Private short-lived thumbnail from the same storage as the editor.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={label} className={`${large ? "h-40" : "h-24"} w-full rounded-lg object-contain`} />
        ) : null}
        <span className="font-medium">{label}</span>
        <span aria-live="polite">
          {busy ? images.uploading : url ? images.replace : visual.choose}
        </span>
        {large ? <span className="text-xs font-normal text-ink-muted">{visual.formats}</span> : null}
      </button>
    </>
  );
}
