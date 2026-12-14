import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { SystemMapScreen } from "@/components/system-map/system-map-screen";
import { t } from "@/lib/i18n/pt-BR";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loadSystemMap } from "@/lib/system-map/load";
import { isPlatformOwner } from "@/lib/system-map/owner";

export const metadata: Metadata = { title: t.systemMap.title };

/**
 * O Mapa do sistema — só para a conta dona da plataforma (docs/plano-mapa-sistema.md,
 * resposta 1). Quem não é dono recebe 404, e não um «sem permissão»: a tela de
 * bastidor não precisa anunciar que existe.
 *
 * `?camada=` e `?peca=` abrem o mapa já no ponto certo — é o endereço que um agente
 * cita para mostrar uma peça ao dono.
 */
export default async function MapaPage(props: PageProps<"/mapa">) {
  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();

  if (!claims?.claims) {
    redirect("/login");
  }

  if (!(await isPlatformOwner(supabase, claims.claims.sub))) {
    notFound();
  }

  const searchParams = await props.searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

  return (
    <SystemMapScreen
      map={loadSystemMap()}
      initialLayer={first(searchParams.camada) ?? null}
      initialPiece={first(searchParams.peca) ?? null}
    />
  );
}
