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
 * - **No celular** (29/12/2026) os fluxos moram na linha de baixo, entre o
 *   Arsenal e a bússola: um botão com o fluxo aberto, que abre a lista para
 *   cima, e o «+». A barra de cima não desfoca ali, senão o `fixed` daqui seria
 *   medido por ela, e não pela tela.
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
  // The flow being deleted, not a yes/no: the bar survives the change of flow,
  // and the question must not reopen over the next one.
  const [confirming, setConfirming] = useState<string | null>(null);
  /** The phone's list of flows. */
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [creating, startCreating] = useTransition();
  const [failed, setFailed] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const canDelete = flows.length > 1;
  const active = flows.find((flow) => flow.id === activeId);

  // With many flows the list scrolls, and the open one must be in sight.
  useEffect(() => {
    if (!open) return;
    navRef.current?.querySelector("[aria-current]")?.parentElement?.scrollIntoView({ block: "nearest" });
  }, [open]);

  useEffect(() => {
    if (!open && !confirming) return;
    function onPointer(event: PointerEvent) {
      const root = rootRef.current;
      // With the mouse, the confirmation waits for «Cancelar», as it always did.
      if (!root || root.contains(event.target as Node) || (!open && event.pointerType === "mouse")) return;
      // Hiding the list does not blur the name being typed, and the blur is what saves it.
      if (root.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      setOpen(false);
      if (event.pointerType !== "mouse") setConfirming(null);
    }
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, [open, confirming]);

  // `detail` 2 é o segundo clique (ou toque) de um duplo: o primeiro pode já ter
  // aberto o fluxo novo, e `creating` voltou a falso. No teclado é 0.
  function addFlow(event: MouseEvent) {
    if (creating || event.detail > 1) return;
    setOpen(false);
    setConfirming(null);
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
      ref={rootRef}
      className="relative flex min-w-0 items-center max-md:pointer-events-none max-md:fixed
                 max-md:bottom-[calc(0.75rem+env(safe-area-inset-bottom))] max-md:left-[7.75rem]
                 max-md:right-[4.25rem] max-md:justify-center max-md:*:pointer-events-auto"
    >
      <button
        type="button"
        onClick={() => {
          setConfirming(null);
          setFailed(null);
          setOpen((current) => !current);
        }}
        aria-expanded={open}
        data-flows-trigger
        className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3
                   text-sm text-ink shadow-lg shadow-black/30 md:hidden"
      >
        <FlowDot projectId={projectId} workflowId={activeId} />
        <span className="truncate">{active?.name}</span>
        <span aria-hidden className={`text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}>
          ▴
        </span>
      </button>

      <nav
        ref={navRef}
        aria-label={copy.nav}
        className={`flex min-w-0 items-center gap-1 overflow-x-auto max-md:fixed max-md:inset-x-3
                    max-md:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-md:mx-auto
                    max-md:max-h-[calc(100dvh-9rem)] max-md:max-w-80 max-md:flex-col max-md:items-stretch
                    max-md:overflow-x-hidden max-md:overflow-y-auto max-md:rounded-xl max-md:border
                    max-md:border-line-strong max-md:bg-surface max-md:p-1 max-md:shadow-2xl
                    max-md:shadow-black/50 ${open ? "" : "max-md:hidden"}`}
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
                setOpen(false);
                setConfirming(flow.id);
              }}
            />
          ) : (
            <Link
              key={flow.id}
              href={`/studio?p=${projectId}&f=${flow.id}`}
              onClick={() => {
                setFailed(null);
                setOpen(false);
                setConfirming(null);
              }}
              className="flex h-8 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm
                       text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink max-md:h-11"
            >
              <FlowDot projectId={projectId} workflowId={flow.id} />
              <span className="max-w-40 truncate max-md:max-w-none">{flow.name}</span>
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
                   aria-disabled:cursor-wait max-md:bg-surface"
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
          className="fixed inset-x-3 top-16 z-30 mx-auto flex max-w-80 items-start gap-2 rounded-xl
                     border border-negative/40 bg-surface p-3 shadow-2xl shadow-black/50 max-md:top-auto
                     max-md:bottom-[calc(4rem+env(safe-area-inset-bottom))]"
        >
          <p className="text-xs leading-relaxed text-ink">{failed}</p>
          <button
            type="button"
            onClick={() => {
              setFailed(null);
              addRef.current?.focus();
            }}
            className="min-h-6 rounded px-1.5 text-xs text-ink-muted hover:bg-surface-hover hover:text-ink
                       max-md:min-h-11"
          >
            {copy.dismiss}
          </button>
        </div>
      ) : null}

      {active && confirming === active.id ? (
        <ConfirmDeleteFlow
          projectId={projectId}
          flow={active}
          onCancel={() => setConfirming(null)}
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
          // 16 px on a phone: below that, iOS zooms the page into the field.
          className="h-8 w-40 rounded-lg border border-accent bg-surface-raised px-2.5
                     text-sm text-ink focus:outline-none max-md:h-11 max-md:w-full max-md:text-base"
        />
      </form>
    );
  }

  return (
    <div
      className="flex h-8 shrink-0 items-center gap-2 rounded-lg border border-line-strong
                 bg-surface-raised pl-2.5 pr-1 max-md:h-11 max-md:pr-0"
    >
      <FlowDot projectId={projectId} workflowId={flow.id} />
      <span
        onClick={(event) => {
          if (event.detail === 1) pressed.current = true;
        }}
        onDoubleClick={() => pressed.current && setMode("renaming")}
        title={`${flow.name} — ${copy.renameHint}`}
        aria-current="page"
        className="max-w-40 cursor-default truncate text-sm text-ink max-md:min-w-0 max-md:max-w-none max-md:flex-1"
      >
        {flow.name}
      </span>
      {/* A finger has no discoverable double click: the phone gets a button. */}
      <button
        type="button"
        onClick={() => setMode("renaming")}
        title={copy.rename}
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-lg text-ink-muted md:hidden"
      >
        <span aria-hidden>✎</span>
        <span className="sr-only">{copy.rename}</span>
      </button>
      {canDelete ? (
        <button
          type="button"
          onClick={onAskDelete}
          title={copy.remove.action}
          className="flex size-5 items-center justify-center rounded text-xs text-ink-faint
                       transition-colors hover:bg-negative/15 hover:text-negative max-md:size-11
                       max-md:shrink-0 max-md:text-lg"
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
      className="absolute left-0 top-10 z-30 w-72 rounded-xl border border-negative/40 bg-surface p-3
                 shadow-2xl shadow-black/50 max-md:fixed max-md:inset-x-3 max-md:top-auto
                 max-md:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-md:mx-auto
                 max-md:max-h-[calc(100dvh-9rem)] max-md:w-auto max-md:max-w-72 max-md:overflow-y-auto"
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
                     hover:bg-surface-hover hover:text-ink disabled:opacity-50 max-md:min-h-11 max-md:px-4
                     max-md:text-sm"
        >
          {remove.cancel}
        </button>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-negative px-2.5 py-1 text-[11px] font-medium text-white
                     transition-opacity hover:opacity-90 disabled:opacity-50 max-md:min-h-11 max-md:px-4
                     max-md:text-sm"
        >
          {busy ? remove.working : remove.confirm}
        </button>
      </form>
    </div>
  );
}
