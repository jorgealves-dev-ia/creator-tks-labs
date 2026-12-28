"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type MouseEvent,
} from "react";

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
 * - **Novo fluxo:** um toque no «+» — nasce vazio, «Fluxo N», e abre. O
 *   Storyboard já montado é o «Fluxo de Storyboard» do Arsenal.
 * - **Excluir:** o «×» do fluxo aberto, com a confirmação que diz o que se perde
 *   e o que fica. Não aparece quando o cliente só tem um fluxo — e o banco
 *   recusa assim mesmo (WF001), se alguém tentar por fora.
 * - **A bolinha** de cada fluxo (resposta 8.1 do dono): gerando, gerado, erro —
 *   ao vivo, pelo mesmo canal que mantém a do cliente.
 * - **No celular** a barra não tem lugar: a faixa inteira, abas e «+», fica
 *   pendurada embaixo dela, à direita do Arsenal, e some enquanto ele está
 *   aberto (senão cobriria os itens dele).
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
  const [confirming, setConfirming] = useState(false);
  const [creating, startCreating] = useTransition();
  const [failed, setFailed] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const canDelete = flows.length > 1;
  const active = flows.find((flow) => flow.id === activeId);

  // No celular a faixa é estreita, e o fluxo recém-criado nasce no fim dela.
  useEffect(() => {
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    navRef.current
      ?.querySelector("[aria-current]")
      ?.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);

  // `detail` 2 é o segundo clique (ou toque) de um duplo: o primeiro pode já ter
  // aberto o fluxo novo, e `creating` voltou a falso. No teclado é 0.
  function addFlow(event: MouseEvent) {
    if (creating || event.detail > 1) return;
    setConfirming(false);
    setFailed(null);
    startCreating(async () => {
      try {
        await createWorkflow(projectId); // só volta quando o servidor recusa
        setFailed(copy.addRefused);
      } catch (error) {
        unstable_rethrow(error); // o redirecionamento é do Next
        setFailed(copy.addUnanswered);
      }
    });
  }

  // A confirmação mora FORA da faixa que rola: `overflow-x-auto` recorta tudo
  // o que pendura para baixo dela, e a primeira versão saiu cortada, com barra
  // de rolagem (validação de tela de 11/12/2026).
  return (
    <div
      className="relative flex min-w-0 items-center max-md:absolute max-md:left-16 max-md:top-28
                 max-md:max-w-[calc(100%-4rem)] max-md:rounded-lg max-md:bg-surface
                 max-md:[.rail:hover~header_&]:invisible
                 max-md:[.rail:focus-within~header_&]:invisible"
    >
      <nav
        ref={navRef}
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
                setFailed(null);
                setConfirming(true);
              }}
            />
          ) : (
            <Link
              key={flow.id}
              href={`/studio?p=${projectId}&f=${flow.id}`}
              onClick={() => setFailed(null)}
              className="flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm
                       text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
            >
              <FlowDot projectId={projectId} workflowId={flow.id} />
              <span className="max-w-40 truncate">{flow.name}</span>
            </Link>
          ),
        )}
      </nav>

      {/* Fora da faixa que rola: com muitos fluxos, o «+» não some de vista.
          `aria-disabled`, e não `disabled`: o foco fica no botão, para quem usa
          o teclado tentar de novo. E o Enter segurado cria um só. */}
      <button
        ref={addRef}
        type="button"
        onClick={addFlow}
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.repeat) event.preventDefault();
        }}
        aria-disabled={creating}
        title={creating ? copy.adding : copy.add}
        className="ml-1 flex h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border
                   border-line-strong px-2 text-ink transition-colors hover:bg-surface-hover
                   aria-disabled:cursor-wait"
      >
        {creating ? (
          <span className="text-xs">{copy.adding}</span>
        ) : (
          <>
            <span aria-hidden className="text-xl">+</span>
            <span className="sr-only">{copy.add}</span>
          </>
        )}
      </button>

      <span role="status" className="sr-only">
        {creating ? copy.adding : ""}
      </span>

      {/* `fixed` dentro da barra (o desfoque dela é o quadro de referência):
          logo abaixo, no meio, sem sair da tela no celular. */}
      {failed ? (
        <div
          role="alert"
          className="fixed inset-x-3 top-16 max-md:top-40 z-30 mx-auto flex max-w-80 items-start gap-2 rounded-xl
                     border border-negative/40 bg-surface p-3 shadow-2xl shadow-black/50"
        >
          <p className="text-xs leading-relaxed text-ink">{failed}</p>
          <button
            type="button"
            onClick={() => {
              setFailed(null);
              addRef.current?.focus();
            }}
            className="min-h-6 rounded px-1.5 text-xs text-ink-muted hover:bg-surface-hover hover:text-ink"
          >
            {copy.dismiss}
          </button>
        </div>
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
  // Só renomeia se o primeiro clique do duplo também foi neste nome: o segundo
  // clique de um duplo no «+» cai na aba que acabou de nascer.
  const pressed = useRef(false);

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
        onClick={(event) => {
          if (event.detail === 1) pressed.current = true;
        }}
        onDoubleClick={() => pressed.current && setMode("renaming")}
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
      className="absolute left-0 top-10 z-30 w-72 rounded-xl border max-md:top-14 max-md:w-64 border-negative/40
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
