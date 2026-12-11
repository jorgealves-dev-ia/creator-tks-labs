-- CLIENTES E FLUXOS · C2 — um cliente, vários fluxos.
--
-- Plano: docs/plano-clientes-fluxos.md (§5, C2), aprovado pelo dono em 10/12/2026.
--
-- ---------------------------------------------------------------------------
-- O QUE ESTA MIGRATION FAZ
-- ---------------------------------------------------------------------------
--
-- Na tela, o nível de cima é o CLIENTE (no banco, `projects`) e as abas são os
-- FLUXOS dele (no banco, `workflows`). Até aqui o banco obrigava um para um —
-- `workflows_project_id_key` — e duas funções que gravam geração descobriam o
-- canvas pelo projeto, porque só havia um. Esta migration:
--
--   1. tira a trava do um-para-um e dá ao fluxo `name` e `sort_order`. Os fluxos
--      que existem leem «Fluxo 1» pelo DEFAULT da coluna nova — nenhum UPDATE
--      neles, nada que existe é reescrito;
--   2. mantém o gatilho que cria o canvas junto com o cliente: cliente novo nasce
--      com «Fluxo 1». E um fluxo novo nasce com o próximo número e o nome
--      «Fluxo N», dados pelo banco;
--   3. põe a posse do CLIENTE nas políticas de inserir e alterar fluxo: até aqui
--      a política só conferia `user_id`, e com fluxos sendo criados pela tela
--      ela precisa conferir que o cliente também é de quem pede;
--   4. duas travas: o último fluxo de um cliente não se apaga (exceto na cascata
--      de excluir o cliente ou a conta — LGPD), e um fluxo não muda de cliente;
--   5. a bolinha por fluxo (resposta 8.1 do dono): `projects.flow_status`, um
--      mapa fluxo → estado mantido pelo MESMO gatilho da bolinha do cliente. Mora
--      na linha do cliente de propósito: `projects` já está no Realtime e só muda
--      quando uma geração muda; pôr o estado em `workflows` faria cada
--      salvamento automático do canvas (o grafo inteiro) viajar pelo Realtime;
--   6. `record_generation` e `submit_video_generation` aprendem `p_workflow_id`.
--
-- ---------------------------------------------------------------------------
-- O DINHEIRO NÃO MUDA DE LUGAR
-- ---------------------------------------------------------------------------
--
-- As duas funções são COPIADAS da última definição (20260828143000 — o corpo é
-- idêntico ao da produção por md5, conferido em 10/12/2026) e mudam em UM ponto:
-- o bloco que acha o canvas. O preço continua lido do catálogo; nenhuma função
-- passa a receber preço; a lista fechada de quem escreve no ledger continua com
-- os mesmos nomes (invariante 5). O fluxo é NOMEADO por quem chama e CONFERIDO
-- aqui — do mesmo cliente e do mesmo dono —, e o de outro cliente é recusado com
-- código próprio (GN009 / VD009) antes de qualquer débito. Sem fluxo nomeado — a
-- chamada do código de antes do deploy —, cai no primeiro fluxo do cliente, que
-- é o que acontecia. É a divisão de 10/08: pode nomear, nunca alargar.
--
-- Erros novos: GN009 · VD009 (fluxo não é deste cliente) · WF001 (o último
-- fluxo de um cliente não se apaga) · WF002 (fluxo não muda de cliente).

-- ---------------------------------------------------------------------------
-- 0. A conferência do que a migration acha — antes de mexer
-- ---------------------------------------------------------------------------

do $$
declare
  v_projetos integer;
  v_fluxos integer;
  v_sem_fluxo integer;
begin
  select count(*) into v_projetos from public.projects;
  select count(*) into v_fluxos from public.workflows;
  select count(*) into v_sem_fluxo
    from public.projects p
   where not exists (select 1 from public.workflows w where w.project_id = p.id);

  if v_fluxos <> v_projetos or v_sem_fluxo <> 0 then
    raise exception 'C2: esperava um fluxo por cliente; achei % clientes, % fluxos, % sem fluxo',
      v_projetos, v_fluxos, v_sem_fluxo;
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'workflows_project_id_key'
  ) then
    raise exception 'C2: a trava workflows_project_id_key não está onde devia';
  end if;

  raise notice 'C2 · antes: % clientes, % fluxos, nenhum cliente sem fluxo', v_projetos, v_fluxos;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. O fluxo deixa de ser único por cliente, e ganha nome e ordem
-- ---------------------------------------------------------------------------

alter table public.workflows drop constraint workflows_project_id_key;

-- ADD COLUMN com DEFAULT constante não reescreve a tabela: as linhas que já
-- existem passam a LER «Fluxo 1» e 1. Logo depois o default vira '' — e quem
-- nasce sem nome recebe «Fluxo N» do gatilho do passo 2.
alter table public.workflows
  add column name text not null default 'Fluxo 1',
  add column sort_order integer not null default 1;

alter table public.workflows
  alter column name set default '',
  add constraint workflows_name_length check (length(btrim(name)) between 1 and 80),
  add constraint workflows_sort_order_positive check (sort_order > 0);

-- A trava era também o índice de `project_id`. Sem ela, toda leitura «os fluxos
-- deste cliente» viraria varredura — e a ordem de leitura é sempre esta.
create index workflows_project_id_sort_idx
  on public.workflows (project_id, sort_order);

comment on column public.workflows.name is
  'O nome do fluxo na aba (C2, 10/12/2026). Vazio na inserção vira «Fluxo N» pelo gatilho.';
comment on column public.workflows.sort_order is
  'A posição do fluxo na barra do cliente. Dada pelo banco na inserção: o próximo número.';

-- ---------------------------------------------------------------------------
-- 2. Quem nasce: o fluxo do cliente novo, e o fluxo novo de um cliente
-- ---------------------------------------------------------------------------

-- O `on conflict (project_id)` de antes dependia da trava que acabou de sair —
-- sem ela o Postgres recusaria a instrução. Um gatilho AFTER INSERT em
-- `projects` roda uma vez por cliente novo, e ele não tem fluxo nenhum ainda.
create or replace function public.create_default_workflow()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.workflows (project_id, user_id)
  values (new.id, new.user_id);

  return new;
end;
$$;

comment on function public.create_default_workflow() is
  'Todo cliente nasce com um fluxo («Fluxo 1»), sem depender do código do app.';

create or replace function public.number_new_workflow()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- O próximo número é do banco, nunca de quem insere: duas abas criando fluxo
  -- ao mesmo tempo empatam no número, e o empate se desfaz por `created_at` na
  -- leitura — ninguém perde fluxo.
  select coalesce(max(w.sort_order), 0) + 1
    into new.sort_order
    from public.workflows w
   where w.project_id = new.project_id;

  if btrim(coalesce(new.name, '')) = '' then
    new.name := 'Fluxo ' || new.sort_order;
  end if;

  return new;
end;
$$;

revoke execute on function public.number_new_workflow() from public, anon, authenticated;

create trigger workflows_number_on_insert
  before insert on public.workflows
  for each row execute function public.number_new_workflow();

-- ---------------------------------------------------------------------------
-- 3. A posse do cliente nas políticas de fluxo
-- ---------------------------------------------------------------------------

drop policy workflows_insert_own on public.workflows;
drop policy workflows_update_own on public.workflows;

create policy workflows_insert_own
  on public.workflows for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.projects p
       where p.id = project_id
         and p.user_id = (select auth.uid())
    )
  );

create policy workflows_update_own
  on public.workflows for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.projects p
       where p.id = project_id
         and p.user_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 4. As duas travas: o último fluxo fica, e o fluxo não muda de cliente
-- ---------------------------------------------------------------------------

create or replace function public.keep_last_workflow()
returns trigger
language plpgsql
-- definer porque precisa enxergar `auth.users` (a cascata de excluir a conta),
-- que o papel `authenticated` não lê. Só lê, e só responde «pode» ou «não pode».
security definer
set search_path = ''
as $$
begin
  -- A cascata: o cliente (ou a conta inteira — LGPD) está sendo excluído, e o
  -- último fluxo vai junto. As duas linhas já não são visíveis aqui quando a
  -- exclusão veio de cima.
  if not exists (select 1 from public.projects p where p.id = old.project_id)
     or not exists (select 1 from auth.users u where u.id = old.user_id) then
    return old;
  end if;

  if not exists (
    select 1 from public.workflows w
     where w.project_id = old.project_id
       and w.id <> old.id
  ) then
    raise exception 'a client keeps at least one workflow'
      using errcode = 'WF001';
  end if;

  return old;
end;
$$;

revoke execute on function public.keep_last_workflow() from public, anon, authenticated;

create trigger workflows_keep_last
  before delete on public.workflows
  for each row execute function public.keep_last_workflow();

create or replace function public.workflow_stays_in_project()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  raise exception 'a workflow does not move to another client'
    using errcode = 'WF002';
end;
$$;

revoke execute on function public.workflow_stays_in_project() from public, anon, authenticated;

create trigger workflows_stay_in_project
  before update of project_id on public.workflows
  for each row
  when (old.project_id is distinct from new.project_id)
  execute function public.workflow_stays_in_project();

-- ---------------------------------------------------------------------------
-- 5. A bolinha por fluxo — na linha do cliente
-- ---------------------------------------------------------------------------

alter table public.projects
  add column flow_status jsonb not null default '{}'::jsonb;

comment on column public.projects.flow_status is
  'A bolinha de cada fluxo do cliente: { "<workflow id>": "generating" | '
  '"generated" | "error" | "idle" }. Projeção, mantida pelo mesmo gatilho de '
  '`status` (C2, 10/12/2026). Fluxo ausente lê como idle.';

-- A mesma regra de project_status_now, por fluxo. Copiada e não generalizada
-- porque a do cliente continua sendo a autoridade da bolinha do cartão, e mexer
-- nela não é o assunto desta migration.
create or replace function public.workflow_status_now(p_workflow uuid)
returns public.project_status
language sql
stable
security invoker
set search_path = ''
as $$
  select case
           when exists (
             select 1
               from public.generations g
              where g.workflow_id = p_workflow
                and g.status in ('queued', 'running')
           )
           then 'generating'::public.project_status
           else coalesce(
             (
               select case
                        when g.status = 'succeeded'
                        then 'generated'::public.project_status
                        else 'error'::public.project_status
                      end
                 from public.generations g
                where g.workflow_id = p_workflow
                  and g.status in ('succeeded', 'failed')
                order by g.created_at desc, g.id desc
                limit 1
             ),
             'idle'::public.project_status
           )
         end;
$$;

revoke execute on function public.workflow_status_now(uuid)
  from public, anon, authenticated;

create or replace function public.flow_status_now(p_project uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  -- Só os fluxos que têm o que mostrar: ausente lê como idle. Assim o mapa de
  -- um cliente sem geração é '{}' — e o preenchimento do passado só escreve
  -- nos clientes que já geraram alguma coisa.
  select coalesce(jsonb_object_agg(s.id::text, s.estado), '{}'::jsonb)
    from (
      select w.id, public.workflow_status_now(w.id) as estado
        from public.workflows w
       where w.project_id = p_project
    ) s
   where s.estado <> 'idle'::public.project_status;
$$;

revoke execute on function public.flow_status_now(uuid)
  from public, anon, authenticated;

-- O gatilho da bolinha do cliente, agora com a de cada fluxo na mesma escrita.
-- Uma geração muda → uma linha de `projects` atualizada → um evento de Realtime.
create or replace function public.refresh_project_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project uuid;
  v_status public.project_status;
  v_flows jsonb;
begin
  if tg_op = 'DELETE' then
    v_project := old.project_id;
  else
    v_project := new.project_id;
  end if;

  -- Geração canônica de personagem não tem projeto, e uma geração cujo projeto
  -- foi excluído fica com `project_id` nulo pelo `on delete set null`.
  if v_project is null then
    if tg_op = 'DELETE' then
      return old;
    end if;

    return new;
  end if;

  v_status := public.project_status_now(v_project);
  v_flows := public.flow_status_now(v_project);

  -- O `is distinct from` não é economia: sem ele, cada imagem de uma leva de
  -- quatro reescreveria `generated` por cima de `generated`, e cada reescrita
  -- viraria um evento de Realtime e um `updated_at` novo. A aba piscaria quatro
  -- vezes para dizer a mesma coisa.
  update public.projects p
     set status = v_status,
         flow_status = v_flows
   where p.id = v_project
     and (p.status is distinct from v_status
          or p.flow_status is distinct from v_flows);

  if tg_op = 'DELETE' then
    return old;
  end if;

  return new;
end;
$$;

comment on function public.refresh_project_status() is
  'Mantém projects.status e projects.flow_status em dia com as gerações do '
  'projeto. Projeção, como apply_ledger_transaction faz com wallets.balance_cents.';

revoke execute on function public.refresh_project_status()
  from public, anon, authenticated;

-- O passado: só a coluna nova, e só onde o mapa não é vazio. É dado NOVO numa
-- coluna NOVA — o `status` de cada cliente não é tocado (o `where` o compara e
-- ele sai igual).
update public.projects p
   set flow_status = v.flows
  from (
    select id, public.flow_status_now(id) as flows
      from public.projects
  ) v
 where p.id = v.id
   and v.flows <> '{}'::jsonb
   and p.flow_status is distinct from v.flows;

-- ---------------------------------------------------------------------------
-- 6. record_generation aprende p_workflow_id
-- ---------------------------------------------------------------------------
--
-- O drop é obrigatório: `create or replace` com assinatura DIFERENTE criaria uma
-- SEGUNDA função, e o banco ficaria com duas record_generation sobrecarregadas.
-- Mesmo passo das migrations anteriores que mexeram nesta assinatura.

drop function public.record_generation(
  uuid, public.generation_status, uuid, jsonb, jsonb,
  integer, integer, integer, uuid, uuid, text, jsonb, text,
  text, uuid, text, text, public.media_kind, text, uuid
);

create or replace function public.record_generation(
  p_model_id uuid,
  p_status public.generation_status,
  p_entity_id uuid default null,
  p_prompt_compiled jsonb default null,
  p_params jsonb default null,
  p_input_tokens integer default null,
  p_output_tokens integer default null,
  p_real_cost_cents integer default null,
  p_result_asset_id uuid default null,
  p_entity_version_id uuid default null,
  p_sheet_source text default null,
  p_summary jsonb default null,
  p_error_message text default null,
  p_prompt_user_pt text default null,
  p_project_id uuid default null,
  p_node_id text default null,
  p_image_size text default null,
  -- Nasce com default 'image': é o que faz toda chamada já publicada continuar
  -- significando exatamente o que significava.
  p_media_kind public.media_kind default 'image',
  p_job_kind text default null,
  -- De qual ficha de cena é esta geração. Nulo em tudo o que não veio de uma
  -- Máquina — e nulo é o caminho de hoje, byte a byte.
  p_scene_id uuid default null,
  -- C2 (10/12/2026): em qual FLUXO do cliente. Nulo é a chamada de antes do
  -- deploy — cai no primeiro fluxo, que é exatamente o que acontecia.
  p_workflow_id uuid default null
)
returns public.generations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_sparks integer;
  v_sized_sparks integer;
  v_charged integer;
  v_charged_cents integer;
  v_balance integer;
  v_handle text;
  v_provider_slug text;
  v_model_slug text;
  v_workflow_id uuid;
  v_scene_ordem integer;
  v_scene_titulo text;
  v_generation public.generations;
begin
  if v_user_id is null then
    raise exception 'record_generation requires an authenticated session'
      using errcode = 'insufficient_privilege';
  end if;

  -- Vídeo tem duas funções próprias porque é assíncrono: submit_video_generation
  -- cria a linha `queued` sem cobrar, complete_video_generation cobra quando o
  -- vídeo existe. Aceitar 'video' aqui seria um terceiro caminho para o mesmo
  -- dinheiro, e o primeiro a divergir seria o que ninguém testa.
  if p_media_kind = 'video' then
    raise exception 'video generations are recorded by submit/complete_video_generation'
      using errcode = 'check_violation';
  end if;

  -- -------------------------------------------------------------------------
  -- Por que `p_media_kind::text = 'text'` e não `p_media_kind = 'text'`
  -- -------------------------------------------------------------------------
  --
  -- Não é estilo. O rótulo 'text' nasce na migration anterior, e a comparação
  -- direta obrigaria o Postgres a resolver o literal como rótulo do enum — o
  -- que só é possível DEPOIS que aquele ALTER TYPE tiver commitado.
  --
  -- Se o `supabase db push` roda cada arquivo na sua própria transação, isso
  -- está garantido. Só que **a documentação do CLI não diz isso em lugar
  -- nenhum e não há flag que o controle**, ou seja: seria uma aposta em
  -- comportamento não documentado, num arquivo que roda uma vez só, na mão de
  -- outra pessoa, no meio de quatro migrations.
  --
  -- Convertendo o enum para texto, nada aqui precisa que o rótulo exista no
  -- momento em que esta função é criada. A separação em dois arquivos continua
  -- (é o que a doc do PostgreSQL exige de fato); isto é o suspensório.
  if p_media_kind::text = 'text' and p_job_kind is null then
    raise exception 'a text generation must name its job kind'
      using errcode = 'check_violation';
  end if;

  if p_media_kind::text = 'text' and p_image_size is not null then
    raise exception 'a text generation has no image size'
      using errcode = 'check_violation';
  end if;

  -- A generation for a character must be for a character the caller owns.
  -- Checked here rather than trusted from the application because security
  -- definer means RLS is not doing it for us any more.
  if p_entity_id is not null then
    select e.handle into v_handle
      from public.entities e
     where e.id = p_entity_id
       and e.user_id = v_user_id
       and e.archived_at is null;

    if v_handle is null then
      raise exception 'character not found for this user'
        using errcode = 'GN002';
    end if;
  end if;

  -- Same rule for the project: without this check, security definer would let a
  -- caller file their generation under somebody else's tab.
  --
  -- C2 (10/12/2026): a client has several workflows now, so the caller NAMES one
  -- — and the name is checked, never trusted: the workflow must belong to this
  -- very project, and the project to the caller. A workflow of another client
  -- (or of another person) is GN009, refused before any debit. A call that names
  -- none is a call from before the deploy, and it gets the first workflow of the
  -- project — what one project, one workflow always meant.
  if p_project_id is not null then
    if not exists (
      select 1 from public.projects p
       where p.id = p_project_id
         and p.user_id = v_user_id
    ) then
      raise exception 'project not found for this user'
        using errcode = 'GN004';
    end if;

    if p_workflow_id is not null then
      select w.id into v_workflow_id
        from public.workflows w
       where w.id = p_workflow_id
         and w.project_id = p_project_id;

      if v_workflow_id is null then
        raise exception 'workflow not found in this project'
          using errcode = 'GN009';
      end if;
    else
      select w.id into v_workflow_id
        from public.workflows w
       where w.project_id = p_project_id
       order by w.sort_order, w.created_at, w.id
       limit 1;

      if v_workflow_id is null then
        raise exception 'project not found for this user'
          using errcode = 'GN004';
      end if;
    end if;
  elsif p_workflow_id is not null then
    -- A workflow without its project would be a workflow nobody checked.
    raise exception 'a workflow is named together with its project'
      using errcode = 'GN009';
  end if;

  -- GN006 — a personagem tem de trabalhar neste projeto (Etapa D2).
  --
  -- Só quando os dois existem, e isso é o que mantém intactos os dois casos
  -- legítimos que não têm vínculo nenhum a consultar: a **geração canônica**,
  -- que nasce no editor da personagem e não tem projeto, e a geração de canvas
  -- **sem personagem**, que não tem quem vincular.
  --
  -- Nunca deveria disparar: a aplicação recusa antes, no passo 2, onde a recusa
  -- é de graça. Está aqui para o dia em que um caminho novo esquecer daquela
  -- linha — e nesse dia é melhor uma imagem perdida do que uma menção resolvida
  -- fora do escopo do projeto que a pagou.
  --
  -- E a partir desta migration ele vale também para o ROTEIRO, sem uma linha
  -- nova: uma ficha que menciona @luna passa o entity_id por aqui.
  if p_entity_id is not null and p_project_id is not null then
    if not exists (
      select 1
        from public.project_entities pe
       where pe.project_id = p_project_id
         and pe.entity_id = p_entity_id
    ) then
      raise exception 'character is not linked to this project'
        using errcode = 'GN006';
    end if;
  end if;

  -- GN008 — a cena tem de ser do chamador E deste projeto (Ciclo 3, D1).
  --
  -- A FK composta já recusaria a cena de outro usuário, mas com uma mensagem de
  -- constraint que ninguém consegue mostrar a alguém. Aqui a recusa tem código,
  -- e a interface tem o que dizer — a mesma doutrina dos GN001..GN007.
  --
  -- E ela pede o projeto junto de propósito: uma cena pertence a um storyboard,
  -- que pertence a um projeto. Aceitar cena sem projeto deixaria a geração de um
  -- lote arquivada fora da aba que a pagou, que é exatamente o que o GN004
  -- existe para impedir no caso geral.
  --
  -- O título e a ordem são lidos AQUI, e não na hora de escrever o extrato, por
  -- um motivo de doutrina: a frase do lançamento é composta no servidor a partir
  -- do dado, nunca do que o chamador mandou.
  if p_scene_id is not null then
    if p_project_id is null then
      raise exception 'a scene generation must name its project'
        using errcode = 'GN008';
    end if;

    select s.ordem, sb.titulo
      into v_scene_ordem, v_scene_titulo
      from public.storyboard_scenes s
      join public.storyboards sb on sb.id = s.storyboard_id
     where s.id = p_scene_id
       and s.user_id = v_user_id
       and sb.project_id = p_project_id;

    if v_scene_ordem is null then
      raise exception 'scene not found for this user in this project'
        using errcode = 'GN008';
    end if;
  end if;

  -- -------------------------------------------------------------------------
  -- O preço é sempre resposta do catálogo, e nunca do chamador. O que muda
  -- entre os dois ramos é QUAL pergunta o catálogo responde.
  -- -------------------------------------------------------------------------

  if p_media_kind::text = 'text' then
    select p.slug, m.slug
      into v_provider_slug, v_model_slug
      from public.ai_models m
      join public.ai_providers p on p.id = m.provider_id
     where m.id = p_model_id
       and m.enabled
       and p.enabled
       and 'text_gen' = any (m.capabilities);

    if v_model_slug is null then
      raise exception 'model is not an enabled text generation model'
        using errcode = 'GN003';
    end if;

    -- Sem preço-base para cair: ao contrário da imagem, não existe
    -- `ai_models.text_sparks`. Um trabalho sem linha de preço é um trabalho que
    -- não se sabe cobrar, e cobrar por adivinhação é exatamente o buraco que
    -- esta tabela fecha.
    select tp.sparks into v_sparks
      from public.ai_model_text_prices tp
     where tp.model_id = p_model_id
       and tp.job_kind = p_job_kind;

    if v_sparks is null then
      raise exception 'model has no price for this text job kind'
        using errcode = 'GN007';
    end if;
  else
    -- The price is the catalogue's answer, and the model has to actually be an
    -- image model that is switched on — for itself and for its provider.
    select m.image_sparks, p.slug, m.slug
      into v_sparks, v_provider_slug, v_model_slug
      from public.ai_models m
      join public.ai_providers p on p.id = m.provider_id
     where m.id = p_model_id
       and m.enabled
       and p.enabled
       and 'image_gen' = any (m.capabilities);

    if v_sparks is null then
      raise exception 'model is not an enabled image generation model'
        using errcode = 'GN003';
    end if;

    -- Um tamanho nomeado troca o preço-base pelo preço daquele tamanho — e, se não
    -- houver linha, **recusa**. Cair no preço-base seria entregar 4K cobrando 2K,
    -- que é precisamente o buraco que esta tabela existe para fechar. Quem não
    -- nomeia tamanho (a geração canônica) segue no preço-base, sem mudança nenhuma.
    if p_image_size is not null then
      select ip.sparks into v_sized_sparks
        from public.ai_model_image_prices ip
       where ip.model_id = p_model_id
         and ip.image_size = p_image_size;

      if v_sized_sparks is null then
        raise exception 'model has no price for this image size'
          using errcode = 'GN005';
      end if;

      v_sparks := v_sized_sparks;
    end if;
  end if;

  -- Failure is free. Everything else pays the catalogue price.
  --
  -- É a mesma linha de sempre, e é ela que cumpre o requisito 1 deste ciclo sem
  -- nada de novo: JSON inválido faz a aplicação chamar com status 'failed', e
  -- 'failed' não cobra — por este `case` e pela constraint
  -- generations_failed_is_free, que vale mesmo se o `case` fosse esquecido.
  v_charged := case when p_status = 'succeeded' then v_sparks else 0 end;
  v_charged_cents := v_charged * public.cents_per_spark();

  if v_charged > 0 then
    select w.balance_cents into v_balance
      from public.wallets w
     where w.user_id = v_user_id
       for update;

    -- The wallet constraint would abort the transaction anyway; checking first
    -- only buys a code the interface can turn into a sentence. The row is
    -- locked above so the check and the debit cannot be separated by another
    -- transaction.
    if coalesce(v_balance, 0) < v_charged_cents then
      raise exception 'insufficient balance for this generation'
        using errcode = 'GN001';
    end if;
  end if;

  insert into public.generations (
    user_id, entity_id, model_id, provider, model, params, media_kind,
    project_id, workflow_id, node_id, scene_id,
    prompt_user_pt, prompt_compiled, status, input_tokens, output_tokens,
    cost_real_cents, cost_charged_cents, sparks_charged,
    result_asset_id, entity_version_id, sheet_source, summary, error_message,
    completed_at
  )
  values (
    v_user_id, p_entity_id, p_model_id, v_provider_slug, v_model_slug,
    coalesce(p_params, '{}'::jsonb), p_media_kind,
    p_project_id, v_workflow_id, p_node_id, p_scene_id,
    p_prompt_user_pt, p_prompt_compiled, p_status, p_input_tokens, p_output_tokens,
    coalesce(p_real_cost_cents, 0), v_charged_cents, v_charged,
    p_result_asset_id, p_entity_version_id, p_sheet_source, p_summary,
    p_error_message,
    now()
  )
  returning * into v_generation;

  if v_charged > 0 then
    -- The legitimate ledger path: a signed row whose insert trigger projects the
    -- new balance onto the wallet. Identical in shape to the debit
    -- record_extraction writes, pointing at generation_id instead.
    --
    -- Which sentence the user reads is decided by the data, never by the
    -- caller: a generation with a node came from the canvas, and one without a
    -- node came from the canonical column of the editor. Saying "imagem
    -- canônica de @luna" for a scene the user directed would be a small lie
    -- printed on a financial record.
    --
    -- O ramo de texto existe pela mesma razão, e ele é obrigatório: sem ele o
    -- extrato diria "Imagem no canvas" para um roteiro, e um extrato que nomeia
    -- errado o que foi comprado é pior do que um extrato que não nomeia nada.
    --
    -- E o ramo de CENA existe pela razão mais forte de todas: a Máquina rege dez
    -- fichas com um node id só, então sem ele o extrato de um lote seriam dez
    -- linhas idênticas — e um extrato em que dez compras diferentes têm o mesmo
    -- nome não é auditável. O título é truncado em 60 porque um extrato é uma
    -- lista que se lê de relance, não um documento.
    insert into public.ledger_transactions (
      user_id, kind, amount_cents, cost_real_cents, cost_charged_cents,
      generation_id, description
    )
    values (
      v_user_id,
      'debit',
      -v_charged_cents,
      p_real_cost_cents,
      v_charged_cents,
      v_generation.id,
      case
        when p_media_kind::text = 'text' then
          case p_job_kind
            when 'cena' then 'Cena de roteiro regerada'
            when 'estruturar' then 'Roteiro estruturado'
            else 'Roteiro'
          end
          || case when v_handle is not null then ' com @' || v_handle else '' end
          || case when v_scene_ordem is not null then ' · cena ' || v_scene_ordem else '' end
        when v_scene_ordem is not null
          then 'Imagem da cena ' || v_scene_ordem || ' · «' || left(btrim(v_scene_titulo), 60) || '»'
        when p_node_id is not null and v_handle is not null
          then 'Imagem no canvas com @' || v_handle
        when p_node_id is not null then 'Imagem no canvas'
        when v_handle is not null then 'Imagem canônica de @' || v_handle
        else 'Geração de imagem'
      end
    );
  end if;

  return v_generation;
end;
$$;

comment on function public.record_generation is
  'Registra uma geração e, no sucesso, debita o ledger por ela — numa transação '
  'só. O preço é lido do catálogo e nunca aceito do chamador: '
  'ai_model_image_prices pelo tamanho nomeado, ai_models.image_sparks quando '
  'nenhum é nomeado, e ai_model_text_prices pelo tipo de trabalho quando '
  'p_media_kind = text. Vídeo NÃO passa por aqui: ele é assíncrono e tem '
  'submit/complete_video_generation. p_scene_id liga a geração a uma ficha de '
  'cena (Ciclo 3): o chamador aponta a linha, e a descrição do extrato é '
  'composta aqui a partir dela. p_workflow_id diz em qual fluxo do cliente (C2): '
  'conferido, nunca aceito; nulo cai no primeiro fluxo. Recusa com GN001 '
  '(saldo), GN002 (personagem não é do chamador), GN003 (modelo não habilitado '
  'para esta mídia), GN004 (projeto não é do chamador), GN005 (sem preço para o '
  'tamanho), GN006 (personagem não vinculada ao projeto), GN007 (sem preço para '
  'o tipo de trabalho de texto), GN008 (cena não é do chamador ou não é deste '
  'projeto) ou GN009 (fluxo não é deste projeto), para a interface explicar cada '
  'caso em português. Gêmea de public.record_extraction.';

revoke execute on function public.record_generation(
  uuid, public.generation_status, uuid, jsonb, jsonb,
  integer, integer, integer, uuid, uuid, text, jsonb, text,
  text, uuid, text, text, public.media_kind, text, uuid, uuid
) from public, anon;

grant execute on function public.record_generation(
  uuid, public.generation_status, uuid, jsonb, jsonb,
  integer, integer, integer, uuid, uuid, text, jsonb, text,
  text, uuid, text, text, public.media_kind, text, uuid, uuid
) to authenticated;

-- ---------------------------------------------------------------------------
-- 7. submit_video_generation aprende p_workflow_id
-- ---------------------------------------------------------------------------

drop function public.submit_video_generation(
  uuid, uuid, text, integer, text, text, jsonb, jsonb, jsonb, uuid
);

create or replace function public.submit_video_generation(
  p_model_id uuid,
  p_project_id uuid,
  p_node_id text,
  p_duration_seconds integer,
  p_resolution text,
  p_prompt_user_pt text default null,
  p_prompt_compiled jsonb default null,
  p_params jsonb default null,
  p_summary jsonb default null,
  p_scene_id uuid default null,
  -- C2 (10/12/2026): em qual fluxo. Nulo cai no primeiro — a chamada de antes.
  p_workflow_id uuid default null
)
returns public.generations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_provider_slug text;
  v_model_slug text;
  v_sparks integer;
  v_workflow_id uuid;
  v_balance integer;
  v_scene_ordem integer;
  v_generation public.generations;
begin
  if v_user_id is null then
    raise exception 'submit_video_generation requires an authenticated session'
      using errcode = 'insufficient_privilege';
  end if;

  -- O projeto tem de ser de quem chama. `security definer` desliga o RLS, então
  -- esta checagem é a que sobra — sem ela, alguém arquivaria a própria geração
  -- na aba de outra pessoa.
  --
  -- C2 (10/12/2026): o cliente tem vários fluxos, e quem chama NOMEIA um — e o
  -- nome é conferido, nunca aceito: o fluxo tem de ser deste projeto, e o
  -- projeto, de quem chama. Fluxo de outro cliente é VD009, antes de tudo. Sem
  -- fluxo nomeado (a chamada de antes do deploy), cai no primeiro do cliente.
  if not exists (
    select 1 from public.projects p
     where p.id = p_project_id
       and p.user_id = v_user_id
  ) then
    raise exception 'project not found for this user'
      using errcode = 'VD002';
  end if;

  if p_workflow_id is not null then
    select w.id into v_workflow_id
      from public.workflows w
     where w.id = p_workflow_id
       and w.project_id = p_project_id;

    if v_workflow_id is null then
      raise exception 'workflow not found in this project'
        using errcode = 'VD009';
    end if;
  else
    select w.id into v_workflow_id
      from public.workflows w
     where w.project_id = p_project_id
     order by w.sort_order, w.created_at, w.id
     limit 1;

    if v_workflow_id is null then
      raise exception 'project not found for this user'
        using errcode = 'VD002';
    end if;
  end if;

  -- VD008 — a cena tem de ser do chamador e deste projeto (Ciclo 3, D1).
  if p_scene_id is not null then
    select s.ordem into v_scene_ordem
      from public.storyboard_scenes s
      join public.storyboards sb on sb.id = s.storyboard_id
     where s.id = p_scene_id
       and s.user_id = v_user_id
       and sb.project_id = p_project_id;

    if v_scene_ordem is null then
      raise exception 'scene not found for this user in this project'
        using errcode = 'VD008';
    end if;
  end if;

  -- O modelo, e ele tem de ser de vídeo e estar aceso — para si e para o
  -- fornecedor dele.
  select p.slug, m.slug
    into v_provider_slug, v_model_slug
    from public.ai_models m
    join public.ai_providers p on p.id = m.provider_id
   where m.id = p_model_id
     and m.enabled
     and p.enabled
     and 'video_gen' = any (m.capabilities);

  if v_model_slug is null then
    raise exception 'model is not an enabled video generation model'
      using errcode = 'VD003';
  end if;

  -- O preço, do catálogo e só do catálogo. Sem fallback: um modelo cuja tabela
  -- não precifica esta duração não pode gerar por um preço que a gente saiba
  -- nomear — e nomear outro é como 10 segundos acabariam cobrados como 5.
  select vp.sparks into v_sparks
    from public.ai_model_video_prices vp
   where vp.model_id = p_model_id
     and vp.duration_seconds = p_duration_seconds
     and vp.resolution = p_resolution;

  if v_sparks is null then
    raise exception 'model has no price for this duration and resolution'
      using errcode = 'VD004';
  end if;

  -- Saldo conferido agora, para a recusa ser barata e amigável. Não é reserva:
  -- nada é debitado nem bloqueado, e o mesmo saldo é conferido de novo lá na
  -- frente, quando houver vídeo para pagar.
  select w.balance_cents into v_balance
    from public.wallets w
   where w.user_id = v_user_id;

  if coalesce(v_balance, 0) < v_sparks * public.cents_per_spark() then
    raise exception 'insufficient balance for this video'
      using errcode = 'VD001';
  end if;

  insert into public.generations (
    user_id, model_id, provider, model, media_kind, status,
    project_id, workflow_id, node_id, scene_id,
    prompt_user_pt, prompt_compiled, summary, params,
    cost_real_cents, cost_charged_cents, sparks_charged
  )
  values (
    v_user_id, p_model_id, v_provider_slug, v_model_slug, 'video', 'queued',
    p_project_id, v_workflow_id, p_node_id, p_scene_id,
    p_prompt_user_pt, p_prompt_compiled, p_summary,
    -- As chaves da casa vão à direita do `||` de propósito: elas vencem o que
    -- o chamador mandou. Duração e resolução decidem o preço mais tarde, então
    -- não podem ser texto vindo do navegador — são os valores que esta função
    -- acabou de validar contra o catálogo.
    coalesce(p_params, '{}'::jsonb) || jsonb_build_object(
      'duration_seconds', p_duration_seconds,
      'resolution', p_resolution,
      'endpoint', v_model_slug
    ),
    0, 0, 0
  )
  returning * into v_generation;

  return v_generation;
end;
$$;

comment on function public.submit_video_generation is
  'Cria a linha de uma geração de vídeo como queued, antes de o provedor ser '
  'chamado — e sem cobrar nada. Fila é intenção, ledger é fato (invariante 5): '
  'o saldo é conferido aqui só para a recusa ser barata, e o débito acontece em '
  'complete_video_generation, quando existe vídeo. Duração e resolução são '
  'validadas contra ai_model_video_prices e gravadas em params, de onde o preço '
  'será relido — o chamador nomeia, o catálogo precifica. p_scene_id liga o '
  'trabalho a uma ficha já na submissão. p_workflow_id diz em qual fluxo do '
  'cliente (C2): conferido, nunca aceito; nulo cai no primeiro. Recusa com VD001 '
  '(saldo), VD002 (projeto não é do chamador), VD003 (modelo não é de vídeo '
  'habilitado), VD004 (sem preço para essa duração e resolução), VD008 (cena não '
  'é do chamador ou não é deste projeto) e VD009 (fluxo não é deste projeto).';

revoke execute on function public.submit_video_generation(
  uuid, uuid, text, integer, text, text, jsonb, jsonb, jsonb, uuid, uuid
) from public, anon;

grant execute on function public.submit_video_generation(
  uuid, uuid, text, integer, text, text, jsonb, jsonb, jsonb, uuid, uuid
) to authenticated;

-- ---------------------------------------------------------------------------
-- 8. A conferência do que ficou
-- ---------------------------------------------------------------------------

do $$
declare
  v_projetos integer;
  v_fluxos integer;
  v_nomeados integer;
begin
  select count(*) into v_projetos from public.projects;
  select count(*) into v_fluxos from public.workflows;
  select count(*) into v_nomeados from public.workflows where name = 'Fluxo 1' and sort_order = 1;

  if v_nomeados <> v_fluxos then
    raise exception 'C2: % de % fluxos leem «Fluxo 1»', v_nomeados, v_fluxos;
  end if;

  raise notice 'C2 · depois: % clientes, % fluxos, todos «Fluxo 1»', v_projetos, v_fluxos;
end;
$$;
