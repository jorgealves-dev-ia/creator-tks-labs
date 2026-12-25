-- A conta do TikTok passa a ser da pessoa; cada projeto escolhe uma, ou nenhuma, por ambiente.
-- docs/plano-tiktok-contas.md, §13. O §13 vale sobre o §6.2.

alter table public.social_accounts
  -- Leva junto a chave estrangeira para projects e o índice dela.
  drop column project_id,
  add constraint social_accounts_id_user_environment_key unique (id, user_id, environment);

-- Depois do ALTER, que já trancou a tabela: se nasceu uma conta desde a leitura, nada disto fica.
do $$
begin
  if exists (select 1 from public.social_accounts) then
    raise exception 'social_accounts não está vazia: a escolha de cada projeto precisa ser convertida antes';
  end if;
end;
$$;

comment on table public.social_accounts is
  'Contas de rede social de uma pessoa. Só o servidor grava; a pessoa lê as próprias. '
  'environment separa a conta real do ensaio. docs/plano-tiktok-contas.md §13.';

-- Sem linha = projeto sem conta. As duas chaves dividem o user_id: projeto e conta são sempre da
-- mesma pessoa. O environment vem da conta, e o ensaio tem linha própria.
create table public.project_social_accounts (
  project_id  uuid not null,
  user_id     uuid not null,
  environment text not null,
  account_id  uuid not null,
  primary key (project_id, environment),
  foreign key (project_id, user_id)
    references public.projects (id, user_id) on delete cascade,
  foreign key (account_id, user_id, environment)
    references public.social_accounts (id, user_id, environment) on delete cascade
);

comment on table public.project_social_accounts is
  'A conta que cada projeto escolheu, uma por ambiente. Só o servidor grava; a pessoa lê as '
  'próprias. docs/plano-tiktok-contas.md §13.';

create index project_social_accounts_account_idx on public.project_social_accounts (account_id);

alter table public.project_social_accounts enable row level security;
revoke all on public.project_social_accounts from anon, authenticated;
grant select on public.project_social_accounts to authenticated;
grant select, insert, update, delete on public.project_social_accounts to service_role;

create policy project_social_accounts_select_own
  on public.project_social_accounts for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Gravar a conta: igual à de 20261224181204, sem o projeto e sem a resposta «other-client».
drop function public.save_social_account(uuid, uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz, boolean);

create function public.save_social_account(
  p_account_id         uuid,
  p_user_id            uuid,
  p_environment        text,
  p_open_id            text,
  p_scopes             text[],
  p_access_token       text,
  p_refresh_token      text,
  p_access_expires_at  timestamptz,
  p_refresh_expires_at timestamptz,
  p_relink             boolean
) returns text
language plpgsql set search_path = ''
as $$
declare
  -- Conta nova sem a permissão de publicar já nasce em «revoking» (§6.4, passo 7).
  v_publishes constant boolean := 'video.publish' = any (p_scopes);
  v_account   public.social_accounts;
begin
  select * into v_account
    from public.social_accounts
   where user_id = p_user_id and environment = p_environment
     and platform = 'tiktok' and open_id = p_open_id
     for update;

  if not found then
    if p_relink is not false then
      return 'changed';
    end if;
    insert into public.social_accounts
      (id, user_id, environment, open_id, scopes, status, delete_by)
    values
      (p_account_id, p_user_id, p_environment, p_open_id, p_scopes,
       case when v_publishes then 'active' else 'revoking' end,
       case when v_publishes then null else now() + interval '30 days' end)
    on conflict (user_id, environment, platform, open_id) do nothing;
    if not found then
      return 'changed';
    end if;
  elsif v_account.id <> p_account_id then
    return 'changed';
  elsif v_account.status = 'revoking' then
    return 'revoking';
  elsif (p_scopes @> v_account.scopes) is not true then
    -- Nem publicar, nem qualquer outra permissão que já tinha, pode se perder.
    return 'missing-permission';
  else
    update public.social_accounts
       set scopes = p_scopes, status = 'active', checked_at = now()
     where id = p_account_id;
  end if;

  insert into public.social_account_tokens
    (account_id, access_token, refresh_token, access_expires_at, refresh_expires_at)
  values
    (p_account_id, p_access_token, p_refresh_token, p_access_expires_at, p_refresh_expires_at)
  on conflict (account_id) do update
    set access_token = excluded.access_token,
        refresh_token = excluded.refresh_token,
        access_expires_at = excluded.access_expires_at,
        refresh_expires_at = excluded.refresh_expires_at,
        -- Uma renovação que estivesse a caminho perde a vez.
        renewal_owner = null,
        renewal_until = null;

  return 'saved';
end;
$$;

revoke all on function
  public.save_social_account(uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz, boolean)
  from public, anon, authenticated;
grant execute on function
  public.save_social_account(uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz, boolean)
  to service_role;

-- Reservar: a conta e o vídeo da mesma pessoa; o projeto do vídeo não importa mais. A assinatura
-- não muda, então as concessões ficam.
create or replace function public.reserve_social_post(
  p_post_id     uuid,
  p_user_id     uuid,
  p_environment text,
  p_account_id  uuid,
  p_asset_id    uuid,
  p_choices     jsonb
) returns text
language plpgsql set search_path = ''
as $$
begin
  perform 1 from public.social_accounts
   where id = p_account_id and user_id = p_user_id
     and environment = p_environment and status = 'active'
     for update;
  if not found then
    return 'account';
  end if;

  perform 1 from public.assets
   where id = p_asset_id and user_id = p_user_id and kind = 'video';
  if not found then
    return 'video';
  end if;

  insert into public.social_posts (id, user_id, account_id, asset_id, choices)
  values (p_post_id, p_user_id, p_account_id, p_asset_id, p_choices)
  on conflict do nothing;

  return case when found then 'reserved' else 'duplicate' end;
end;
$$;
