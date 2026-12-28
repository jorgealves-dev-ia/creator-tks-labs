-- Contador de tentativas de entrar, sem pessoa logada. Guarda só o código embaralhado.
create table public.login_attempts (
  key        text        primary key check (key ~ '^[0-9a-f]{64}$'),
  used       integer     not null default 1,
  expires_at timestamptz not null
);

comment on table public.login_attempts is
  'Contador de tentativas de entrar. A chave é um HMAC feito no servidor: nem e-mail nem endereço. Só take_login_attempt grava.';

alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;
grant select, insert, update, delete on public.login_attempts to service_role;

-- Segundos até poder tentar de novo; 0 quando coube no limite.
create function public.take_login_attempt(p_key text, p_limit integer, p_window_seconds integer)
returns integer
language plpgsql set search_path = ''
as $$
declare
  v_coube boolean;
begin
  if (p_limit > 0 and p_window_seconds > 0) is not true then
    raise exception 'invalid limit';
  end if;

  insert into public.login_attempts as a (key, expires_at)
  values (p_key, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set used       = case when a.expires_at <= now() then 1 else a.used + 1 end,
        expires_at = case when a.expires_at <= now() then excluded.expires_at else a.expires_at end
    where a.expires_at <= now() or a.used < p_limit;
  v_coube := found;

  -- A faxina vem depois: quem espera por um código ainda não segura nenhum outro.
  delete from public.login_attempts
   where key in (select key from public.login_attempts where expires_at <= now() for update skip locked);

  if v_coube then return 0; end if;

  return coalesce((select greatest(1, ceil(extract(epoch from expires_at - now()))::integer)
                     from public.login_attempts where key = p_key), 1);
end;
$$;

revoke all on function public.take_login_attempt(text, integer, integer) from public, anon, authenticated;
grant execute on function public.take_login_attempt(text, integer, integer) to service_role;
