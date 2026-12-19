"use client";

import { useEffect, useRef, useState } from "react";

import type { SheetUpdater } from "@/components/character-sheet/field-row";
import { UPLOAD_IMAGE_TYPES } from "@/lib/assets/image-bytes";
import { MAX_VISUAIS, type CharacterSheet } from "@/lib/character-sheet/schema";
import { loadCanonicalImageUrls, type VisualImageRole } from "@/lib/entities/image-actions";
import { prepareImageFile } from "@/lib/entities/prepare-image-file";
import { uploadCharacterImage } from "@/lib/entities/upload-character-image";
import { t } from "@/lib/i18n/pt-BR";

const copy = t.characterSheet.visuais;

/**
 * The key of a look, from its name: «Cobre com pérolas» → `cobre-com-perolas`.
 * Derived once and frozen — renaming a look later keeps the key, so a block that
 * chose it keeps choosing the same images.
 */
export function visualKeyFrom(name: string, taken: readonly string[]): string {
  const base =
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 26)
      .replace(/-+$/g, "") || "visual";
  let key = base;
  for (let n = 2; taken.includes(key); n++) key = `${base}-${n}`;
  return key;
}

type Draft = { nome: string; rosto: string | null; corpo: string | null };

/**
 * The looks of the character (P5c, docs/plano-provador-virtual.md §8.4): a name,
 * a face and, if there is one, a body. Only images — the name is for the person
 * choosing, and no word of a look reaches the request. Edits go to the draft;
 * saving a version freezes them, like everything else in the sheet.
 */
export function VisuaisEditor({
  entityId,
  sheet,
  update,
  readOnly = false,
  onBusy,
}: {
  entityId: string;
  sheet: CharacterSheet;
  update: SheetUpdater;
  readOnly?: boolean;
  onBusy?: (busy: boolean) => void;
}) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const looks = sheet.visuais;

  useEffect(() => {
    let cancelled = false;
    void loadCanonicalImageUrls(entityId).then((images) => {
      if (cancelled) return;
      setUrls((known) => ({
        ...Object.fromEntries(images.map((image) => [image.assetId, image.url])),
        ...known,
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [entityId]);

  /** Uploads one picture and hands back its asset id, or says why not. */
  async function send(role: VisualImageRole, file: File, slot: string): Promise<string | null> {
    if (busy) return null;
    setBusy(slot);
    onBusy?.(true);
    setError(null);
    try {
      const prepared = await prepareImageFile(file);
      if (!prepared.ok) {
        setError(prepared.reason === "too_large" ? copy.tooLarge : copy.invalid);
        return null;
      }
      const result = await uploadCharacterImage(entityId, role, prepared.file);
      if (!result.ok) {
        setError(copy.uploadFailed);
        return null;
      }
      setUrls((known) => ({ ...known, [result.image.assetId]: result.image.url }));
      return result.image.assetId;
    } catch {
      setError(copy.uploadFailed);
      return null;
    } finally {
      setBusy(null);
      onBusy?.(false);
    }
  }

  function confirm() {
    if (!draft) return;
    const nome = draft.nome.trim();
    if (!nome) return;
    if (looks.some((look) => look.nome.trim().toLowerCase() === nome.toLowerCase())) {
      setError(copy.nameTaken);
      return;
    }
    if (!draft.rosto) {
      setError(copy.needsFace);
      return;
    }
    const { rosto, corpo } = draft;
    update((sheetDraft) => {
      sheetDraft.visuais.push({
        chave: visualKeyFrom(nome, sheetDraft.visuais.map((look) => look.chave)),
        nome: nome.slice(0, 40),
        rosto,
        corpo,
      });
    });
    setDraft(null);
    setError(null);
  }

  return (
    <section className="space-y-2" aria-busy={busy !== null}>
      <div>
        <h4 className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">{copy.title}</h4>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-faint">{copy.hint}</p>
      </div>

      {looks.map((look, index) => (
        <div key={look.chave} className="rounded-lg border border-line p-2">
          <div className="flex items-center gap-2">
            <input
              aria-label={copy.name}
              value={look.nome}
              maxLength={40}
              disabled={readOnly}
              onChange={(event) => {
                const nome = event.target.value;
                update((sheetDraft) => {
                  const entry = sheetDraft.visuais[index];
                  if (entry && nome.trim()) entry.nome = nome;
                });
              }}
              className="min-w-0 flex-1 rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink"
            />
            {readOnly ? null : (
              <button
                type="button"
                disabled={busy !== null}
                onClick={() =>
                  update((sheetDraft) => {
                    sheetDraft.visuais.splice(index, 1);
                  })
                }
                className="text-[11px] text-ink-faint hover:text-negative disabled:opacity-50"
              >
                {copy.remove}
              </button>
            )}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <LookImage
              label={copy.face}
              url={urls[look.rosto] ?? null}
              hasImage
              busy={busy === `${look.chave}:rosto`}
              disabled={readOnly || busy !== null}
              readOnly={readOnly}
              onFile={async (file) => {
                const id = await send("visual_rosto", file, `${look.chave}:rosto`);
                if (id) update((sheetDraft) => { const e = sheetDraft.visuais[index]; if (e) e.rosto = id; });
              }}
            />
            <LookImage
              label={copy.body}
              url={look.corpo ? urls[look.corpo] ?? null : null}
              hasImage={look.corpo !== null}
              busy={busy === `${look.chave}:corpo`}
              disabled={readOnly || busy !== null}
              readOnly={readOnly}
              onFile={async (file) => {
                const id = await send("visual_corpo", file, `${look.chave}:corpo`);
                if (id) update((sheetDraft) => { const e = sheetDraft.visuais[index]; if (e) e.corpo = id; });
              }}
            />
          </div>
        </div>
      ))}

      {readOnly ? null : draft ? (
        <div className="space-y-2 rounded-lg border border-dashed border-accent/50 p-2">
          <input
            aria-label={copy.name}
            placeholder={copy.namePlaceholder}
            value={draft.nome}
            maxLength={40}
            autoFocus
            onChange={(event) => setDraft({ ...draft, nome: event.target.value })}
            className="w-full rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink"
          />
          <div className="grid grid-cols-2 gap-2">
            <LookImage
              label={copy.face}
              url={draft.rosto ? urls[draft.rosto] ?? null : null}
              hasImage={draft.rosto !== null}
              busy={busy === "novo:rosto"}
              disabled={busy !== null}
              readOnly={false}
              onFile={async (file) => {
                const id = await send("visual_rosto", file, "novo:rosto");
                if (id) setDraft((current) => (current ? { ...current, rosto: id } : current));
              }}
            />
            <LookImage
              label={copy.body}
              url={draft.corpo ? urls[draft.corpo] ?? null : null}
              hasImage={draft.corpo !== null}
              busy={busy === "novo:corpo"}
              disabled={busy !== null}
              readOnly={false}
              onFile={async (file) => {
                const id = await send("visual_corpo", file, "novo:corpo");
                if (id) setDraft((current) => (current ? { ...current, corpo: id } : current));
              }}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => {
                setDraft(null);
                setError(null);
              }}
              className="text-[11px] text-ink-faint hover:text-ink disabled:opacity-50"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              disabled={busy !== null || !draft.nome.trim() || !draft.rosto}
              onClick={confirm}
              className="rounded-md bg-accent px-2 py-1 text-[11px] font-medium text-white
                         disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copy.confirm}
            </button>
          </div>
        </div>
      ) : looks.length < MAX_VISUAIS ? (
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => setDraft({ nome: "", rosto: null, corpo: null })}
          className="text-[11px] font-medium text-accent hover:text-accent-hover disabled:opacity-50"
        >
          {copy.add}
        </button>
      ) : (
        <p className="text-[11px] text-ink-faint">{copy.limit}</p>
      )}

      {looks.length > 0 && !readOnly ? (
        <p className="text-[11px] leading-relaxed text-ink-faint">{copy.saved}</p>
      ) : null}
      {error ? <p role="alert" className="text-[11px] text-negative">{error}</p> : null}
    </section>
  );
}

function LookImage({
  label,
  url,
  hasImage,
  busy,
  disabled,
  readOnly,
  onFile,
}: {
  label: string;
  url: string | null;
  hasImage: boolean;
  busy: boolean;
  disabled: boolean;
  readOnly: boolean;
  onFile: (file: File) => void | Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div
        className={`flex aspect-[3/4] items-center justify-center overflow-hidden rounded-md text-[11px] ${
          hasImage ? "border border-line bg-surface-raised" : "border border-dashed border-line text-ink-faint"
        }`}
      >
        {url ? (
          // Short-lived signed thumbnail of a private bucket, as in the canonical column.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={label} className="size-full object-cover" />
        ) : (
          <span>{busy ? copy.uploading : hasImage ? "✓" : "—"}</span>
        )}
      </div>
      <p className="mt-1 text-center text-[11px] text-ink-muted">{label}</p>
      {readOnly ? null : (
        <>
          <input
            ref={input}
            type="file"
            accept={UPLOAD_IMAGE_TYPES.join(",")}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void onFile(file);
            }}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => input.current?.click()}
            className="mt-0.5 block w-full text-center text-[11px] text-accent hover:text-accent-hover
                       disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? copy.uploading : hasImage ? copy.replace : copy.choose}
          </button>
        </>
      )}
    </div>
  );
}
