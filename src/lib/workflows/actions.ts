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

/**
 * Como o fluxo novo começa (C3, 13/12/2026). O modelo não é gravado no banco:
 * ele viaja no endereço (`&modelo=`) e o canvas o monta uma vez, no primeiro
 * quadro do fluxo vazio — pelo mesmo gesto do «Fluxo de Storyboard» do menu
 * lateral, que já sabe posicionar o par e enquadrar a tela.
 */
const templateSchema = z.enum(["blank", "storyboard"]).catch("blank");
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
 * «Novo fluxo» — nasce à direita dos outros, e abre. Em branco ou com o modelo
 * pedido (C3): o Storyboard chega montado pelo canvas, que lê `&modelo=`.
 */
export async function createWorkflow(formData: FormData): Promise<void> {
  const { supabase, userId } = await requireSession();
  const projectId = uuid.safeParse(formData.get("projectId"));

  if (!projectId.success) {
    return;
  }

  // Sem `name`: o banco dá «Fluxo N», com N = o próximo número deste cliente.
  const { data, error } = await supabase
    .from("workflows")
    .insert({ project_id: projectId.data, user_id: userId })
    .select("id")
    .single();

  if (error || !data) {
    // Cliente de outra pessoa (a política recusa) ou que não existe: nada nasce,
    // e a tela continua onde estava.
    return;
  }

  const template = templateSchema.parse(formData.get("template"));

  revalidatePath("/studio");
  redirect(
    template === "storyboard"
      ? `${flowHref(projectId.data, data.id)}&modelo=storyboard`
      : flowHref(projectId.data, data.id),
  );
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
