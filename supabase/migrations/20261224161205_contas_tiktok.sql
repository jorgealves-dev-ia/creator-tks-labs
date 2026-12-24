-- =============================================================================
-- T4a · C1b — as contas do TikTok: quatro tabelas e quatro funções
-- docs/plano-tiktok-contas.md, §6.2 e §7
-- =============================================================================
--
-- Quem grava é só o servidor (service_role), depois de provar a posse. A pessoa
-- logada lê as próprias contas e os próprios posts, e nada mais. Nada aqui toca em
-- dinheiro, e nenhum dado que já existe muda.

create table public.social_accounts (
  -- Vem do servidor: o texto cifrado do token leva o id da conta (§7).
  id           uuid        primary key,
  user_id      uuid        not null references auth.users (id) on delete cascade,
  project_id   uuid        not null,
  platform     text        not null default 'tiktok' check (platform = 'tiktok'),
  environment  text        not null check (environment in ('live', 'simulated')),
  open_id      text        not null check (length(btrim(open_id)) > 0),
  display_name text,
  username     text,
  scopes       text[]      not null,
  status       text        not null check (status in ('active', 'needs_login', 'revoking')),
  -- A última conferência boa com o TikTok.
  checked_at   timestamptz not null default now(),
  -- O «apagar até»: nasce com o Desligar, e não muda se ele for repetido.
  delete_by    timestamptz,
  created_at   timestamptz not null default now(),
  check ((status = 'revoking') = (delete_by is not null)),
  unique (id, user_id),
  -- Uma conta do TikTok só se liga a UM Cliente de cada pessoa, por ambiente.
  unique (user_id, environment, platform, open_id),
  -- Sem cascata de propósito: excluir o Cliente com conta ligada deixaria viva, no
  -- TikTok, uma autorização que ninguém mais saberia revogar.
  foreign key (project_id, user_id) references public.projects (id, user_id) on delete no action
);

comment on table public.social_accounts is
  'Contas de rede social ligadas a um Cliente. Só o servidor grava; a pessoa lê as '
  'próprias. environment separa a conta real do ensaio. docs/plano-tiktok-contas.md §6.2.';

create index social_accounts_project_idx on public.social_accounts (project_id);

create table public.social_account_tokens (
  account_id         uuid        primary key references public.social_accounts (id) on delete cascade,
  -- Cifrados pelo servidor (src/lib/social/seal.ts). A chave nunca passa pelo banco.
  access_token       text        not null,
  refresh_token      text        not null,
  access_expires_at  timestamptz not null,
  refresh_expires_at timestamptz not null,
  -- A trava de renovação, e de quem ela é.
  renewal_owner      uuid,
  renewal_until      timestamptz,
  check ((renewal_owner is null) = (renewal_until is null))
);

comment on table public.social_account_tokens is
  'Os tokens de cada conta, cifrados. Zero políticas e zero concessões à pessoa '
  'logada. docs/plano-tiktok-contas.md §7.';

create table public.social_posts (
  -- O número da cópia do vídeo que foi mostrada na prévia (§6.5).
  id           uuid        primary key,
  user_id      uuid        not null,
  account_id   uuid        not null,
  -- Sem chave estrangeira de propósito: o número fica mesmo depois de o vídeo ser
  -- apagado, e recriá-lo com o mesmo número não libera outra publicação.
  asset_id     uuid        not null,
  -- O que foi escolhido na tela: legenda, privacidade, interações, marca, selo de IA.
  choices      jsonb       not null check (jsonb_typeof(choices) = 'object'),
  publish_id   text,
  status       text        not null default 'sending'
                           check (status in ('sending', 'processing', 'published', 'failed', 'blocked', 'unknown')),
  reason       text,
  -- É também a hora do consentimento: a linha nasce do clique em Publicar.
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  foreign key (account_id, user_id) references public.social_accounts (id, user_id) on delete cascade
);

comment on table public.social_posts is
  'O que foi enviado a cada conta. Só o servidor grava; a pessoa lê os próprios. '
  'docs/plano-tiktok-contas.md §6.2.';

-- Nunca publicar duas vezes: só um «failed» libera o mesmo vídeo na mesma conta.
create unique index social_posts_once_idx on public.social_posts (account_id, asset_id)
  where status <> 'failed';
create index social_posts_user_asset_idx on public.social_posts (user_id, asset_id);

create trigger social_posts_set_updated_at
  before update on public.social_posts
  for each row execute function public.set_updated_at();

create table public.action_attempts (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  environment text        not null check (environment in ('live', 'simulated')),
  action      text        not null check (length(action) between 1 and 120),
  used        integer     not null default 1,
  expires_at  timestamptz not null,
  primary key (user_id, environment, action)
);

comment on table public.action_attempts is
  'Contador de tentativas por pessoa, ambiente e ação. Só take_action_attempt grava.';

-- -----------------------------------------------------------------------------
-- Quem pode o quê. Neste banco toda tabela nasce aberta a anon e authenticated, e
-- o RLS seria a única barreira (condição 1 da blindagem, 24/12/2026).
-- -----------------------------------------------------------------------------

alter table public.social_accounts       enable row level security;
alter table public.social_account_tokens enable row level security;
alter table public.social_posts          enable row level security;
alter table public.action_attempts       enable row level security;

revoke all on public.social_accounts, public.social_account_tokens, public.social_posts, public.action_attempts
  from anon, authenticated;
grant select on public.social_accounts, public.social_posts to authenticated;
grant select, insert, update, delete
  on public.social_accounts, public.social_account_tokens, public.social_posts, public.action_attempts
  to service_role;

create policy social_accounts_select_own
  on public.social_accounts for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy social_posts_select_own
  on public.social_posts for select
  to authenticated
  using (user_id = (select auth.uid()));

-- A T4a inteira se apoia nesta tabela para saber quem é o dono. Ninguém do app
-- escreve nela; o RLS recusava, e agora a permissão também.
revoke all on public.platform_owners from anon, authenticated;
grant select on public.platform_owners to authenticated;

-- -----------------------------------------------------------------------------
-- As funções. Recebem a pessoa por argumento porque só o servidor as chama. Sem
-- security definer: se um dia ficarem abertas por engano, a pessoa logada continua
-- sem poder gravar nas tabelas.
-- -----------------------------------------------------------------------------

-- Verdadeiro enquanto couber no limite. Serve também de uso único, com limite 1.
create function public.take_action_attempt(
  p_user_id        uuid,
  p_environment    text,
  p_action         text,
  p_limit          integer,
  p_window_seconds integer
) returns boolean
language plpgsql set search_path = ''
as $$
begin
  if (p_limit > 0 and p_window_seconds > 0) is not true then
    return false;
  end if;

  delete from public.action_attempts
   where user_id = p_user_id and environment = p_environment and expires_at <= now();

  insert into public.action_attempts as a (user_id, environment, action, expires_at)
  values (p_user_id, p_environment, p_action, now() + make_interval(secs => p_window_seconds))
  on conflict (user_id, environment, action) do update
    set used = a.used + 1
    where a.used < p_limit;

  return found;
end;
$$;

-- A conta e os tokens entram juntos ou não entram: conta sem token é autorização
-- que não se consegue revogar. Falso = nada mudou, e a ligação que havia fica:
-- outro Cliente, conta em «revoking», permissão a menos, ou id que não é o dela.
create function public.save_social_account(
  p_account_id         uuid,
  p_user_id            uuid,
  p_project_id         uuid,
  p_environment        text,
  p_open_id            text,
  p_scopes             text[],
  p_access_token       text,
  p_refresh_token      text,
  p_access_expires_at  timestamptz,
  p_refresh_expires_at timestamptz
) returns boolean
language plpgsql set search_path = ''
as $$
declare
  -- Conta nova sem a permissão de publicar já nasce em «revoking» (§6.4, passo 7).
  v_publishes constant boolean := 'video.publish' = any (p_scopes);
begin
  insert into public.social_accounts as a
    (id, user_id, project_id, environment, open_id, scopes, status, delete_by)
  values
    (p_account_id, p_user_id, p_project_id, p_environment, p_open_id, p_scopes,
     case when v_publishes then 'active' else 'revoking' end,
     case when v_publishes then null else now() + interval '30 days' end)
  on conflict (user_id, environment, platform, open_id) do update
    set scopes = excluded.scopes, status = 'active', checked_at = now()
    where a.id = excluded.id
      and a.project_id = excluded.project_id
      and a.status <> 'revoking'
      -- Nem publicar, nem qualquer outra permissão que já tinha, pode se perder.
      and excluded.scopes @> a.scopes;

  if not found then
    return false;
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

  return true;
end;
$$;

-- Reserva a linha ANTES da rede. Trava a conta, como o desligar: os dois nunca se
-- cruzam. Devolve 'reserved', 'account', 'video' ou 'duplicate'.
create function public.reserve_social_post(
  p_post_id     uuid,
  p_user_id     uuid,
  p_environment text,
  p_account_id  uuid,
  p_asset_id    uuid,
  p_choices     jsonb
) returns text
language plpgsql set search_path = ''
as $$
declare
  v_project_id uuid;
begin
  select project_id into v_project_id
    from public.social_accounts
   where id = p_account_id and user_id = p_user_id
     and environment = p_environment and status = 'active'
     for update;
  if not found then
    return 'account';
  end if;

  perform 1 from public.assets
   where id = p_asset_id and user_id = p_user_id and project_id = v_project_id and kind = 'video';
  if not found then
    return 'video';
  end if;

  insert into public.social_posts (id, user_id, account_id, asset_id, choices)
  values (p_post_id, p_user_id, p_account_id, p_asset_id, p_choices)
  on conflict do nothing;

  return case when found then 'reserved' else 'duplicate' end;
end;
$$;

-- O primeiro passo do Desligar: dali em diante nada mais publica. Falso = a conta
-- não existe, ou há um envio de menos de 2 minutos no meio do caminho.
create function public.begin_social_unlink(
  p_user_id     uuid,
  p_environment text,
  p_account_id  uuid
) returns boolean
language plpgsql set search_path = ''
as $$
begin
  perform 1 from public.social_accounts
   where id = p_account_id and user_id = p_user_id and environment = p_environment
     for update;
  if not found then
    return false;
  end if;

  perform 1 from public.social_posts
   where account_id = p_account_id and status = 'sending'
     and created_at > now() - interval '2 minutes';
  if found then
    return false;
  end if;

  update public.social_accounts
     set status = 'revoking',
         -- Conta da última conferência boa: o acesso pode ter sido cortado no TikTok
         -- depois dela, sem sabermos (§8). Repetir não muda a data.
         delete_by = coalesce(delete_by, checked_at + interval '30 days')
   where id = p_account_id;

  return true;
end;
$$;

revoke all on function
  public.take_action_attempt(uuid, text, text, integer, integer),
  public.save_social_account(uuid, uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz),
  public.reserve_social_post(uuid, uuid, text, uuid, uuid, jsonb),
  public.begin_social_unlink(uuid, text, uuid)
  from public, anon, authenticated;

grant execute on function
  public.take_action_attempt(uuid, text, text, integer, integer),
  public.save_social_account(uuid, uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz),
  public.reserve_social_post(uuid, uuid, text, uuid, uuid, jsonb),
  public.begin_social_unlink(uuid, text, uuid)
  to service_role;
