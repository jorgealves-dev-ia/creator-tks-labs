"use client";

import { getViewportForBounds, useReactFlow } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";

import { useCanvasStore } from "@/lib/canvas/store";
import { t } from "@/lib/i18n/pt-BR";
import type { HouseStyleCard, SavedStyleCard, StyleLibrary as Library } from "@/lib/styles/library";
import {
  loadStyleLibrary,
  removeSavedStyle,
  setSavedStylePublished,
} from "@/lib/styles/library-actions";
import { useStyleLibrary, type StyleLibraryTarget } from "@/lib/styles/library-store";
import { STYLE_MENU, type StyleKey, type StylePick } from "@/lib/styles/menu";

const copy = t.styleLibrary;

/**
 * A biblioteca de estilos — docs/plano-estilos-video.md §3.5 (E4).
 *
 * Uma grade de cartões: o vídeo de exemplo tocando em silêncio ao passar o mouse,
 * a foto do produto num canto (o «antes»), o nome, uma linha do que faz, e
 * «Usar». Sem exemplo, o cartão diz isso — nenhum vídeo é gerado só para vitrine.
 */
export function StyleLibrary() {
  const target = useStyleLibrary((state) => state.target);

  return target ? <LibraryDialog target={target} /> : null;
}

function LibraryDialog({ target }: { target: StyleLibraryTarget }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = useStyleLibrary((state) => state.close);
  const [library, setLibrary] = useState<Library | null | "failed">(null);
  const [reloads, setReloads] = useState(0);
  const { screenToFlowPosition, setCenter, getZoom } = useReactFlow();

  // Um <dialog> modal vive na top layer: fica acima do editor da personagem e de
  // qualquer z-index, e o Escape fecha sozinho (a receita do seletor de referências).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    let alive = true;

    loadStyleLibrary()
      .then((result) => {
        if (alive) setLibrary(result ?? "failed");
      })
      .catch(() => {
        if (alive) setLibrary("failed");
      });

    return () => {
      alive = false;
    };
  }, [reloads]);

  function use(pick: StylePick) {
    const store = useCanvasStore.getState();

    if (target.mode === "block") {
      store.applyStylePick({ nodeId: target.nodeId, pick });
    } else {
      const { bounds } = store.addStyleFlow({
        center: screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 }),
        pick,
      });
      const { zoom } = getViewportForBounds(bounds, window.innerWidth, window.innerHeight, 0.1, 2, "80px");

      void setCenter(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, {
        zoom: Math.min(getZoom(), zoom),
        duration: 400,
      });
    }

    dialogRef.current?.close();
  }

  async function publish(card: SavedStyleCard, published: boolean) {
    if (await setSavedStylePublished({ id: card.id, published })) setReloads((n) => n + 1);
  }

  async function remove(card: SavedStyleCard) {
    if (!window.confirm(copy.removeConfirm)) return;
    if (await removeSavedStyle({ id: card.id })) setReloads((n) => n + 1);
  }

  const ready = library !== null && library !== "failed" ? library : null;

  return (
    <dialog
      ref={dialogRef}
      aria-label={copy.title}
      onClose={close}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="fixed inset-0 m-auto h-[40rem] w-full max-w-5xl overflow-hidden rounded-xl
                 border border-line bg-surface p-0 text-ink shadow-2xl shadow-black/50
                 backdrop:bg-canvas/80 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full w-full flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div>
            <h2 className="text-sm font-medium text-ink">{copy.title}</h2>
            <p className="mt-0.5 text-[11px] text-ink-faint">
              {target.mode === "block" ? copy.subtitleBlock : copy.subtitleFlow}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={copy.close}
            className="rounded-lg px-2 py-1 text-xs text-ink-faint transition-colors hover:bg-surface-hover hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" data-style-library>
          {library === null ? (
            <p className="text-xs text-ink-faint">{copy.loading}</p>
          ) : library === "failed" ? (
            <p className="text-xs text-negative">{copy.failed}</p>
          ) : null}

          {ready ? (
            <>
              <Section label={copy.house}>
                {ready.house.map((card) => (
                  <HouseCard key={card.key} card={card} onUse={use} />
                ))}
              </Section>

              {ready.team.length > 0 ? (
                <Section label={copy.team}>
                  {ready.team.map((card) => (
                    <SavedCard
                      key={card.id}
                      card={card}
                      onUse={use}
                      onPublish={ready.isOwner && card.mine ? () => void publish(card, false) : null}
                      publishLabel={copy.unpublish}
                      onRemove={card.mine ? () => void remove(card) : null}
                    />
                  ))}
                </Section>
              ) : null}

              <Section label={copy.mine}>
                {ready.mine.length === 0 ? (
                  <p className="col-span-full text-[11px] text-ink-faint">{copy.mineEmpty}</p>
                ) : (
                  ready.mine.map((card) => (
                    <SavedCard
                      key={card.id}
                      card={card}
                      onUse={use}
                      onPublish={ready.isOwner ? () => void publish(card, true) : null}
                      publishLabel={copy.publish}
                      onRemove={() => void remove(card)}
                    />
                  ))
                )}
              </Section>
            </>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mb-6" data-library-section={label}>
      <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-muted">{label}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{children}</div>
    </section>
  );
}

function housePick(key: StyleKey): StylePick {
  return { key, imageChoice: null, videoChoice: null, imageExtraPt: null, videoExtraPt: null };
}

function HouseCard({ card, onUse }: { card: HouseStyleCard; onUse: (pick: StylePick) => void }) {
  const entry = STYLE_MENU[card.key];

  return (
    <CardFrame
      kind="house"
      styleKey={card.key}
      title={entry.pt}
      line={entry.hint}
      media={card.example}
      footnote={card.example ? `${copy.exampleFrom} ${card.example.fromTitle}` : null}
      onUse={() => onUse(housePick(card.key))}
    />
  );
}

function SavedCard({
  card,
  onUse,
  onPublish,
  publishLabel,
  onRemove,
}: {
  card: SavedStyleCard;
  onUse: (pick: StylePick) => void;
  onPublish: (() => void) | null;
  publishLabel: string;
  onRemove: (() => void) | null;
}) {
  return (
    <CardFrame
      kind="saved"
      styleKey={card.baseStyle}
      title={card.title}
      line={STYLE_MENU[card.baseStyle].pt}
      media={card}
      footnote={card.published ? copy.published : null}
      onUse={() =>
        onUse({
          key: card.baseStyle,
          imageChoice: card.imageChoice,
          videoChoice: card.videoChoice,
          imageExtraPt: card.imageExtraPt,
          videoExtraPt: card.videoExtraPt,
        })
      }
      extra={
        onPublish || onRemove ? (
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            {onPublish ? (
              <button type="button" onClick={onPublish} className="text-[10px] text-accent hover:underline">
                {publishLabel}
              </button>
            ) : null}
            {onRemove ? (
              <button type="button" onClick={onRemove} className="text-[10px] text-ink-faint hover:text-negative">
                {copy.remove}
              </button>
            ) : null}
          </div>
        ) : null
      }
    />
  );
}

function CardFrame({
  kind,
  styleKey,
  title,
  line,
  media,
  footnote,
  onUse,
  extra,
}: {
  kind: "house" | "saved";
  styleKey: StyleKey;
  title: string;
  line: string;
  media: { videoUrl: string | null; beforeUrl: string | null } | null;
  footnote: string | null;
  onUse: () => void;
  extra?: React.ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const entry = STYLE_MENU[styleKey];

  return (
    <article
      data-library-card={kind}
      data-style-key={styleKey}
      data-has-example={media?.videoUrl ? "sim" : "nao"}
      className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface-raised"
      onMouseEnter={() => void videoRef.current?.play().catch(() => undefined)}
      onMouseLeave={() => videoRef.current?.pause()}
    >
      <div className="relative aspect-[4/5] w-full bg-canvas">
        {media?.videoUrl ? (
          <video
            ref={videoRef}
            src={media.videoUrl}
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : (
          // A explicação já está embaixo, no nome; aqui só a marca de que o
          // exemplo ainda não existe — nenhum vídeo é gerado só para vitrine.
          <div className="flex h-full w-full items-center justify-center p-3">
            <span className="rounded bg-surface-hover px-1.5 py-0.5 text-[10px] text-ink-faint">
              {copy.noExample}
            </span>
          </div>
        )}

        {media?.beforeUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- URL assinada do Storage, como na galeria
          <img
            src={media.beforeUrl}
            alt=""
            className="absolute bottom-2 left-2 size-12 rounded-md border border-line object-cover shadow"
          />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <h4 className="truncate text-xs font-medium text-ink" title={title}>
          {title}
        </h4>
        <p className="line-clamp-2 text-[10px] leading-snug text-ink-faint">{line}</p>
        <div className="flex flex-wrap gap-1">
          {entry.needsProduct ? <Chip text={copy.needsProduct} /> : null}
          {!entry.showsFace ? <Chip text={copy.faceless} /> : null}
          {footnote ? <Chip text={footnote} /> : null}
        </div>
        {extra}
        <button
          type="button"
          onClick={onUse}
          className="mt-auto rounded-md bg-accent px-2 py-1 text-[11px] font-medium text-canvas
                     transition-colors hover:bg-accent-hover"
        >
          {copy.use}
        </button>
      </div>
    </article>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <span className="max-w-full truncate rounded bg-surface-hover px-1.5 py-0.5 text-[10px] text-ink-muted">
      {text}
    </span>
  );
}
