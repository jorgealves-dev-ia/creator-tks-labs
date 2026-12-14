-- =============================================================================
-- O dono da plataforma — quem vê as telas de bastidor
-- docs/plano-mapa-sistema.md, M1 — decisão do dono de 14/12/2026
-- =============================================================================
--
-- O Mapa do sistema (/mapa) é «só para a conta do dono» (resposta 1 do plano): ele
-- mostra os caminhos de dinheiro e de código. Até hoje o produto não tinha a noção
-- de «dono» — todo usuário era igual. Esta tabela é essa noção, e nada mais:
--
--   * uma linha por conta que é dona da plataforma;
--   * o usuário lê só a própria linha (RLS) — a pergunta «sou dono?» se responde
--     sem a service role, e ninguém descobre quem mais é;
--   * nenhuma política de escrita: virar dono é migration ou SQL do Jorge, nunca
--     um clique do app.
--
-- Serve também para o que vem depois — o painel de modelos (A5 do catálogo aberto)
-- é outra tela de bastidor.
--
-- **Quem entra agora.** Hoje a plataforma tem UMA conta, e ela é a do dono. A
-- migration a cadastra sem escrever o identificador no repositório (que é público):
-- se houver exatamente uma conta, ela vira a dona; se houver mais de uma, a
-- migration PARA — escolher entre contas é decisão do Jorge, não de um script. Sem
-- conta nenhuma (o banco de ensaio), não cadastra ninguém.
--
-- Exclusão de conta (LGPD): a linha sai em cascata com o usuário.

create table public.platform_owners (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.platform_owners is
  'Contas donas da plataforma — quem vê as telas de bastidor (o Mapa do sistema, '
  'depois o painel de modelos). Só leitura da própria linha; sem política de '
  'escrita: entra por migration ou SQL do dono. docs/plano-mapa-sistema.md.';

alter table public.platform_owners enable row level security;

create policy platform_owners_select_own
  on public.platform_owners for select
  to authenticated
  using (user_id = (select auth.uid()));

do $$
declare
  v_contas integer;
begin
  select count(*) into v_contas from auth.users;

  if v_contas > 1 then
    raise exception 'platform_owners: há % contas — escolher a dona é decisão do Jorge, não da migration', v_contas;
  end if;

  insert into public.platform_owners (user_id)
  select id from auth.users;
end;
$$;
