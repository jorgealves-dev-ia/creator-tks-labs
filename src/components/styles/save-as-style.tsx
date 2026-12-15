"use client";

import { useState } from "react";

import { t } from "@/lib/i18n/pt-BR";
import { saveVideoAsStyle } from "@/lib/styles/library-actions";
import { STYLE_MENU, STYLE_ORDER, type StyleKey } from "@/lib/styles/menu";

const copy = t.styleLibrary.save;

/**
 * «Salvar como estilo» — no Resultado de um vídeo que agradou (E4, §3.5).
 *
 * O nome é opcional: sem ele, o motor dá um («Provador · Blusa azul-marinho»).
 * O estilo de base já vem marcado quando o vídeo nasceu de um; um vídeo de antes
 * dos estilos também pode virar exemplo — basta dizer de qual estilo ele é.
 * 0 ⚡: é uma cópia do arquivo e uma linha no banco.
 */
export function SaveAsStyle({ assetId, initialStyle }: { assetId: string; initialStyle: StyleKey | null }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [base, setBase] = useState<StyleKey | null>(initialStyle);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function save() {
    if (!base) {
      setMessage({ ok: false, text: copy.failed.invalid });
      return;
    }

    setBusy(true);
    setMessage(null);

    const result = await saveVideoAsStyle({
      assetId,
      baseStyle: base,
      ...(title.trim() ? { title: title.trim() } : {}),
    }).catch(() => ({ ok: false as const, reason: "error" as const }));

    setBusy(false);

    if (result.ok) {
      setOpen(false);
      setTitle("");
      setMessage({ ok: true, text: `${copy.saved} ${result.title}` });
    } else {
      setMessage({ ok: false, text: copy.failed[result.reason] });
    }
  }

  return (
    <div className="border-t border-line px-2 py-1.5" data-save-as-style>
      {open ? (
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium text-ink-muted">{copy.title}</p>
          <label className="block text-[10px] text-ink-faint">
            {copy.name}
            <input
              value={title}
              maxLength={60}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={copy.namePlaceholder}
              className="nodrag mt-0.5 w-full rounded-md border border-line bg-canvas px-2 py-1 text-[11px] text-ink
                         placeholder:text-ink-faint focus:border-line-strong focus:outline-none"
            />
          </label>
          <label className="block text-[10px] text-ink-faint">
            {copy.base}
            <select
              value={base ?? ""}
              onChange={(event) =>
                setBase(STYLE_ORDER.find((key) => key === event.target.value) ?? null)
              }
              className="nodrag mt-0.5 w-full rounded-md border border-line bg-canvas px-2 py-1 text-[11px] text-ink"
            >
              <option value="">—</option>
              {STYLE_ORDER.map((key) => (
                <option key={key} value={key}>
                  {STYLE_MENU[key].pt}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="nodrag rounded px-1.5 py-1 text-[10px] text-ink-faint hover:text-ink"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void save()}
              className="nodrag rounded-md bg-accent px-2 py-1 text-[10px] font-medium text-canvas
                         hover:bg-accent-hover disabled:opacity-50"
            >
              {busy ? copy.saving : copy.confirm}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setMessage(null);
          }}
          className="nodrag rounded px-1.5 py-1 text-[10px] text-ink-faint transition-colors
                     hover:bg-surface-hover hover:text-ink"
        >
          {copy.action}
        </button>
      )}

      {message ? (
        <p className={`mt-1 text-[10px] leading-snug ${message.ok ? "text-positive" : "text-negative"}`}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
