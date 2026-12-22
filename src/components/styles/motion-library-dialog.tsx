"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { categories, type MotionClip, type SavedMotion } from "@/lib/video/motion-control-model";
import { forgetMotion, listMotions, motionPreviewUrl, storeMotion } from "@/lib/video/motion-library-actions";

export function MotionPreview({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let active = true;
    const refresh = () =>
      motionPreviewUrl(id)
        .then((link) => {
          if (active) setUrl(link);
        })
        .catch(() => {
          if (active) setUrl(null);
        });
    void refresh();
    const timer = setInterval(refresh, 3300000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id]);
  return url ? (
    <video
      controls
      muted
      loop
      playsInline
      preload="metadata"
      className="mx-auto h-auto max-h-[460px] w-auto max-w-full rounded-lg bg-black object-contain"
      src={url}
      onError={() => setUrl(null)}
    />
  ) : (
    <p className="py-6 text-center">{url === null ? "Trecho indisponível" : "Abrindo trecho…"}</p>
  );
}

const input = "rounded-lg border border-line bg-surface p-2 text-xs";
export function MotionLibrary({ choose, close }: { choose: (item: MotionClip) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<SavedMotion[]>([]);
  const [status, setStatus] = useState("Carregando…");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [favorites, setFavorites] = useState(false);
  const [limit, setLimit] = useState(12);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    ref.current?.showModal();
    let active = true;
    listMotions()
      .then((rows) => {
        if (active) {
          setItems(rows);
          setStatus("");
        }
      })
      .catch(() => {
        if (active) setStatus("Falha ao abrir a biblioteca. Feche e tente novamente.");
      });
    return () => {
      active = false;
    };
  }, []);
  const visible = items.filter(
    (item) =>
      (!favorites || item.favorite) &&
      (!category || item.category === category) &&
      [item.name, item.category, item.angle, item.sequence, item.hook, item.seconds + " s"]
        .join(" ")
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase()),
  );
  async function change(item: SavedMotion, remove = false) {
    if (busy) return;
    if (
      remove &&
      !window.confirm("Remover este modelo da biblioteca? Os trechos nos projetos continuam disponíveis.")
    )
      return;
    setBusy(true);
    const ok = await (remove ? forgetMotion(item.id) : storeMotion(item)).catch(() => false);
    if (ok)
      setItems((old) =>
        remove ? old.filter((i) => i.id !== item.id) : old.map((i) => (i.id === item.id ? item : i)),
      );
    setStatus(ok ? "" : "Não foi possível salvar a alteração.");
    setBusy(false);
  }
  return createPortal(
    <dialog
      ref={ref}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      className="nodrag nowheel m-auto max-h-[85vh] w-[min(940px,94vw)] rounded-2xl border border-line bg-surface-raised p-5 text-ink backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Arsenal · Meus movimentos</h2>
        <button onClick={close} className={input}>
          Fechar
        </button>
      </div>
      <div className="my-4 flex flex-wrap gap-2">
        <input
          className={input + " flex-1"}
          placeholder="Buscar nome, ângulo, ação ou duração"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className={input}
          aria-label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          aria-pressed={favorites}
          onClick={() => setFavorites(!favorites)}
          className={input + " aria-pressed:bg-accent"}
        >
          ★ Favoritos
        </button>
      </div>
      {status && <p role="status">{status}</p>}
      {!status && !visible.length && (
        <p className="py-12 text-center text-sm text-ink-muted">
          {items.length
            ? "Nenhum movimento com esses filtros."
            : "Use o Input de Movimento e escolha “Salvar como modelo” para começar."}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {visible.slice(0, limit).map((item) => (
          <article key={item.id} className="space-y-2 rounded-xl border border-line bg-surface p-2 text-xs">
            <MotionPreview id={item.clipId} />
            <p className="break-words font-semibold">{item.name}</p>
            <p className="text-ink-muted">
              {item.category} · {item.seconds} s {item.angle}
            </p>
            {(item.hook || item.sequence) && (
              <details>
                <summary>Ficha</summary>
                <p className="whitespace-pre-wrap break-words">
                  {item.hook}
                  {"\n"}
                  {item.sequence}
                </p>
              </details>
            )}
            <button
              className="w-full rounded-lg bg-accent p-2 text-white"
              onClick={() => {
                choose(item);
                close();
              }}
            >
              Usar movimento
            </button>
            <fieldset disabled={busy} className="flex justify-between gap-1 text-ink-muted">
              <button
                aria-label="Favoritar"
                aria-pressed={item.favorite}
                onClick={() => change({ ...item, favorite: !item.favorite })}
              >
                {item.favorite ? "★" : "☆"}
              </button>
              <button
                onClick={() => {
                  const name = window.prompt("Nome do movimento", item.name)?.trim();
                  if (name) void change({ ...item, name: name.slice(0, 80) });
                }}
              >
                Renomear
              </button>
              <button onClick={() => change(item, true)}>Remover</button>
            </fieldset>
          </article>
        ))}
      </div>
      {visible.length > limit && (
        <button className={input + " mt-3 w-full"} onClick={() => setLimit((n) => n + 12)}>
          Ver mais movimentos
        </button>
      )}
    </dialog>,
    document.body,
  );
}
