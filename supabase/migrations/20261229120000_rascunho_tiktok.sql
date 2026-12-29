-- Enviar como rascunho no TikTok. docs/plano-tiktok-contas.md §16.
-- O código anterior continua funcionando com ela, e com rascunhos já gravados.

-- Quando o TikTok disse, da última vez, que o aviso está no aplicativo. A linha segue
-- «processing» até a pessoa publicar: um estado novo quebraria o código anterior.
alter table public.social_posts add column delivered_at timestamptz;

-- Igual à anterior, menos em dois pontos: a conta vale com uma das duas permissões de envio, e
-- religar pode perder a de rascunho. Sem isso, quem voltasse a ligar só para publicar, ou pelo
-- código anterior, que não pede rascunho, só sairia desligando a conta.
create or replace function public.save_social_account(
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
  -- Conta nova sem publicar nem enviar rascunho já nasce em «revoking» (§6.4, passo 7, e §16).
  v_sends constant boolean := p_scopes && array['video.publish', 'video.upload'];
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
       case when v_sends then 'active' else 'revoking' end,
       case when v_sends then null else now() + interval '30 days' end)
    on conflict (user_id, environment, platform, open_id) do nothing;
    if not found then
      return 'changed';
    end if;
  elsif v_account.id <> p_account_id then
    return 'changed';
  elsif v_account.status = 'revoking' then
    return 'revoking';
  elsif (v_sends and p_scopes @> array_remove(v_account.scopes, 'video.upload')) is not true then
    -- Das que já tinha, só a de rascunho pode se perder, e nunca fica sem nenhuma de envio.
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
