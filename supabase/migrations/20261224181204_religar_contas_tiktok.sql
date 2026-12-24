-- =============================================================================
-- T4a · C2a — religar uma conta do TikTok, e a renovação recusada
-- docs/plano-tiktok-contas.md, §6.4 e §6.5
-- =============================================================================
--
-- Troca uma função e cria outra. Nenhuma linha muda, e nenhuma tabela. Nada no ar chama
-- save_social_account ainda.
--
-- PARA DESFAZER, com o código da C2 fora do ar: apagar as duas funções daqui e criar de novo a
-- save_social_account de 20261224161205_contas_tiktok.sql, com o REVOKE e o GRANT de lá.

drop function public.save_social_account(uuid, uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz);

-- A conta e os tokens entram juntos ou não entram. Trava a conta antes de decidir, como o
-- desligar: os dois nunca se cruzam. Com p_relink, a conta tem de existir ainda.
-- Só «saved» gravou. Os outros não mudam nada: «changed» (a conta foi apagada, ou outra volta
-- a ligou primeiro), «revoking», «other-client» e «missing-permission».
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
      (id, user_id, project_id, environment, open_id, scopes, status, delete_by)
    values
      (p_account_id, p_user_id, p_project_id, p_environment, p_open_id, p_scopes,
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
  elsif v_account.project_id <> p_project_id then
    return 'other-client';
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

-- O TikTok recusou a renovação: pede novo login e solta a trava, juntos, e só se ela ainda for
-- de quem chamou. Uma queda antes disto deixa a conta parada até a trava vencer.
create function public.refuse_social_renewal(p_account_id uuid, p_owner uuid) returns boolean
language plpgsql set search_path = ''
as $$
begin
  -- A conta antes dos tokens, na mesma ordem das outras funções.
  perform 1 from public.social_accounts where id = p_account_id for update;

  update public.social_account_tokens
     set renewal_owner = null, renewal_until = null
   where account_id = p_account_id and renewal_owner = p_owner and renewal_until > now();
  if not found then
    return false;
  end if;

  update public.social_accounts set status = 'needs_login'
   where id = p_account_id and status = 'active';
  return true;
end;
$$;

revoke all on function
  public.save_social_account(uuid, uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz, boolean),
  public.refuse_social_renewal(uuid, uuid)
  from public, anon, authenticated;

grant execute on function
  public.save_social_account(uuid, uuid, uuid, text, text, text[], text, text, timestamptz, timestamptz, boolean),
  public.refuse_social_renewal(uuid, uuid)
  to service_role;
