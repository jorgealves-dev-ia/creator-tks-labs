"use client";

import { t } from "@/lib/i18n/pt-BR";
import { useProjectStatus, useProjectStatusFeed } from "@/lib/projects/status-feed";
import type { Enums } from "@/lib/supabase/database.types";

const STATUS_DOT: Record<Enums<"project_status">, string> = {
  idle: "bg-ink-faint",
  generating: "bg-warning",
  generated: "bg-positive",
  error: "bg-negative",
};

/**
 * O ponto pulsante de um cliente — gerando, gerado, erro.
 *
 * Mora aqui, e não na aba do canvas, desde 10/12/2026: o dono decidiu que ele
 * aparece **nos dois lugares** — na barra do canvas e no cartão da tela inicial
 * (resposta 8.1 do `docs/plano-clientes-fluxos.md`). Uma peça, duas telas, para
 * que o ponto nunca diga uma coisa num lugar e outra no outro.
 *
 * Ele lê o banco ao vivo e cai no valor que o servidor renderizou enquanto
 * ninguém avisou nada — a semeadura acontece num efeito, então o primeiro
 * quadro é sempre do servidor.
 *
 * A assinatura mora no ponto, e não em quem o desenha: um aviso sobre um cliente
 * re-renderiza 1,5px, e não o nome, o link e os botões ao lado.
 */
export function StatusDot({
  projectId,
  serverStatus,
}: {
  projectId: string;
  serverStatus: Enums<"project_status">;
}) {
  const status = useProjectStatus(projectId) ?? serverStatus;

  return <DotFor status={status} />;
}

/** O desenho do ponto, para quem já sabe o estado — a aba de um fluxo (C2). */
export function DotFor({ status }: { status: Enums<"project_status"> }) {
  return (
    <span className="relative flex size-1.5 shrink-0" title={t.studio.status[status]}>
      {status === "generating" ? (
        <span
          className={`absolute inline-flex size-full animate-ping rounded-full ${STATUS_DOT[status]} opacity-75`}
          aria-hidden
        />
      ) : null}
      <span className={`relative inline-flex size-1.5 rounded-full ${STATUS_DOT[status]}`} />
      <span className="sr-only">{t.studio.status[status]}</span>
    </span>
  );
}

/**
 * Abre o canal de `projects` numa tela que é servidor por inteiro.
 *
 * A tela inicial é um Server Component, e o canal é um efeito: alguém do lado do
 * navegador tem de segurá-lo. Este componente não desenha nada — existe só para
 * isso, uma vez por tela, como a barra do canvas faz do lado de lá.
 */
export function ProjectStatusListener({
  userId,
  projects,
}: {
  userId: string;
  projects: ReadonlyArray<{ id: string; status: Enums<"project_status"> }>;
}) {
  useProjectStatusFeed(userId, projects);

  return null;
}
