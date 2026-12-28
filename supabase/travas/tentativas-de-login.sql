-- ---------------------------------------------------------------------------
-- B1, parte 1 — AS TRAVAS DO CONTADOR DE TENTATIVAS DE ENTRAR. Executadas, não avaliadas.
-- ---------------------------------------------------------------------------
--
-- ⚠  RODE O ARQUIVO INTEIRO. O `begin;` e o `rollback;` são o que faz isto não
--    deixar rastro: os códigos de teste são inventados, e nenhuma linha de gente
--    de verdade é lida ou mudada.
--
-- Confere a migration `20261226135938_tentativas_de_login.sql`: quem pode o quê, o
-- limite, a janela que não anda, a faxina e a ordem dela, e o que o contador recusa. NÃO confere
-- pedidos AO MESMO TEMPO: isso pede várias conexões.
-- ---------------------------------------------------------------------------

begin;

create temp table resultado (
  n serial, trava text, obtive text, esperado text
) on commit drop;

-- Roda um comando num papel e devolve «ok N» (linhas) ou o código do erro; «função» quando é ela que está fechada.
create function pg_temp.tenta(p_papel text, p_sql text) returns text
language plpgsql as $$
declare
  v_n integer;
begin
  perform set_config('role', p_papel, true);
  execute p_sql;
  get diagnostics v_n = row_count;
  perform set_config('role', 'none', true);
  return 'ok ' || v_n;
exception when others then
  return case when sqlerrm like '%for function%' then 'função' else sqlstate end;
end;
$$;

-- «usos/segundos que faltam» de um código. now() não anda na transação: os segundos são exatos.
create function pg_temp.linha(p_key text) returns text
language sql as $$
  select coalesce((select used || '/' || extract(epoch from expires_at - now())::integer from public.login_attempts where key = p_key), 'nenhuma');
$$;

do $$
declare
  a constant text := repeat('a', 64);
  b constant text := repeat('b', 64);
  c constant text := repeat('c', 64);
  chama constant text := format('select public.take_login_attempt(%L, 10, 900)', a);
  papel text;
  x text;
begin
  select string_agg(public.take_login_attempt(a, 10, 900)::text, ' ') into x from generate_series(1, 11);
  insert into resultado (trava, obtive, esperado) values ('10 passam, a 11ª espera a janela', x, '0 0 0 0 0 0 0 0 0 0 900');
  insert into resultado (trava, obtive, esperado) values ('outro código não é afetado', public.take_login_attempt(b, 10, 900)::text || ' ' || pg_temp.linha(b), '0 1/900');

  update public.login_attempts set expires_at = now() + interval '61 seconds' where key in (a, b);
  x := public.take_login_attempt(a, 10, 900) || ' ' || public.take_login_attempt(a, 10, 900) || ' ' || pg_temp.linha(a);
  insert into resultado (trava, obtive, esperado) values ('insistir não estica a espera', x, '61 61 10/61');
  x := public.take_login_attempt(b, 10, 900) || ' ' || pg_temp.linha(b);
  insert into resultado (trava, obtive, esperado) values ('a janela não anda quando passa', x, '0 2/61');

  update public.login_attempts set expires_at = now() where key in (a, b);
  x := public.take_login_attempt(a, 10, 900) || ' ' || pg_temp.linha(a) || ' ' || pg_temp.linha(b);
  insert into resultado (trava, obtive, esperado) values ('vencida recomeça, e a outra vencida some', x, '0 1/900 nenhuma');

  select strpos(prosrc, 'insert into') > 0 and strpos(prosrc, 'insert into') < strpos(prosrc, 'delete from') into x from pg_proc where oid = 'public.take_login_attempt(text,integer,integer)'::regprocedure;
  insert into resultado (trava, obtive, esperado) values ('a faxina vem depois do consumo', x, 'true');

  foreach papel in array array['anon', 'authenticated'] loop
    x := concat_ws(' ', pg_temp.tenta(papel, chama), pg_temp.tenta(papel, 'select * from public.login_attempts'),
      pg_temp.tenta(papel, format('insert into public.login_attempts values (%L, 1, now())', c)),
      pg_temp.tenta(papel, 'update public.login_attempts set used = 0'), pg_temp.tenta(papel, 'delete from public.login_attempts'));
    insert into resultado (trava, obtive, esperado) values (papel || ' não chama, não lê e não grava', x, 'função 42501 42501 42501 42501');
  end loop;

  x := pg_temp.tenta('service_role', chama) || ' ' || pg_temp.linha(a);
  insert into resultado (trava, obtive, esperado) values ('o servidor chama e grava', x, 'ok 1 2/900');
  select c.relrowsecurity || ' ' || (select count(*) from pg_policy p where p.polrelid = c.oid) into x from pg_class c where c.oid = 'public.login_attempts'::regclass;
  insert into resultado (trava, obtive, esperado) values ('RLS ligado, nenhuma política', x, 'true 0');

  x := concat_ws(' ', pg_temp.tenta('service_role', 'select public.take_login_attempt(''ana@exemplo.com'', 10, 900)'),
    pg_temp.tenta('service_role', format('select public.take_login_attempt(%L, 0, 900)', c)), pg_temp.tenta('service_role', format('select public.take_login_attempt(%L, 10, null)', c)));
  insert into resultado (trava, obtive, esperado) values ('recusa texto legível, limite zero e janela vazia', x, '23514 P0001 P0001');
end; $$;

-- O relatório é uma exceção: é ela que desfaz tudo, mesmo sem o `rollback;`.
do $$
declare
  v_rel text; v_total integer; v_ok integer;
begin
  select count(*), count(*) filter (where obtive is not distinct from esperado),
         string_agg(case when obtive is not distinct from esperado then 'OK     ' else 'FALHA  ' end || trava
           || case when obtive is not distinct from esperado then ' — ' || obtive
              else E'\n         obtive:   ' || coalesce(obtive, 'nulo') || E'\n         esperado: ' || esperado end,
           E'\n' order by n)
    into v_total, v_ok, v_rel from resultado;

  raise exception E'\n\n RELATORIO DAS TRAVAS — B1 parte 1 (tentativas de entrar)\n Este "erro" E o relatorio. Nada foi gravado: ele tambem e o rollback.\n\n%\n\n TOTAL %  ·  OK %  ·  FALHA %\n',
    v_rel, v_total, v_ok, v_total - v_ok;
end;
$$;

rollback;
