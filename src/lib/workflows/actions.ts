"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Os fluxos de um cliente — criar, renomear, excluir (C2, 10/12/2026).
 *
 * Na tela, o cliente é a caixa e os fluxos são as abas dele
 * (`docs/plano-clientes-fluxos.md`). No banco, `workflows`: o número e o nome
 * de um fluxo novo («Fluxo N») são dados pelo gatilho `number_new_workflow`,
 * nunca por quem insere, e a política de inserir confere que o cliente é de
 * quem pede. Excluir o último fluxo de um cliente o banco recusa (WF001) — o
 * botão nem aparece quando só há um, e a recusa é o cinto.
 *
 * Cada ação confere a sessão de novo: uma Server Action é um endpoint HTTP
 * público e não pode depender de o proxy ter barrado o anônimo.
 */

const uuid = z.uuid();

const flowNameSchema = z.string().trim().min(1).max(80);

async function requireSession() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    redirect("/login");
  }

  return { supabase, userId };
}

/** O endereço de um fluxo: o cliente e, quando há, qual fluxo dele. */
function flowHref(projectId: string, workflowId?: string): string {
  return workflowId ? `/studio?p=${projectId}&f=${workflowId}` : `/studio?p=${projectId}`;
}

/**
 * «Novo fluxo» — nasce vazio, à direita dos outros, e abre. Quando dá certo
 * redireciona; só devolve valor quando recusa.
 */
export async function createWorkflow(projectId: string): Promise<"refused"> {
  const { supabase, userId } = await requireSession();
  const project = uuid.safeParse(projectId);

  if (!project.success) {
    return "refused";
  }

  // Sem `name`: o banco dá «Fluxo N», com N = o próximo número deste cliente.
  const { data, error } = await supabase
    .from("workflows")
    .insert({ project_id: project.data, user_id: userId })
    .select("id")
    .single();

  if (error || !data) {
    // Cliente de outra pessoa (a política recusa), que não existe, ou o banco
    // não respondeu com sucesso: a tela diz. Um erro aqui não garante que nada
    // foi gravado.
    return "refused";
  }

  revalidatePath("/studio");
  redirect(flowHref(project.data, data.id));
}

export async function renameWorkflow(formData: FormData): Promise<void> {
  const { supabase } = await requireSession();
  const workflowId = uuid.safeParse(formData.get("workflowId"));
  const name = flowNameSchema.safeParse(formData.get("name"));

  if (!workflowId.success || !name.success) {
    return;
  }

  // O RLS limita a linha ao dono; a política de alterar confere também o
  // cliente, e a trava WF002 impede o fluxo de mudar de cliente.
  await supabase.from("workflows").update({ name: name.data }).eq("id", workflowId.data);

  revalidatePath("/studio");
}

/**
 * Excluir um fluxo. As imagens e o extrato ficam: a geração perde só o ponteiro
 * para o fluxo (`ON DELETE SET NULL`), continua do cliente e na galeria, e o
 * ledger nem é tocado. Depois, abre o primeiro fluxo do cliente.
 */
export async function deleteWorkflow(formData: FormData): Promise<void> {
  const { supabase } = await requireSession();
  const workflowId = uuid.safeParse(formData.get("workflowId"));
  const projectId = uuid.safeParse(formData.get("projectId"));

  if (!workflowId.success || !projectId.success) {
    return;
  }

  // O último fluxo o banco recusa (WF001), e a recusa deixa tudo como estava —
  // a tela volta para o mesmo cliente, com o fluxo de pé.
  await supabase
    .from("workflows")
    .delete()
    .eq("id", workflowId.data)
    .eq("project_id", projectId.data);

  revalidatePath("/studio");
  redirect(flowHref(projectId.data));
}
