"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { t } from "@/lib/i18n/pt-BR";
import { useFlowStatus } from "@/lib/projects/status-feed";
import type { Enums } from "@/lib/supabase/database.types";
import {
  createWorkflow,
  deleteWorkflow,
  renameWorkflow,
} from "@/lib/workflows/actions";

import { DotFor } from "@/components/projects/status-dot";

export type FlowTabData = {
  id: string;
  name: string;
};

const copy = t.studio.flows;

/**
 * As abas de cima: os fluxos do cliente aberto, e só deles (C2, 10/12/2026).
 *
 * O dono, em 10/12: *«dentro do cliente, as abas seriam os fluxos dele — um
 * para Reels, outro para a sequência de stories»*
 * (`docs/plano-clientes-fluxos.md`). Trocar de fluxo é um link — o endereço
 * diz qual (`?f=`), então recarregar a página volta ao mesmo fluxo.
 *
 * - **Renomear:** dois cliques no fluxo aberto, as mesmas teclas do cliente.
 * - **Novo fluxo:** o «+» pergunta como começar (C3) — em branco ou Storyboard
 *   (Roteiro + Máquina, já conectados) —, nasce «Fluxo N», e abre.
 * - **Excluir:** o «×» do fluxo aberto, com a confirmação que diz o que se perde
 *   e o que fica. Não aparece quando o cliente só tem um fluxo — e o banco
 *   recusa assim mesmo (WF001), se alguém tentar por fora.
 * - **A bolinha** de cada fluxo (resposta 8.1 do dono): gerando, gerado, erro —
 *   ao vivo, pelo mesmo canal que mantém a do cliente.
 */
export function FlowTabs({
  projectId,
  flows,
  activeId,
}: {
  projectId: string;
  flows: FlowTabData[];
  activeId: string;
}) {
  const [choosing, setChoosing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const canDelete = flows.length > 1;
  const active = flows.find((flow) => flow.id === activeId);

  // A confirmação mora FORA da faixa que rola: `overflow-x-auto` recorta tudo
  // o que pendura para baixo dela, e a primeira versão saiu cortada, com barra
  // de rolagem (validação de tela de 11/12/2026).
  return (
    <div className="relative flex min-w-0 items-center">
      <nav
        aria-label={copy.nav}
        className="flex min-w-0 items-center gap-1 overflow-x-auto"
      >
        {flows.map((flow) =>
          flow.id === activeId ? (
            <ActiveFlow
              key={flow.id}
              projectId={projectId}
              flow={flow}
              canDelete={canDelete}
              onAskDelete={() => {
                setChoosing(false);
                setConfirming(true);
              }}
            />
          ) : (
            <Link
              key={flow.id}
              href={`/studio?p=${projectId}&f=${flow.id}`}
              className="flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm
                       text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
            >
              <FlowDot projectId={projectId} workflowId={flow.id} />
              <span className="max-w-40 truncate">{flow.name}</span>
            </Link>
          ),
        )}

        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setChoosing((open) => !open);
          }}
          title={copy.add}
          aria-haspopup="menu"
          aria-expanded={choosing}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-muted
                   transition-colors hover:bg-surface-hover hover:text-ink"
        >
          <span aria-hidden>+</span>
          <span className="sr-only">{copy.add}</span>
        </button>
      </nav>

      {choosing ? (
        <NewFlowMenu projectId={projectId} onClose={() => setChoosing(false)} />
      ) : null}

      {confirming && active ? (
        <ConfirmDeleteFlow
          projectId={projectId}
          flow={active}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </div>
  );
}

/**
 * A pergunta do «+»: como o fluxo novo começa (C3, 13/12/2026).
 *
 * Mora fora da faixa que rola, pelo mesmo motivo da confirmação de excluir. Cada
 * opção é um envio do mesmo formulário com um `template` diferente — a escolha
 * vai junto com o pedido, sem estado a mais no navegador. Fecha com Esc ou com
 * um clique fora; enquanto o pedido viaja, as duas opções ficam travadas, para
 * um clique duplo não criar dois fluxos.
 */
function NewFlowMenu({
  projectId,
  onClose,
}: {
  projectId: string;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const start = copy.start;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    function onPointer(event: PointerEvent) {
      const panel = panelRef.current;
      if (panel && event.target instanceof Node && !panel.contains(event.target)) {
        onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [onClose]);

  const options = [
    { template: "blank", label: start.blank, hint: start.blankHint },
    { template: "storyboard", label: start.storyboard, hint: start.storyboardHint },
  ] as const;

  return (
    <div
      ref={panelRef}
      role="menu"
      aria-label={start.title}
      className="absolute right-0 top-10 z-30 w-64 rounded-xl border border-line-strong
                 bg-surface p-2 shadow-2xl shadow-black/50"
    >
      <p className="px-1.5 pb-1.5 text-[10px] font-medium uppercase tracking-wide text-ink-faint">
        {busy ? start.working : start.title}
      </p>

      {options.map((option) => (
        <form
          key={option.template}
          action={createWorkflow}
          onSubmit={() => setBusy(true)}
        >
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="template" value={option.template} />
          <button
            type="submit"
            role="menuitem"
            disabled={busy}
            autoFocus={option.template === "blank"}
            className="flex w-full flex-col items-start rounded-lg px-2 py-1.5 text-left
                       transition-colors hover:bg-surface-hover focus:bg-surface-hover
                       focus:outline-none disabled:opacity-50"
          >
            <span className="text-sm text-ink">{option.label}</span>
            <span className="text-[11px] text-ink-muted">{option.hint}</span>
          </button>
        </form>
      ))}
    </div>
  );
}

function FlowDot({
  projectId,
  workflowId,
}: {
  projectId: string;
  workflowId: string;
}) {
  const status: Enums<"project_status"> = useFlowStatus(projectId, workflowId);

  return <DotFor status={status} />;
}

function ActiveFlow({
  projectId,
  flow,
  canDelete,
  onAskDelete,
}: {
  projectId: string;
  flow: FlowTabData;
  canDelete: boolean;
  onAskDelete: () => void;
}) {
  const [mode, setMode] = useState<"idle" | "renaming">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  if (mode === "renaming") {
    return (
      <form
        ref={formRef}
        action={renameWorkflow}
        onSubmit={() => setMode("idle")}
        className="shrink-0"
      >
        <input type="hidden" name="workflowId" value={flow.id} />
        <input
          name="name"
          defaultValue={flow.name}
          autoFocus
          maxLength={80}
          aria-label={copy.rename}
          onBlur={() => formRef.current?.requestSubmit()}
          onKeyDown={(event) => {
            if (event.key === "Escape") setMode("idle");
          }}
          className="h-8 w-40 rounded-lg border border-accent bg-surface-raised px-2.5
                     text-sm text-ink focus:outline-none"
        />
      </form>
    );
  }

  return (
    <div
      className="flex h-8 shrink-0 items-center gap-2 rounded-lg border border-line-strong
                 bg-surface-raised pl-2.5 pr-1"
    >
      <FlowDot projectId={projectId} workflowId={flow.id} />
      <span
        onDoubleClick={() => setMode("renaming")}
        title={`${flow.name} — ${copy.renameHint}`}
        aria-current="page"
        className="max-w-40 cursor-default truncate text-sm text-ink"
      >
        {flow.name}
      </span>
      {canDelete ? (
        <button
          type="button"
          onClick={onAskDelete}
          title={copy.remove.action}
          className="flex size-5 items-center justify-center rounded text-xs text-ink-faint
                       transition-colors hover:bg-negative/15 hover:text-negative"
        >
          <span aria-hidden>×</span>
          <span className="sr-only">{copy.remove.action}</span>
        </button>
      ) : (
        <span className="w-1" />
      )}
    </div>
  );
}

/**
 * A confirmação que diz o que fica — o mesmo desenho da do cliente, no cartão:
 * "excluir" faz qualquer pessoa supor que as imagens vão junto, e elas não vão.
 */
function ConfirmDeleteFlow({
  projectId,
  flow,
  onCancel,
}: {
  projectId: string;
  flow: FlowTabData;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const remove = copy.remove;

  return (
    <div
      role="alertdialog"
      aria-label={remove.title}
      className="absolute left-0 top-10 z-30 w-72 rounded-xl border border-negative/40
                 bg-surface p-3 shadow-2xl shadow-black/50"
    >
      <p className="text-xs font-medium text-ink">
        {remove.title} <span className="text-ink-muted">«{flow.name}»</span>
      </p>

      <div className="mt-2 rounded-lg border border-negative/40 bg-negative/5 p-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-negative">
          {remove.lostTitle}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          {remove.lost}
        </p>
      </div>

      <div className="mt-1.5 rounded-lg border border-line bg-surface-raised p-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">
          {remove.keptTitle}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          {remove.kept}
        </p>
      </div>

      <p className="mt-1.5 text-[10px] leading-relaxed text-ink-faint">
        {remove.irreversible}
      </p>

      <form
        action={deleteWorkflow}
        onSubmit={() => setBusy(true)}
        className="mt-2.5 flex items-center justify-end gap-2"
      >
        <input type="hidden" name="workflowId" value={flow.id} />
        <input type="hidden" name="projectId" value={projectId} />

        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          autoFocus
          className="rounded-lg px-2.5 py-1 text-[11px] text-ink-muted transition-colors
                     hover:bg-surface-hover hover:text-ink disabled:opacity-50"
        >
          {remove.cancel}
        </button>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-negative px-2.5 py-1 text-[11px] font-medium text-white
                     transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? remove.working : remove.confirm}
        </button>
      </form>
    </div>
  );
}
