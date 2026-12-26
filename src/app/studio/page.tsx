import { redirect } from "next/navigation";
import { z } from "zod";

import { Studio } from "@/components/canvas/studio";
import { parseGraph, type CanvasGraph } from "@/lib/canvas/graph";
import { openCanvas } from "@/lib/canvas/open-canvas";
import { loadCharacters, loadProjectCharacterIds } from "@/lib/entities/queries";
import { loadTikTokPosts } from "@/lib/social/publish";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isPlatformOwner } from "@/lib/system-map/owner";

const EMPTY_GRAPH: CanvasGraph = { nodes: [], edges: [] };

/**
 * Reading a photo takes a provider tens of seconds, and the extraction engine is
 * a Server Action of this page. Route segment config set on a page changes the
 * timeout of every Server Action used on it, so this is where the engine's budget
 * lives — the default ten seconds would cut a perfectly good analysis in half.
 *
 * Sixty seconds is the ceiling of the Vercel plan this project is on. The adapter
 * gives up at fifty (see lib/providers/anthropic.ts) so the failure is our own
 * clear message rather than the platform killing the request mid-flight.
 *
 * If generation later needs longer than this, the answer is not a bigger number:
 * it is the asynchronous pattern of architecture decision 1 — queue, webhook,
 * Realtime.
 *
 * ---------------------------------------------------------------------------
 * Esta linha viajou de `/` para cá em 12/08/2026, e viajar era obrigatório
 * ---------------------------------------------------------------------------
 *
 * O canvas mudou de rota para o dashboard assumir a porta da frente. Um teto de
 * tempo é **configuração de rota**: ele vale para a página onde está escrito, e
 * não para o componente que se mudou. Deixá-lo em `/` teria devolvido a extração
 * ao padrão de dez segundos — e o estrago só apareceria numa extração real, que
 * custa Sparks, morrendo no meio sem ninguém entender por quê.
 */
/**
 * De 60 para 300 em 19/12/2026: a ficha também gera imagem por Server Action
 * desta página, e o GPT Image 2 espera até 240 s (fal-image.ts). Abaixo disso a
 * plataforma mataria a geração no meio, com a imagem já paga à fal.
 */
export const maxDuration = 300;

export default async function StudioPage(props: PageProps<"/studio">) {
  const searchParams = await props.searchParams;
  const supabase = await createSupabaseServerClient();

  const { data: claims } = await supabase.auth.getClaims();

  // The proxy already turns anonymous visitors away; this keeps the page from
  // ever rendering without a verified session if that ever changes.
  if (!claims?.claims) {
    redirect("/login");
  }

  const userId = claims.claims.sub;

  // O cliente vem do endereço, e só ele. Endereço sem cliente, com um id
  // malformado ou com o de um cliente que não existe (ou não é desta conta, que
  // o RLS faz parecer o mesmo caso) volta para a tela inicial.
  //
  // Até 10/12/2026 o `?p=` desconhecido caía na primeira aba. Com o cliente
  // como caixa fechada isso virou o erro a evitar: abrir o cliente errado sem
  // ninguém pedir — `docs/plano-clientes-fluxos.md`, C1.
  const requested = z.uuid().safeParse(searchParams.p);

  if (!requested.success) {
    redirect("/");
  }

  const [projectResult, walletResult, characters, isOwner] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, status, flow_status")
      .eq("id", requested.data)
      .eq("user_id", userId)
      .is("archived_at", null)
      .maybeSingle(),
    supabase
      .from("wallets")
      .select("balance_cents")
      .eq("user_id", userId)
      .maybeSingle(),
    // Todas as personagens do usuário, e não as deste cliente: a personagem é
    // dele, e o vínculo com o cliente vem logo abaixo, em separado.
    loadCharacters(userId),
    // Só a conta dona abre o pedido montado de uma geração (15/12/2026).
    isPlatformOwner(supabase, userId),
  ]);

  const activeProject = projectResult.data;

  if (!activeProject) {
    redirect("/");
  }

  // Os fluxos do cliente (C2, 10/12/2026), na ordem da barra. Só o nome: o grafo
  // é lido de UM — o aberto —, e não dos N.
  const [flowsResult, linkedCharacterIds, tiktokPosts] = await Promise.all([
    supabase
      .from("workflows")
      .select("id, name")
      .eq("project_id", activeProject.id)
      .order("sort_order")
      .order("created_at")
      .order("id"),
    // Cliente novo nasce sem vínculos — canvas limpo E lista limpa.
    loadProjectCharacterIds(activeProject.id),
    // The line of each video card, in one read.
    isOwner ? loadTikTokPosts(userId) : [],
  ]);

  const flows = flowsResult.data ?? [];

  // O fluxo vem do endereço (`?f=`). Sem ele, malformado ou de outro cliente,
  // abre o PRIMEIRO fluxo deste cliente — o cliente já foi conferido acima, e
  // cair no primeiro fluxo dele é abrir o cliente certo, que é o que importa.
  const requestedFlow = z.uuid().safeParse(searchParams.f);
  const activeFlow =
    (requestedFlow.success ? flows.find((flow) => flow.id === requestedFlow.data) : undefined) ??
    flows[0];

  // Todo cliente nasce com um fluxo (gatilho), e o último não se exclui (WF001):
  // sem fluxo é um banco que deixou de ser o que as travas dizem.
  if (!activeFlow) {
    redirect("/");
  }

  const { data: workflow } = await supabase
    .from("workflows")
    .select("graph, version")
    .eq("id", activeFlow.id)
    .maybeSingle();

  const graph: CanvasGraph = workflow ? parseGraph(workflow.graph) : EMPTY_GRAPH;
  const version = workflow?.version ?? 1;

  // Started here and NOT awaited: the canvas is drawn without waiting for its
  // pictures, and they arrive in the same response (`lib/canvas/opening.ts`).
  const opening = openCanvas({ projectId: activeProject.id, graph, characters });

  return (
    <Studio
      project={activeProject}
      flows={flows}
      workflowId={activeFlow.id}
      userId={userId}
      graph={graph}
      version={version}
      opening={opening}
      balanceCents={walletResult.data?.balance_cents ?? 0}
      characters={characters}
      linkedCharacterIds={linkedCharacterIds}
      tiktokPosts={tiktokPosts}
      isOwner={isOwner}
    />
  );
}
