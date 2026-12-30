-- =============================================================================
-- T5 · P1a — a conta de afiliado do TikTok Shop: duas tabelas e uma função
-- docs/plano-tiktok-produtos.md
-- =============================================================================
--
-- Só cria. Nenhuma linha nem tabela que já existe muda, e nada aqui toca em dinheiro.
-- Quem grava é só o servidor (service_role); a pessoa lê as próprias contas, e nunca os tokens.
--
-- PARA DESFAZER, com o código da P1a fora do ar: apagar a função, a tabela dos tokens e a das
-- contas, nesta ordem. As autorizações continuam no TikTok até cada pessoa as tirar lá.

create table public.affiliate_accounts (
  id                uuid        primary key default gen_random_uuid(),
  user_id           uuid        not null references auth.users (id) on delete cascade,
  environment       text        not null check (environment in ('live', 'simulated')),
  -- O número do criador dentro do nosso app da loja. Não é o mesmo do app de publicar.
  creator_open_id   text        not null check (length(btrim(creator_open_id)) > 0),
  username          text,
  -- Os acessos que a pessoa deu, inteiros: cada função confere só o que usa.
  scopes            text[]      not null,
  -- O que o TikTok deixa esta conta fazer. Nulo: ainda não se sabe.
  permissions       text[],
  profile_read_at   timestamptz,
  -- A conta de publicar de onde a ligação partiu: no máximo uma para cada lado.
  social_account_id uuid        unique,
  created_at        timestamptz not null default now(),
  -- A mesma hora que vai nos tokens, na mesma gravação: o perfil lido por uma ligação só entra
  -- se ela ainda for a que vale.
  linked_at         timestamptz not null default now(),
  -- O mesmo criador pode estar em duas pessoas do TKS, cada uma com a sua linha.
  unique (user_id, environment, creator_open_id),
  -- Nunca a conta de outra pessoa nem de outro ambiente. Desligar a de publicar só esvazia o
  -- vínculo: a de afiliado continua ligada.
  foreign key (social_account_id, user_id, environment)
    references public.social_accounts (id, user_id, environment) on delete set null (social_account_id)
);

comment on table public.affiliate_accounts is
  'Contas de afiliado do TikTok Shop de uma pessoa. Só o servidor grava; a pessoa lê as '
  'próprias. docs/plano-tiktok-produtos.md.';

-- Conta sem linha aqui é conta que pede login de novo.
create table public.affiliate_account_tokens (
  account_id         uuid        primary key references public.affiliate_accounts (id) on delete cascade,
  -- Cifrados pelo servidor (src/lib/social/seal.ts). A chave nunca passa pelo banco.
  access_token       text        not null,
  refresh_token      text        not null,
  access_expires_at  timestamptz not null,
  refresh_expires_at timestamptz not null,
  -- Muda ao ligar e ao ligar de novo, nunca ao renovar: um aviso de corte mais velho que isto
  -- não vale para esta ligação.
  linked_at          timestamptz not null default now(),
  -- A trava de renovação, e de quem ela é.
  renewal_owner      uuid,
  renewal_until      timestamptz,
  check ((renewal_owner is null) = (renewal_until is null))
);

comment on table public.affiliate_account_tokens is
  'Os tokens de cada conta de afiliado, cifrados. Zero políticas e zero concessões à pessoa '
  'logada. docs/plano-tiktok-produtos.md.';

-- -----------------------------------------------------------------------------
-- Quem pode o quê. Neste banco toda tabela nasce aberta a anon e authenticated.
-- -----------------------------------------------------------------------------

alter table public.affiliate_accounts       enable row level security;
alter table public.affiliate_account_tokens enable row level security;

revoke all on public.affiliate_accounts, public.affiliate_account_tokens from anon, authenticated;
grant select on public.affiliate_accounts to authenticated;
grant select, insert, update, delete on public.affiliate_accounts, public.affiliate_account_tokens to service_role;

create policy affiliate_accounts_select_own
  on public.affiliate_accounts for select
  to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- A conta e os tokens entram juntos ou não entram. Recebe a pessoa por argumento porque só o
-- servidor a chama, e sem security definer. Devolve a conta como ficou.
-- -----------------------------------------------------------------------------

create function public.save_affiliate_account(
  p_user_id            uuid,
  p_environment        text,
  p_creator_open_id    text,
  p_social_account_id  uuid,
  p_scopes             text[],
  p_access_token       text,
  p_refresh_token      text,
  p_access_expires_at  timestamptz,
  p_refresh_expires_at timestamptz
) returns public.affiliate_accounts
language plpgsql set search_path = ''
as $$
declare
  v_publishing uuid;
  v_account    public.affiliate_accounts;
begin
  -- Trava a de publicar: duas ligações a partir dela entram uma de cada vez. Se ela foi
  -- desligada no meio do caminho, a de afiliado fica ligada, sem vínculo novo.
  select id into v_publishing
    from public.social_accounts
   where id = p_social_account_id and user_id = p_user_id and environment = p_environment
     for update;

  -- Outra conta de afiliado a partir da mesma: o vínculo passa para a nova.
  update public.affiliate_accounts
     set social_account_id = null
   where social_account_id = v_publishing and creator_open_id <> p_creator_open_id;

  insert into public.affiliate_accounts as a
    (user_id, environment, creator_open_id, scopes, social_account_id)
  values
    (p_user_id, p_environment, p_creator_open_id, p_scopes, v_publishing)
  on conflict (user_id, environment, creator_open_id) do update
    set scopes = excluded.scopes,
        social_account_id = coalesce(excluded.social_account_id, a.social_account_id),
        -- O que se sabia era da autorização de antes.
        permissions = null,
        profile_read_at = null,
        linked_at = now()
  returning a.* into v_account;

  insert into public.affiliate_account_tokens
    (account_id, access_token, refresh_token, access_expires_at, refresh_expires_at)
  values
    (v_account.id, p_access_token, p_refresh_token, p_access_expires_at, p_refresh_expires_at)
  on conflict (account_id) do update
    set access_token = excluded.access_token,
        refresh_token = excluded.refresh_token,
        access_expires_at = excluded.access_expires_at,
        refresh_expires_at = excluded.refresh_expires_at,
        linked_at = now(),
        -- Uma renovação que estivesse a caminho perde a vez.
        renewal_owner = null,
        renewal_until = null;

  return v_account;
end;
$$;

revoke all on function
  public.save_affiliate_account(uuid, text, text, uuid, text[], text, text, timestamptz, timestamptz)
  from public, anon, authenticated;
grant execute on function
  public.save_affiliate_account(uuid, text, text, uuid, text[], text, text, timestamptz, timestamptz)
  to service_role;
