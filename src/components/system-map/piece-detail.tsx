"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { t } from "@/lib/i18n/pt-BR";
import { REPOSITORY_BLOB } from "@/lib/system-map/layout";
import { STATUS_LABEL, type SystemMap } from "@/lib/system-map/schema";

import { STATUS_DOT } from "./piece-node";

const s = t.systemMap.sections;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">{title}</h3>
      {children}
    </section>
  );
}

function SourceLink({ path, suffix }: { path: string; suffix?: string }) {
  return (
    <a
      href={`${REPOSITORY_BLOB}${path}`}
      target="_blank"
      rel="noreferrer"
      title={t.systemMap.viewSource}
      className="break-all font-mono text-[11.5px] text-ink-muted underline decoration-line-strong underline-offset-2 hover:text-ink"
    >
      {path}
      {suffix ? <span className="font-sans text-ink-faint"> § {suffix}</span> : null}
    </a>
  );
}

/**
 * The side panel of one piece: what it is, how to use it, what is missing, who it
 * talks to, and where it lives — code, database, documents. The links go to the
 * repository on GitHub, so the panel works the same from any machine.
 */
export function PieceDetail({
  map,
  pieceId,
  onSelect,
  onClose,
}: {
  map: SystemMap;
  pieceId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const piece = map.nodes.find((n) => n.id === pieceId);
  if (!piece) return null;

  const title = (id: string) => map.nodes.find((n) => n.id === id)?.title ?? id;
  const incoming = map.edges.filter((e) => e.to === piece.id);
  const outgoing = map.edges.filter((e) => e.from === piece.id);
  const label = STATUS_LABEL[piece.status];
  const layers = piece.layers.map((id) => map.layers.find((l) => l.id === id)?.title ?? id).join(" · ");

  const linkList = (edges: typeof incoming, other: "from" | "to") => (
    <ul className="flex flex-col gap-1">
      {edges.map((e) => (
        <li key={`${e.from}-${e.to}`}>
          <button
            type="button"
            onClick={() => onSelect(e[other])}
            className="text-left text-[12.5px] text-ink hover:text-accent-hover"
          >
            {title(e[other])} <span className="text-ink-faint">— {e.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="flex h-full w-[380px] shrink-0 flex-col border-l border-line bg-surface">
      <header className="flex items-start gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-base font-semibold text-ink">{piece.title}</h2>
          <span className="flex items-center gap-1.5 text-xs text-ink-muted">
            <span className={`size-1.5 rounded-full ${STATUS_DOT[piece.status]}`} aria-hidden />
            {label.mark} {label.text} · {piece.short}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto shrink-0 rounded-lg px-2 py-1 text-xs text-ink-muted hover:bg-surface-hover hover:text-ink"
        >
          {t.systemMap.close}
        </button>
      </header>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-4 text-[13px] leading-relaxed text-ink">
        {piece.screen ? (
          <Link
            href={piece.screen}
            className="self-start rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
          >
            {t.systemMap.open} ↗
          </Link>
        ) : null}

        <Section title={s.what}>
          <p>{piece.what}</p>
        </Section>
        <Section title={s.how}>
          <p>{piece.howToUse}</p>
        </Section>
        {piece.notes.length ? (
          <Section title={s.notes}>
            <ul className="list-disc pl-4 text-ink-muted">
              {piece.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </Section>
        ) : null}
        {piece.missing?.length ? (
          <Section title={s.missing}>
            <ul className="list-disc pl-4 text-warning">
              {piece.missing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Section>
        ) : null}
        {incoming.length ? <Section title={s.incoming}>{linkList(incoming, "from")}</Section> : null}
        {outgoing.length ? <Section title={s.outgoing}>{linkList(outgoing, "to")}</Section> : null}
        {piece.front ? (
          <Section title={s.front}>
            <SourceLink path={piece.front} />
          </Section>
        ) : null}
        {piece.docs.length ? (
          <Section title={s.docs}>
            <ul className="flex flex-col gap-1">
              {piece.docs.map((d) => (
                <li key={`${d.file}-${d.section ?? ""}`}>
                  <SourceLink path={d.file} suffix={d.section} />
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {piece.code.length ? (
          <Section title={s.code}>
            <ul className="flex flex-col gap-1">
              {piece.code.map((c) => (
                <li key={c}>
                  <SourceLink path={c} />
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {piece.db.length ? (
          <Section title={s.db}>
            <p className="font-mono text-[11.5px] text-ink-muted">{piece.db.join(" · ")}</p>
          </Section>
        ) : null}
        <Section title={s.layers}>
          <p className="text-ink-muted">{layers}</p>
        </Section>
      </div>
    </aside>
  );
}
