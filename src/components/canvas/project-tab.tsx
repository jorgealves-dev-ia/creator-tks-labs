"use client";

import { useRef, useState } from "react";

import { StatusDot } from "@/components/projects/status-dot";
import { t } from "@/lib/i18n/pt-BR";
import { renameProject } from "@/lib/projects/actions";
import type { Enums } from "@/lib/supabase/database.types";

export type ProjectTabData = {
  id: string;
  name: string;
  status: Enums<"project_status">;
  /** `projects.flow_status` — a bolinha de cada fluxo (C2). Lido, nunca confiado. */
  flow_status: unknown;
};

/**
 * O cliente aberto, na barra do canvas — e só ele.
 *
 * ---------------------------------------------------------------------------
 * Até 10/12/2026 a barra tinha uma aba para cada projeto do usuário
 * ---------------------------------------------------------------------------
 *
 * Era o item 14 do esboço — «canvas infinito com abas de projeto», como as abas
 * de um navegador. A tela inicial nasceu em 12/08 e as abas ficaram: a mesma
 * lista em dois lugares, e de dentro de um cliente se viam todos os outros. O
 * dono decidiu (`docs/plano-clientes-fluxos.md`): **o nível de cima é o
 * Cliente, e dentro dele só aparece o que é dele.** As abas passam a ser os
 * fluxos do cliente — na fase C2; até lá, a barra mostra o cliente aberto.
 *
 * **Sem link e sem excluir, de propósito.** Link para a própria página não leva
 * a lugar nenhum, e trocar de cliente é voltar pela chama. Excluir um cliente
 * apaga todos os fluxos dele: mora só na tela inicial, no cartão, com a
 * confirmação que diz o que se perde e o que fica — um «x» de 12 px na barra do
 * canvas era pouco para um gesto desse tamanho.
 *
 * Renomear continua com dois cliques, as mesmas teclas do cartão.
 */
export function ProjectTab({ project }: { project: ProjectTabData }) {
  const [renaming, setRenaming] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  if (renaming) {
    return (
      <form
        ref={formRef}
        action={renameProject}
        onSubmit={() => setRenaming(false)}
        className="shrink-0"
      >
        <input type="hidden" name="projectId" value={project.id} />
        <input
          name="name"
          defaultValue={project.name}
          autoFocus
          maxLength={80}
          aria-label={t.studio.renameProject}
          onBlur={() => formRef.current?.requestSubmit()}
          onKeyDown={(event) => {
            if (event.key === "Escape") setRenaming(false);
          }}
          className="h-8 w-44 rounded-lg border border-accent bg-surface-raised px-2.5
                     text-sm text-ink focus:outline-none"
        />
      </form>
    );
  }

  return (
    <div
      className="flex h-8 min-w-0 shrink items-center rounded-lg border border-line-strong
                 bg-surface-raised pl-2.5 pr-1"
    >
      <StatusDot projectId={project.id} serverStatus={project.status} />

      <span
        onDoubleClick={() => setRenaming(true)}
        title={`${project.name} — ${t.studio.renameHint}`}
        aria-current="page"
        className="max-w-64 cursor-default truncate px-2 text-sm text-ink"
      >
        {project.name}
      </span>
    </div>
  );
}
