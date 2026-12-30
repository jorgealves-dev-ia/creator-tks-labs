-- ---------------------------------------------------------------------------
-- T4a · C1b, P2, RASCUNHO e AFILIADO — AS TRAVAS DAS CONTAS DO TIKTOK. Executadas, não avaliadas.
-- ---------------------------------------------------------------------------
--
-- ⚠  RODE O ARQUIVO INTEIRO. O `begin;` e o `rollback;` são o que faz isto não
--    deixar rastro. As pessoas, os projetos, os vídeos e as contas de teste nascem
--    e morrem na mesma transação; nenhuma linha de gente de verdade é lida ou mudada.
--
-- Confere as migrations `20261224161205_contas_tiktok.sql`, `20261224181204_religar_contas_tiktok.sql`,
-- `20261225172724_conta_tiktok_da_pessoa.sql`, `20261229120000_rascunho_tiktok.sql` e `20261230130000_conta_afiliado.sql`: quem pode o quê (condição 1 da blindagem), gravar a
-- conta, a conta que cada projeto escolhe, reservar, desligar, o limite de tentativas e as exclusões. NÃO confere reservar × desligar AO MESMO TEMPO: isso pede duas conexões.
-- ---------------------------------------------------------------------------

begin;

create temp table resultado (
  n serial, trava text, obtive text, esperado text
) on commit drop;

-- Roda um comando num papel e devolve «ok N» (linhas) ou o código do erro.
create function pg_temp.tenta(p_papel text, p_pessoa uuid, p_sql text) returns text
language plpgsql as $$
declare
  v_n integer;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_pessoa)::text, true);
  perform set_config('role', p_papel, true);
  execute p_sql;
  get diagnostics v_n = row_count;
  perform set_config('role', 'none', true);
  return 'ok ' || v_n;
exception when others then
  return sqlstate;
end;
$$;

do $$
declare
  c_tabelas constant text[] := array['social_accounts', 'social_account_tokens', 'social_posts', 'action_attempts', 'project_social_accounts', 'affiliate_accounts', 'affiliate_account_tokens'];
  c_funcoes constant text[] := array['take_action_attempt', 'save_social_account', 'reserve_social_post', 'begin_social_unlink', 'refuse_social_renewal', 'save_affiliate_account'];
  c_poderes constant text[] := array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'];
  c_escopos constant text[] := array['user.info.basic', 'video.publish'];
  v_ana uuid := gen_random_uuid();   v_bia uuid := gen_random_uuid();
  v_p1 uuid := gen_random_uuid();    v_p2 uuid := gen_random_uuid();   v_pb uuid := gen_random_uuid();
  v_c1 uuid := gen_random_uuid();    v_c2 uuid := gen_random_uuid();   v_c3 uuid := gen_random_uuid();
  v_c4 uuid := gen_random_uuid();    v_cb uuid := gen_random_uuid();   v_vb uuid := gen_random_uuid();
  v_vx uuid := gen_random_uuid();    v_cr uuid := gen_random_uuid();
  v_v1 uuid := gen_random_uuid();    v_v2 uuid := gen_random_uuid();   v_foto uuid := gen_random_uuid();
  v_post uuid := gen_random_uuid();
  v_t text; v_txt text; v_n integer; v_b boolean; v_quando timestamptz;
begin
  -- ------------------------------------------------------------------ quem pode
  select count(*)::text into v_txt from pg_class
   where relnamespace = 'public'::regnamespace and relname = any (c_tabelas) and relrowsecurity;
  insert into resultado (trava, obtive, esperado) values ('RLS ligado', v_txt || ' de 7', '7 de 7');

  select coalesce(string_agg(tablename || ':' || cmd, ' ' order by tablename), '') into v_txt from pg_policies
   where schemaname = 'public' and tablename = any (c_tabelas);
  insert into resultado (trava, obtive, esperado) values
    ('políticas', v_txt, 'affiliate_accounts:SELECT project_social_accounts:SELECT social_accounts:SELECT social_posts:SELECT');

  select coalesce(string_agg(r || ':' || t || ':' || p, ' ' order by t, r, p), '') into v_txt
    from unnest(array['anon', 'authenticated']) r, unnest(c_tabelas || 'platform_owners'::text) t, unnest(c_poderes) p
   where has_table_privilege(r, 'public.' || t, p);
  insert into resultado (trava, obtive, esperado) values
    ('permissões da pessoa nas 7 tabelas e em platform_owners', v_txt,
     'authenticated:affiliate_accounts:SELECT authenticated:platform_owners:SELECT authenticated:project_social_accounts:SELECT authenticated:social_accounts:SELECT authenticated:social_posts:SELECT');

  select count(*) filter (where not prosecdef and proconfig = array['search_path=""'])
         || ' sem definer e com search_path, ' || count(*) filter (where has_function_privilege('anon', oid, 'EXECUTE')
                                                 or has_function_privilege('authenticated', oid, 'EXECUTE'))
         || ' abertas à pessoa, ' || count(*) filter (where has_function_privilege('service_role', oid, 'EXECUTE'))
         || ' do servidor'
    into v_txt from pg_proc where pronamespace = 'public'::regnamespace and proname = any (c_funcoes);
  insert into resultado (trava, obtive, esperado) values
    ('as 6 funções', v_txt, '6 sem definer e com search_path, 0 abertas à pessoa, 6 do servidor');

  select count(*) || ' de 28' into v_txt
    from unnest(c_tabelas) t, unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE']) p
   where has_table_privilege('service_role', 'public.' || t, p);
  v_txt := v_txt || ', assets ' || has_table_privilege('service_role', 'public.assets', 'SELECT');
  insert into resultado (trava, obtive, esperado) values
    ('o servidor lê e grava nas 7 tabelas, e lê os vídeos', v_txt, '28 de 28, assets true');

  -- ------------------------------------------------------------------ o cenário
  insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  select u, 'authenticated', 'authenticated', u || '@trava.invalid', '{}', '{}', now(), now()
    from unnest(array[v_ana, v_bia]) u;
  insert into public.projects (id, user_id, name) values
    (v_p1, v_ana, 'Trava 1'), (v_p2, v_ana, 'Trava 2'), (v_pb, v_bia, 'Trava B');
  insert into public.assets (id, user_id, project_id, kind, source, storage_path, mime_type) values
    (v_v1, v_ana, v_p1, 'video', 'upload', 'trava-contas/' || v_v1, 'video/mp4'),
    (v_v2, v_ana, v_p2, 'video', 'upload', 'trava-contas/' || v_v2, 'video/mp4'),
    (v_vx, v_bia, v_p1, 'video', 'upload', 'trava-contas/' || v_vx, 'video/mp4'),
    (v_vb, v_bia, v_pb, 'video', 'upload', 'trava-contas/' || v_vb, 'video/mp4'),
    (v_foto, v_ana, v_p1, 'image', 'upload', 'trava-contas/' || v_foto, 'image/png');

  -- ------------------------------------------------------------ gravar a conta
  v_t := public.save_social_account(v_c1, v_ana, 'simulated', 'aberto-1', c_escopos, 'a1', 'r1', now(), now(), false);
  insert into resultado (trava, obtive, esperado) values ('conta nova', v_t || ' ' ||
    (select status from public.social_accounts where id = v_c1), 'saved active');

  v_txt := concat_ws(' ',
    public.save_social_account(v_c1, v_ana, 'simulated', 'aberto-1', array['user.info.basic'], 'x', 'x', now(), now(), false),
    public.save_social_account(v_c1, v_ana, 'simulated', 'aberto-1', array['video.publish'], 'x', 'x', now(), now(), false),
    public.save_social_account(gen_random_uuid(), v_ana, 'simulated', 'aberto-1', c_escopos, 'x', 'x', now(), now(), false));
  -- Outro comando: no mesmo, a leitura ainda veria os tokens de antes.
  v_txt := v_txt || ' ' || (select t.access_token || t.refresh_token || ' ' || (a.scopes = c_escopos)
    from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('sem publicar, sem o básico e outro id não mexem na ligação boa', v_txt,
     'missing-permission missing-permission changed a1r1 true');

  update public.social_accounts set status = 'needs_login' where id = v_c1;
  update public.social_account_tokens set renewal_owner = v_ana, renewal_until = now() where account_id = v_c1;
  v_t := public.save_social_account(v_c1, v_ana, 'simulated', 'aberto-1', c_escopos, 'a2', 'r2', now(), now(), true);
  insert into resultado (trava, obtive, esperado) values ('ligar de novo', v_t || ' ' ||
    (select a.status || ' ' || t.access_token || t.refresh_token || ' ' || (t.renewal_owner is null)
       from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1),
    'saved active a2r2 true');

  -- A mesma conta do TikTok também em «live». Religa uma e depois a outra: cada uma acha só a dela.
  v_txt := public.save_social_account(v_cr, v_ana, 'live', 'aberto-1', c_escopos, 'l1', 'l1', now(), now(), false);
  update public.social_accounts set checked_at = now() - interval '10 days' where id in (v_c1, v_cr);
  v_txt := v_txt || ' ' || public.save_social_account(v_c1, v_ana, 'simulated', 'aberto-1', c_escopos || 'video.list'::text, 'a2', 'r2', now() + interval '1 day', now() + interval '9 days', true);
  v_txt := v_txt || ' ' || (select t.access_token || ' ' || (a.checked_at < now()) from public.social_accounts a
    join public.social_account_tokens t on t.account_id = a.id where a.id = v_cr);
  v_txt := v_txt || ' ' || public.save_social_account(v_cr, v_ana, 'live', 'aberto-1', c_escopos, 'l2', 'l2', now(), now(), true);
  v_txt := v_txt || ' ' || (select concat_ws(' ', a.scopes = c_escopos || 'video.list'::text, a.checked_at = now(),
      t.access_expires_at = now() + interval '1 day', t.refresh_expires_at = now() + interval '9 days', t.access_token)
    from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('religar grava permissões, conferência e os dois vencimentos, só no ambiente dela', v_txt, 'saved saved l1 true saved t t t t a2');
  delete from public.social_accounts where id = v_cr;

  -- A conta foi apagada no meio do login: religar não a traz de volta. Nem sem dizer se é religar.
  v_txt := public.save_social_account(gen_random_uuid(), v_ana, 'simulated', 'aberto-8', c_escopos, 'x', 'x', now(), now(), true)
    || ' ' || public.save_social_account(gen_random_uuid(), v_ana, 'simulated', 'aberto-8', c_escopos, 'x', 'x', now(), now(), null);
  insert into resultado (trava, obtive, esperado) values ('religar uma conta que já não existe não a recria', v_txt || ' ' ||
    (select count(*) from public.social_accounts where open_id = 'aberto-8' and user_id = v_ana), 'changed changed 0');

  -- A renovação recusada: outra trava e trava vencida não mexem; a certa marca e solta, juntas.
  update public.social_account_tokens set renewal_owner = v_ana, renewal_until = now() + interval '30 seconds' where account_id = v_c1;
  v_txt := (public.refuse_social_renewal(v_c1, v_bia))::text;
  update public.social_account_tokens set renewal_until = now() where account_id = v_c1;
  v_txt := v_txt || ' ' || public.refuse_social_renewal(v_c1, v_ana);
  v_txt := v_txt || ' ' || (select a.status || ' ' || (t.renewal_owner = v_ana) from public.social_accounts a
    join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  update public.social_account_tokens set renewal_until = now() + interval '30 seconds' where account_id = v_c1;
  v_txt := v_txt || ' ' || public.refuse_social_renewal(v_c1, v_ana);
  v_txt := v_txt || ' ' || (select a.status || ' ' || (t.renewal_owner is null) || ' ' || t.access_token from public.social_accounts a
    join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('renovação recusada: só quem tem a trava, e dentro do prazo, pede novo login', v_txt, 'false false active true true needs_login true a2');
  update public.social_accounts set status = 'active' where id = v_c1;

  perform public.save_social_account(v_c2, v_ana, 'simulated', 'aberto-2', array['user.info.basic'], 'a', 'r', now(), now(), false);
  v_t := public.save_social_account(v_c2, v_ana, 'simulated', 'aberto-2', c_escopos, 'x', 'x', now(), now(), false);
  insert into resultado (trava, obtive, esperado) values ('sem a permissão nasce em revoking, e revoking não religa',
    (select status || ' ' || (delete_by = now() + interval '30 days') from public.social_accounts where id = v_c2) || ' ' || v_t,
    'revoking true revoking');

  update public.social_account_tokens set renewal_owner = v_ana, renewal_until = now() + interval '30 seconds' where account_id = v_c2;
  v_b := public.refuse_social_renewal(v_c2, v_ana);
  insert into resultado (trava, obtive, esperado) values ('renovação recusada em revoking: continua em revoking', v_b || ' ' ||
    (select status || ' ' || (delete_by is not null) from public.social_accounts where id = v_c2), 'true revoking true');

  v_t := pg_temp.tenta('service_role', v_ana, format(
    'select public.save_social_account(%L, %L, ''simulated'', ''aberto-3'', %L, null, ''r'', now(), now(), false)',
    v_c3, v_ana, c_escopos));
  insert into resultado (trava, obtive, esperado) values ('token que falta: a conta também não entra', v_t || ' ' ||
    (select count(*) from public.social_accounts where id = v_c3), '23502 0');

  -- Bia liga a MESMA conta do TikTok: é outra linha. Com o id da conta
  -- de Ana, é recusada, e a de Ana não muda.
  v_txt := public.save_social_account(v_cb, v_bia, 'simulated', 'aberto-1', c_escopos, 'b', 'b', now(), now(), false) || ' ' ||
    pg_temp.tenta('service_role', v_bia, format(
      'select public.save_social_account(%L, %L, ''simulated'', ''aberto-7'', %L, ''b'', ''b'', now(), now(), false)',
      v_c1, v_bia, c_escopos));
  v_txt := v_txt || ' ' || (select (a.user_id = v_ana) || ' ' || t.access_token || t.refresh_token
    from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('outra pessoa liga a mesma conta à parte, e não toma a da primeira', v_txt, 'saved 23505 true a2r2');

  v_txt := pg_temp.tenta('service_role', v_ana, format(
      'select public.save_social_account(%L, %L, ''teste'', ''aberto-5'', %L, ''a'', ''r'', now(), now(), false)',
      gen_random_uuid(), v_ana, c_escopos)) || ' ' ||
    pg_temp.tenta('service_role', v_ana, format('select public.take_action_attempt(%L, ''teste'', ''x'', 1, 60)', v_ana));
  insert into resultado (trava, obtive, esperado) values ('ambiente fora dos dois valores', v_txt, '23514 23514');

  -- ----------------------------------------------------------------- reservar
  perform public.save_social_account(v_c3, v_ana, 'live', 'aberto-3', c_escopos, 'a', 'r', now(), now(), false);
  update public.social_accounts set status = 'needs_login', checked_at = now() - interval '10 days' where id = v_c3;
  v_txt := concat_ws(' ',
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_foto, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'live', v_c1, v_v1, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_bia, 'simulated', v_c1, v_v1, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_bia, 'simulated', v_c1, v_vb, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_vb, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_bia, 'simulated', v_cb, v_v1, '{}'),
    -- Um vídeo de Bia gravado com o projeto de Ana: a pessoa é que não confere.
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_vx, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c2, v_v1, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'live', v_c3, v_v1, '{}'));
  insert into resultado (trava, obtive, esperado) values
    ('recusas: foto, outro ambiente, conta alheia (2), vídeo alheio (3), revoking, needs_login', v_txt,
     'video account account account video video video account account');

  v_txt := public.reserve_social_post(v_post, v_ana, 'simulated', v_c1, v_v1, '{}');
  foreach v_t in array array['sending', 'processing', 'published', 'blocked', 'unknown', 'failed'] loop
    update public.social_posts set status = v_t where id = v_post;
    v_txt := v_txt || ' ' || public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_v1, '{}');
  end loop;
  insert into resultado (trava, obtive, esperado) values ('nunca duas vezes: só um failed libera o mesmo vídeo', v_txt,
    'reserved duplicate duplicate duplicate duplicate duplicate reserved');

  -- O vídeo apagado, e depois recriado com o mesmo número, como a API deixa a pessoa fazer.
  delete from public.assets where id = v_v1;
  v_txt := public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_v1, '{}');
  insert into public.assets (id, user_id, project_id, kind, source, storage_path, mime_type)
  values (v_v1, v_ana, v_p1, 'video', 'upload', 'trava-contas/' || v_v1, 'video/mp4');
  v_txt := v_txt || ' ' || public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_v1, '{}')
                 || ' ' || (select count(*) from public.social_posts where account_id = v_c1 and asset_id = v_v1);
  insert into resultado (trava, obtive, esperado) values
    ('apagar e recriar o vídeo não apaga o registro nem libera a trava', v_txt, 'video duplicate 2');

  -- ------------------------------------------------------- o que a pessoa pode
  v_n := 0;
  foreach v_t in array c_tabelas loop
    v_n := v_n
      + (pg_temp.tenta('authenticated', v_ana, format('insert into public.%I default values', v_t)) = '42501')::integer
      + (pg_temp.tenta('authenticated', v_ana, format('delete from public.%I', v_t)) = '42501')::integer
      + (pg_temp.tenta('authenticated', v_ana, format('update public.%I set %I = %2$I', v_t,
          (select attname from pg_attribute where attrelid = ('public.' || v_t)::regclass and attnum = 1))) = '42501')::integer;
  end loop;
  insert into resultado (trava, obtive, esperado) values ('escritas da pessoa logada recusadas', v_n || ' de 21', '21 de 21');

  v_txt := concat_ws(' · ',
    pg_temp.tenta('authenticated', v_ana, 'select 1 from public.social_accounts'),
    pg_temp.tenta('authenticated', v_ana, 'select 1 from public.social_posts'),
    pg_temp.tenta('authenticated', v_bia, 'select 1 from public.social_accounts'),
    pg_temp.tenta('authenticated', v_bia, 'select 1 from public.social_posts'),
    pg_temp.tenta('authenticated', v_ana, 'select 1 from public.social_account_tokens'),
    pg_temp.tenta('authenticated', v_ana, 'select 1 from public.action_attempts'),
    pg_temp.tenta('anon', null, 'select 1 from public.social_accounts'));
  insert into resultado (trava, obtive, esperado) values
    ('leituras: a dona, outra pessoa, os tokens, os contadores, sem login', v_txt,
     'ok 3 · ok 2 · ok 1 · ok 0 · 42501 · 42501 · 42501');

  v_txt := pg_temp.tenta('authenticated', v_ana, format('select public.begin_social_unlink(%L, ''simulated'', %L)', v_ana, v_c1))
    || ' ' || pg_temp.tenta('authenticated', v_ana, format('insert into public.platform_owners (user_id) values (%L)', v_ana));
  insert into resultado (trava, obtive, esperado) values
    ('a pessoa não chama a função, nem vira dona', v_txt, '42501 42501');

  -- ----------------------------------------------------------------- desligar
  v_b := public.begin_social_unlink(v_ana, 'simulated', v_c1);
  v_txt := v_b || ' ' || (select status from public.social_accounts where id = v_c1);
  update public.social_posts set created_at = now() - interval '3 minutes' where account_id = v_c1;
  v_txt := v_txt || ' ' || public.begin_social_unlink(v_bia, 'simulated', v_c1)
                 || ' ' || public.begin_social_unlink(v_ana, 'live', v_c1)
                 || ' ' || public.begin_social_unlink(v_ana, 'simulated', v_c1);
  -- Outro comando: no mesmo, a leitura ainda veria a situação de antes.
  v_txt := v_txt || ' ' || (select status from public.social_accounts where id = v_c1)
                 || ' ' || public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_v1, '{}');
  insert into resultado (trava, obtive, esperado) values
    ('desligar: recusado com envio recente, por outra pessoa e em outro ambiente; depois nada reserva', v_txt,
     'false active false false true revoking account');

  update public.social_accounts set delete_by = now() + interval '5 days' where id = v_c1 returning delete_by into v_quando;
  perform public.begin_social_unlink(v_ana, 'simulated', v_c1);
  perform public.begin_social_unlink(v_ana, 'live', v_c3);
  perform public.save_social_account(v_c4, v_ana, 'simulated', 'aberto-6', c_escopos, 'a', 'r', now(), now(), false);
  update public.social_accounts set checked_at = now() - interval '8 days' where id = v_c4;
  perform public.begin_social_unlink(v_ana, 'simulated', v_c4);
  insert into resultado (trava, obtive, esperado) values
    ('repetir não muda o «apagar até»; needs_login e active contam da última conferência',
    ((select delete_by = v_quando from public.social_accounts where id = v_c1) || ' ' ||
     (select delete_by = now() + interval '20 days' from public.social_accounts where id = v_c3) || ' ' ||
     (select delete_by = now() + interval '22 days' from public.social_accounts where id = v_c4)), 'true true true');

  -- --------------------------------------------------------------- tentativas
  v_txt := '';
  for i in 1..4 loop
    v_txt := v_txt || public.take_action_attempt(v_ana, 'simulated', 'x', 3, 60) || ' ';
  end loop;
  v_txt := v_txt || public.take_action_attempt(v_ana, 'live', 'x', 3, 60) || ' ' || public.take_action_attempt(v_bia, 'simulated', 'x', 3, 60);
  insert into resultado (trava, obtive, esperado) values
    ('limite de 3: a quarta não passa, e outro ambiente e outra pessoa contam à parte', v_txt, 'true true true false true true');

  v_txt := public.take_action_attempt(v_ana, 'simulated', 'once:x', 1, 600) || ' ' || public.take_action_attempt(v_ana, 'simulated', 'once:x', 1, 600);
  insert into resultado (trava, obtive, esperado) values ('uso único: a segunda vez não passa', v_txt, 'true false');

  v_txt := concat_ws(' ', public.take_action_attempt(v_ana, 'simulated', 'y', 0, 60), public.take_action_attempt(v_ana, 'simulated', 'y', -1, 60),
    public.take_action_attempt(v_ana, 'simulated', 'y', null, 60), public.take_action_attempt(v_ana, 'simulated', 'y', 1, 0));
  insert into resultado (trava, obtive, esperado) values ('limite ou janela zero, negativo ou nulo: não passa', v_txt, 'f f f f');

  update public.action_attempts set expires_at = now() where user_id in (v_ana, v_bia);
  v_b := public.take_action_attempt(v_ana, 'simulated', 'x', 1, 60);
  select v_b || ' ' || count(*) filter (where user_id = v_ana and environment = 'simulated' and expires_at <= now())
             || ' ' || count(*) filter (where action = 'x' and expires_at <= now())
    into v_txt from public.action_attempts where user_id in (v_ana, v_bia);
  insert into resultado (trava, obtive, esperado) values
    ('vencido libera; some só o da pessoa naquele ambiente', v_txt, 'true 0 2');

  -- ---------------------------------------------------------------- exclusões
  v_t := pg_temp.tenta('authenticated', v_ana, format('delete from public.projects where id = %L', v_p1));
  v_txt := v_t || ' ' || pg_temp.tenta('authenticated', v_ana, format('delete from public.projects where id = %L', v_p2));
  insert into resultado (trava, obtive, esperado) values
    ('excluir o projeto: livre, mesmo com conta ligada', v_txt, 'ok 1 ok 1');

  delete from auth.users where id = v_ana;
  insert into resultado (trava, obtive, esperado) values ('excluir a pessoa: o que sobra dela, e a conta da outra', (
    (select count(*) from public.social_accounts where user_id = v_ana) || ' ' ||
    (select count(*) from public.social_account_tokens where account_id in (v_c1, v_c2, v_c3, v_c4)) || ' ' ||
    (select count(*) from public.social_posts where user_id = v_ana) || ' ' ||
    (select count(*) from public.action_attempts where user_id = v_ana) || ' ' ||
    (select count(*) from public.social_accounts where id = v_cb)), '0 0 0 0 1');
end;
$$;

-- ---------------------------------------------------------------------------
-- P2 — a conta é da pessoa, e cada projeto escolhe uma. As regras são as do §13 do plano.
-- ---------------------------------------------------------------------------

-- O que o servidor faz para escolher: um upsert, como o PostgREST o escreve.
create function pg_temp.escolhe(p_projeto uuid, p_pessoa uuid, p_amb text, p_conta uuid) returns text language sql as $$
  select pg_temp.tenta('service_role', p_pessoa, format('insert into public.project_social_accounts (project_id, user_id, environment, account_id) values (%L,%L,%L,%L)
    on conflict (project_id, environment) do update set project_id = excluded.project_id, user_id = excluded.user_id, environment = excluded.environment, account_id = excluded.account_id', p_projeto, p_pessoa, p_amb, p_conta)) $$;
-- Ligar de dentro de um projeto: escolhe só se ele ainda não tem conta.
create function pg_temp.liga(p_projeto uuid, p_pessoa uuid, p_amb text, p_conta uuid) returns text language sql as $$
  select pg_temp.tenta('service_role', p_pessoa, format('insert into public.project_social_accounts (project_id, user_id, environment, account_id) values (%L,%L,%L,%L)
    on conflict (project_id, environment) do nothing', p_projeto, p_pessoa, p_amb, p_conta)) $$;
-- «Escolher depois»: nenhuma chave protege um DELETE, só estes três filtros.
create function pg_temp.limpa(p_projeto uuid, p_pessoa uuid, p_amb text) returns text language sql as $$
  select pg_temp.tenta('service_role', p_pessoa, format('delete from public.project_social_accounts
    where project_id = %1$L and user_id = %2$L and environment = %3$L', p_projeto, p_pessoa, p_amb)) $$;
create function pg_temp.reserva(p_pessoa uuid, p_amb text, p_conta uuid, p_video uuid) returns text language plpgsql as $$
begin return public.reserve_social_post(gen_random_uuid(), p_pessoa, p_amb, p_conta, p_video, '{}');
exception when others then return sqlstate; end; $$;
create function pg_temp.escolhas(p_pessoa uuid) returns text language sql as $$
  select coalesce(string_agg(p.name || ':' || e.environment || ':' || a.open_id, ' ' order by p.name, e.environment), 'nenhuma')
    from public.project_social_accounts e join public.projects p on p.id = e.project_id join public.social_accounts a on a.id = e.account_id where e.user_id = p_pessoa $$;
do $$
declare
  ana uuid := gen_random_uuid(); bia uuid := gen_random_uuid();
  p1 uuid := gen_random_uuid(); p2 uuid := gen_random_uuid(); p3 uuid := gen_random_uuid(); pb uuid := gen_random_uuid();
  c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid(); cl uuid := gen_random_uuid(); cb uuid := gen_random_uuid(); cbl uuid := gen_random_uuid();
  v1 uuid := gen_random_uuid(); v2 uuid := gen_random_uuid(); vx uuid := gen_random_uuid(); vb uuid := gen_random_uuid(); foto uuid := gen_random_uuid();
  esc text[] := array['user.info.basic', 'video.publish']; x text;
begin
  insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  select u, 'authenticated', 'authenticated', u || '@trava.invalid', '{}', '{}', now(), now()
    from unnest(array[ana, bia]) u;
  insert into public.projects (id, user_id, name) values (p1, ana, 'P1'), (p2, ana, 'P2'), (p3, ana, 'P3'), (pb, bia, 'PB');
  insert into public.assets (id, user_id, project_id, kind, source, storage_path, mime_type) values
    (v1, ana, p1, 'video', 'upload', 't/' || v1, 'video/mp4'), (v2, ana, null, 'video', 'upload', 't/' || v2, 'video/mp4'),
    (vx, bia, p1, 'video', 'upload', 't/' || vx, 'video/mp4'), (vb, bia, pb, 'video', 'upload', 't/' || vb, 'video/mp4'),
    (foto, ana, p1, 'image', 'upload', 't/' || foto, 'image/png');
  x := concat_ws(' ', public.save_social_account(c1, ana, 'simulated', 'loja', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(c2, ana, 'simulated', 'perfil', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(cl, ana, 'live', 'loja', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(cb, bia, 'simulated', 'loja', esc, 'b', 'b', now(), now(), false));
  insert into resultado (trava, obtive, esperado) values ('regra 1 · quatro contas, duas pessoas com a mesma', x, 'saved saved saved saved');

  x := concat_ws(' ', pg_temp.escolhe(p1, ana, 'simulated', c2), pg_temp.escolhe(p2, ana, 'simulated', c1), pg_temp.escolhe(p3, ana, 'simulated', c2), pg_temp.escolhe(pb, bia, 'simulated', cb));
  insert into resultado (trava, obtive, esperado) values ('regra 1 · a mesma conta em dois projetos', x || ' | ' || pg_temp.escolhas(ana), 'ok 1 ok 1 ok 1 ok 1 | P1:simulated:perfil P2:simulated:loja P3:simulated:perfil');
  x := concat_ws(' ', pg_temp.escolhe(p1, ana, 'simulated', cb), pg_temp.escolhe(p1, bia, 'simulated', cb), pg_temp.escolhe(pb, ana, 'simulated', c1), pg_temp.escolhe(pb, bia, 'simulated', c1));
  insert into resultado (trava, obtive, esperado) values ('regra 1 · conta de outra, projeto de outra, e a escolha de Bia não muda', x || ' | ' || pg_temp.escolhas(bia), '23503 23503 23503 23503 | PB:simulated:loja');
  x := concat_ws(' ', pg_temp.tenta('authenticated', ana, format('insert into public.project_social_accounts values (%L,%L,''live'',%L)', p1, ana, cl)),
    pg_temp.tenta('authenticated', ana, format('update public.project_social_accounts set account_id = account_id where user_id = %L', ana)), pg_temp.tenta('authenticated', ana, format('delete from public.project_social_accounts where user_id = %L', ana)),
    pg_temp.tenta('authenticated', ana, 'select 1 from public.project_social_accounts'), pg_temp.tenta('authenticated', bia, 'select 1 from public.project_social_accounts'), pg_temp.tenta('anon', null, 'select 1 from public.project_social_accounts'));
  insert into resultado (trava, obtive, esperado) values ('regra 1 · a pessoa só lê, e só a dela', x, '42501 42501 42501 ok 3 ok 1 42501');

  x := pg_temp.escolhe(p1, ana, 'live', cl) || ' | ' || pg_temp.escolhas(ana);
  x := x || ' | ' || pg_temp.escolhe(p1, ana, 'simulated', c1);
  x := x || ' | ' || pg_temp.escolhas(ana);
  insert into resultado (trava, obtive, esperado) values ('regra 2 · o ensaio troca só a escolha dele', x,
    'ok 1 | P1:live:loja P1:simulated:perfil P2:simulated:loja P3:simulated:perfil | ok 1 | P1:live:loja P1:simulated:loja P2:simulated:loja P3:simulated:perfil');
  x := pg_temp.escolhe(p2, ana, 'live', c1) || ' ' || pg_temp.escolhe(p1, ana, 'simulated', cl);
  insert into resultado (trava, obtive, esperado) values ('regra 2 · conta de ensaio nunca na escolha real, nem o contrário', x, '23503 23503');

  -- Ana e Bia com escolha real e de ensaio; Ana, com a real em dois projetos. Ana pede também o projeto de Bia.
  x := concat_ws(' ', public.save_social_account(cbl, bia, 'live', 'loja', esc, 'b', 'b', now(), now(), false), pg_temp.escolhe(pb, bia, 'live', cbl), pg_temp.escolhe(p2, ana, 'live', cl));
  x := x || ' | ' || pg_temp.limpa(pb, ana, 'simulated') || ' ' || pg_temp.limpa(p1, ana, 'simulated');
  x := x || ' | ' || pg_temp.escolhas(ana) || ' | ' || pg_temp.escolhas(bia) || ' | ' || (select count(*) from public.social_accounts where user_id = ana) || ' contas';
  insert into resultado (trava, obtive, esperado) values ('limpar · o ensaio: a real, os outros projetos e os de Bia ficam', x,
    'saved ok 1 ok 1 | ok 0 ok 1 | P1:live:loja P2:live:loja P2:simulated:loja P3:simulated:perfil | PB:live:loja PB:simulated:loja | 3 contas');
  x := pg_temp.escolhe(p1, ana, 'simulated', c1) || ' | ' || pg_temp.limpa(pb, ana, 'live') || ' ' || pg_temp.limpa(p1, ana, 'live');
  x := x || ' | ' || pg_temp.escolhas(ana) || ' | ' || pg_temp.escolhas(bia) || ' | ' || (select count(*) from public.social_accounts where user_id = ana) || ' contas';
  insert into resultado (trava, obtive, esperado) values ('limpar · a real: o ensaio, os outros projetos e os de Bia ficam', x,
    'ok 1 | ok 0 ok 1 | P1:simulated:loja P2:live:loja P2:simulated:loja P3:simulated:perfil | PB:live:loja PB:simulated:loja | 3 contas');
  x := pg_temp.limpa(p2, ana, 'live') || ' ' || pg_temp.limpa(pb, bia, 'live');
  x := x || ' | ' || pg_temp.liga(p1, ana, 'simulated', c2) || ' ' || pg_temp.liga(p2, ana, 'live', cbl) || ' ' || pg_temp.liga(p1, ana, 'live', cl);
  x := x || ' | ' || pg_temp.escolhas(ana) || ' | ' || pg_temp.escolhas(bia);
  insert into resultado (trava, obtive, esperado) values ('ligar · com escolha não troca; conta alheia, não; sem escolha, escolhe', x,
    'ok 1 ok 1 | ok 0 23503 ok 1 | P1:live:loja P1:simulated:loja P2:simulated:loja P3:simulated:perfil | PB:simulated:loja');

  x := concat_ws(' ', pg_temp.reserva(ana, 'simulated', c2, v1), pg_temp.reserva(ana, 'simulated', c1, v2), pg_temp.reserva(ana, 'simulated', c1, v2));
  insert into resultado (trava, obtive, esperado) values ('regra 6 · vídeo de outro projeto e vídeo sem projeto; o segundo clique não', x, 'reserved reserved duplicate');
  x := concat_ws(' ', pg_temp.reserva(ana, 'simulated', c1, vb), pg_temp.reserva(ana, 'simulated', c1, vx), pg_temp.reserva(ana, 'simulated', c1, foto),
    pg_temp.reserva(bia, 'simulated', c1, vb), pg_temp.reserva(ana, 'simulated', cb, v1), pg_temp.reserva(ana, 'live', c1, v1));
  insert into resultado (trava, obtive, esperado) values ('regra 6 · vídeo alheio (2), foto, conta alheia (2), outro ambiente', x, 'video video video account account account');

  -- c1 está em P1 e P2 (ensaio); cl em P1 (real); c2 em P3.
  update public.social_posts set created_at = now() - interval '3 minutes' where account_id in (c1, c2) and user_id = ana;
  x := public.begin_social_unlink(ana, 'simulated', c1) || ' ' || public.reserve_social_post(gen_random_uuid(), ana, 'simulated', c1, v1, '{}')
    || ' ' || pg_temp.tenta('service_role', ana, format('delete from public.social_accounts where id = %L and status = ''revoking''', c1));
  x := x || ' | ' || pg_temp.escolhas(ana) || ' | ' || (select count(*) from public.projects where user_id = ana) || ' projetos ' || (select count(*) from public.assets where user_id = ana) || ' arquivos | ' || pg_temp.escolhas(bia);
  insert into resultado (trava, obtive, esperado) values ('regra 5 · desligar esvazia só a escolha daquela conta', x, 'true account ok 1 | P1:live:loja P3:simulated:perfil | 3 projetos 3 arquivos | PB:simulated:loja');

  x := concat_ws(' ', pg_temp.tenta('authenticated', ana, format('delete from public.projects where id = %L', p1)), pg_temp.tenta('authenticated', ana, format('delete from public.projects where id = %L', p2)), pg_temp.tenta('authenticated', ana, format('delete from public.projects where id = %L', p3)));
  x := x || ' | ' || pg_temp.escolhas(ana) || ' | ' || (select string_agg(open_id || ':' || environment, ' ' order by open_id) from public.social_accounts where user_id = ana);
  x := x || ' | ' || public.begin_social_unlink(ana, 'simulated', c2) || ' ' || pg_temp.tenta('service_role', ana, format('delete from public.social_accounts where id = %L and status = ''revoking''', c2));
  insert into resultado (trava, obtive, esperado) values ('regra 4 · sem projeto nenhum, as contas ficam e ainda se desligam', x, 'ok 1 ok 1 ok 1 | nenhuma | loja:live perfil:simulated | true ok 1');

  -- A contagem vem em outro comando: no mesmo, ela ainda veria as linhas de antes.
  x := pg_temp.tenta('none', null, format('delete from auth.users where id = %L', ana));
  x := x || ' ' || (select count(*) from public.social_accounts where user_id = ana) || ' ' || (select count(*) from public.social_posts where user_id = ana) || ' ' || pg_temp.escolhas(bia);
  x := x || ' | ' || pg_temp.tenta('none', null, format('delete from auth.users where id = %L', bia));
  x := x || ' ' || (select count(*) from public.project_social_accounts where user_id = bia) || ' ' || (select count(*) from public.social_accounts where user_id = bia);
  insert into resultado (trava, obtive, esperado) values ('regra 4 · excluir a pessoa, uma sem escolha e outra com', x, 'ok 1 0 0 PB:simulated:loja | ok 1 0 0');
end; $$;

-- ---------------------------------------------------------------------------
-- Rascunho — a conta vale com publicar ou enviar rascunho, e religar só pode perder o rascunho (§16).
-- ---------------------------------------------------------------------------
do $$
declare
  ana uuid := gen_random_uuid(); video uuid := gen_random_uuid(); conta uuid; caso text[]; x text := ''; situacao text;
  b text := 'user.info.basic'; p text := 'video.publish'; u text := 'video.upload';
begin
  insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values (ana, 'authenticated', 'authenticated', ana || '@trava.invalid', '{}', '{}', now(), now());

  foreach x in array array[p, u, concat_ws(' ', p, u), ''] loop
    conta := gen_random_uuid();
    perform public.save_social_account(conta, ana, 'simulated', 'nova-' || x, string_to_array(concat_ws(' ', b, nullif(x, '')), ' '), 'a', 'r', now(), now(), false);
    situacao := concat_ws(' ', situacao, (select status from public.social_accounts where id = conta));
  end loop;
  insert into resultado (trava, obtive, esperado) values
    ('rascunho · conta nova: só publicar, só rascunho, as duas, nenhuma', situacao, 'active active active revoking');

  -- [o que tinha, o que voltou]: recusado, nem as permissões nem os tokens mudam.
  x := '';
  foreach caso slice 1 in array array[
    [concat_ws(' ', b, p, u), concat_ws(' ', b, p)], [concat_ws(' ', b, u), concat_ws(' ', b, p)], [concat_ws(' ', b, p), concat_ws(' ', b, p, u)],
    [concat_ws(' ', b, p, u), concat_ws(' ', b, u)], [concat_ws(' ', b, p), concat_ws(' ', b, u)], [concat_ws(' ', b, u), b],
    [concat_ws(' ', b, p, u), concat_ws(' ', p, u)], [concat_ws(' ', b, p, u, 'video.list'), concat_ws(' ', b, p, u)]] loop
    conta := gen_random_uuid();
    perform public.save_social_account(conta, ana, 'simulated', conta::text, string_to_array(caso[1], ' '), 'velho', 'r', now(), now(), false);
    update public.social_accounts set status = 'needs_login' where id = conta and status = 'active';
    perform public.save_social_account(conta, ana, 'simulated', conta::text, string_to_array(caso[2], ' '), 'novo', 'r', now(), now(), true);
    x := concat_ws(' ', nullif(x, ''), (select case
        when a.status = 'active' and a.scopes = string_to_array(caso[2], ' ') and t.access_token = 'novo' then 'gravou'
        when a.status = 'needs_login' and a.scopes = string_to_array(caso[1], ' ') and t.access_token = 'velho' then 'recusou'
        else 'misturou' end
      from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = conta));
  end loop;
  insert into resultado (trava, obtive, esperado) values
    ('rascunho · religar: perder só o rascunho passa; publicar, o básico, qualquer outra ou as duas de envio, não', x,
     'gravou gravou gravou recusou recusou recusou recusou recusou');

  insert into public.assets (id, user_id, kind, source, storage_path, mime_type) values (video, ana, 'video', 'upload', 't/' || video, 'video/mp4');
  update public.social_accounts set status = 'active' where id = conta;
  perform public.reserve_social_post(video, ana, 'simulated', conta, video, '{"draft": true}');
  x := (select status || ' ' || (delivered_at is null) from public.social_posts where id = video);
  -- Já no aplicativo: segue «processing», e nem rascunho nem publicação do mesmo vídeo.
  x := x || ' ' || pg_temp.tenta('service_role', ana, format('update public.social_posts set status = ''processing'', delivered_at = now() where id = %L', video));
  x := x || ' ' || pg_temp.reserva(ana, 'simulated', conta, video) || ' ' || pg_temp.tenta('authenticated', ana, 'update public.social_posts set delivered_at = null');
  insert into resultado (trava, obtive, esperado) values
    ('rascunho · o aviso chegou: o servidor grava a hora, a pessoa não, e o vídeo não sai de novo', x, 'sending true ok 1 duplicate 42501');
end; $$;

-- ---------------------------------------------------------------------------
-- Afiliado — a conta do TikTok Shop, o vínculo com a de publicar e os tokens dela.
-- ---------------------------------------------------------------------------

-- O que há de uma pessoa: criador, ambiente, de qual conta de publicar, acessos e o token de acesso.
create function pg_temp.afiliadas(p_pessoa uuid) returns text language sql as $$
  select coalesce(string_agg(concat_ws(':', a.creator_open_id, a.environment, coalesce(s.open_id, 'solta'), coalesce(t.access_token, 'sem token')),
      ' ' order by a.creator_open_id, a.environment), 'nenhuma')
    from public.affiliate_accounts a left join public.social_accounts s on s.id = a.social_account_id
    left join public.affiliate_account_tokens t on t.account_id = a.id where a.user_id = p_pessoa $$;

do $$
declare
  ana uuid := gen_random_uuid(); bia uuid := gen_random_uuid();
  c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid(); cl uuid := gen_random_uuid(); cb uuid := gen_random_uuid(); cx uuid := gen_random_uuid();
  a1 uuid; a2 uuid; ab uuid; x text;
  esc text[] := array['user.info.basic', 'video.publish']; ac text[] := array['creator.affiliate.info'];
begin
  insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  select u, 'authenticated', 'authenticated', u || '@trava.invalid', '{}', '{}', now(), now() from unnest(array[ana, bia]) u;
  perform public.save_social_account(c1, ana, 'simulated', 'p1', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(c2, ana, 'simulated', 'p2', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(cl, ana, 'live', 'p1', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(cb, bia, 'simulated', 'p1', esc, 'a', 'r', now(), now(), false),
    public.save_social_account(cx, bia, 'simulated', 'p2', esc, 'a', 'r', now(), now(), false);

  a1 := (public.save_affiliate_account(ana, 'simulated', 'k1', c1, ac, 't1', 'r1', now(), now())).id;
  ab := (public.save_affiliate_account(bia, 'simulated', 'k1', cb, ac, 'tb', 'rb', now(), now())).id;
  insert into resultado (trava, obtive, esperado) values ('afiliado · o mesmo criador em duas pessoas, cada uma com a sua',
    pg_temp.afiliadas(ana) || ' | ' || pg_temp.afiliadas(bia), 'k1:simulated:p1:t1 | k1:simulated:p1:tb');

  -- Religar, com tudo o que se sabia e uma renovação a caminho.
  update public.affiliate_accounts set permissions = '{X}', username = 'ana', profile_read_at = now(), linked_at = now() - interval '1 day' where id = a1;
  update public.affiliate_account_tokens set linked_at = now() - interval '1 day', renewal_owner = ana, renewal_until = now() where account_id = a1;
  x := ((public.save_affiliate_account(ana, 'simulated', 'k1', c1, ac || 'creator.showcase.read'::text, 't2', 'r2', now() + interval '7 days', now() + interval '365 days')).id = a1)::text;
  x := x || ' ' || (select concat_ws(' ', a.username, a.permissions is null and a.profile_read_at is null, cardinality(a.scopes), t.access_token || t.refresh_token, t.linked_at = now() and a.linked_at = t.linked_at,
      t.renewal_owner is null, t.access_expires_at = now() + interval '7 days', t.refresh_expires_at = now() + interval '365 days')
    from public.affiliate_accounts a join public.affiliate_account_tokens t on t.account_id = a.id where a.id = a1);
  insert into resultado (trava, obtive, esperado) values ('afiliado · religar: a mesma linha, acessos, tokens e hora novos, e a trava solta', x || ' | ' || pg_temp.afiliadas(bia),
    'true ana t 2 t2r2 t t t t | k1:simulated:p1:tb');

  -- Outra a partir da mesma conta de publicar; depois a primeira, a partir da outra.
  a2 := (public.save_affiliate_account(ana, 'simulated', 'k2', c1, ac, 't3', 'r3', now(), now())).id;
  x := pg_temp.afiliadas(ana);
  perform public.save_affiliate_account(ana, 'simulated', 'k1', c2, ac, 't4', 'r4', now(), now());
  insert into resultado (trava, obtive, esperado) values ('afiliado · o vínculo passa para a nova, um para cada lado', x || ' | ' || pg_temp.afiliadas(ana),
    'k1:simulated:solta:t2 k2:simulated:p1:t3 | k1:simulated:p2:t4 k2:simulated:p1:t3');

  -- De outra pessoa, de outro ambiente e uma que já saiu: grava a ligação, e o vínculo que havia fica.
  perform public.save_affiliate_account(ana, 'simulated', 'k2', cb, ac, 't5', 'r5', now(), now()), public.save_affiliate_account(ana, 'simulated', 'k2', cl, ac, 't6', 'r6', now(), now()),
    public.save_affiliate_account(ana, 'simulated', 'k3', gen_random_uuid(), ac, 't7', 'r7', now(), now());
  x := pg_temp.afiliadas(ana) || ' | ' || pg_temp.afiliadas(bia);
  x := x || ' | ' || pg_temp.tenta('service_role', ana, format('update public.affiliate_accounts set social_account_id = %L where id = %L', cx, a2))
    || ' ' || pg_temp.tenta('service_role', ana, format('update public.affiliate_accounts set social_account_id = %L where id = %L', cl, a2))
    || ' ' || pg_temp.tenta('service_role', ana, format('update public.affiliate_accounts set social_account_id = %L where id = %L', c2, a2));
  insert into resultado (trava, obtive, esperado) values ('afiliado · conta de publicar alheia, de outro ambiente ou já usada nunca vira vínculo', x,
    'k1:simulated:p2:t4 k2:simulated:p1:t6 k3:simulated:solta:t7 | k1:simulated:p1:tb | 23503 23503 23505');

  x := pg_temp.tenta('service_role', ana, format('select public.save_affiliate_account(%L, ''simulated'', ''k9'', %L, %L, null, ''r'', now(), now())', ana, c1, ac))
    || ' ' || pg_temp.tenta('service_role', ana, format('select public.save_affiliate_account(%L, ''teste'', ''k9'', %L, %L, ''a'', ''r'', now(), now())', ana, c1, ac))
    || ' ' || pg_temp.tenta('service_role', ana, format('select public.save_affiliate_account(%L, ''simulated'', '' '', %L, %L, ''a'', ''r'', now(), now())', ana, c1, ac));
  insert into resultado (trava, obtive, esperado) values ('afiliado · sem token, fora dos dois ambientes ou sem criador: nada entra, nem o vínculo muda', x || ' | ' || pg_temp.afiliadas(ana),
    '23502 23514 23514 | k1:simulated:p2:t4 k2:simulated:p1:t6 k3:simulated:solta:t7');

  x := concat_ws(' ', pg_temp.tenta('authenticated', ana, 'select 1 from public.affiliate_accounts'), pg_temp.tenta('authenticated', bia, 'select 1 from public.affiliate_accounts'),
    pg_temp.tenta('authenticated', ana, 'select 1 from public.affiliate_account_tokens'), pg_temp.tenta('anon', null, 'select 1 from public.affiliate_accounts'),
    pg_temp.tenta('authenticated', ana, format('select public.save_affiliate_account(%L, ''simulated'', ''k9'', %L, %L, ''a'', ''r'', now(), now())', ana, c1, ac)));
  insert into resultado (trava, obtive, esperado) values ('afiliado · a pessoa só lê as dela, nunca os tokens, e não chama a função', x, 'ok 3 ok 1 42501 42501 42501');

  -- Desligar cada lado.
  update public.social_accounts set status = 'revoking', delete_by = now() where id = c1;
  x := pg_temp.tenta('service_role', ana, format('delete from public.social_accounts where id = %L', c1));
  x := x || ' ' || pg_temp.afiliadas(ana);
  x := x || ' | ' || pg_temp.tenta('service_role', ana, format('delete from public.affiliate_accounts where id = %L', a1));
  x := x || ' ' || pg_temp.afiliadas(ana) || ' ' || (select count(*) from public.affiliate_account_tokens where account_id = a1) || ' ' || (select string_agg(open_id || ':' || environment, ' ' order by open_id, environment) from public.social_accounts where user_id = ana);
  insert into resultado (trava, obtive, esperado) values ('afiliado · desligar a de publicar só solta o vínculo; desligar a de afiliado leva os tokens e deixa a de publicar', x,
    'ok 1 k1:simulated:p2:t4 k2:simulated:solta:t6 k3:simulated:solta:t7 | ok 1 k2:simulated:solta:t6 k3:simulated:solta:t7 0 p1:live p2:simulated');

  x := pg_temp.tenta('none', null, format('delete from auth.users where id = %L', ana));
  x := x || ' ' || pg_temp.afiliadas(ana) || ' ' || pg_temp.afiliadas(bia) || ' ' || (select count(*) from public.affiliate_account_tokens where account_id in (a1, a2));
  insert into resultado (trava, obtive, esperado) values ('afiliado · excluir a pessoa leva as dela, e só as dela', x, 'ok 1 nenhuma k1:simulated:p1:tb 0');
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

  raise exception E'\n\n RELATORIO DAS TRAVAS — T4a C1b, P2, rascunho e afiliado (contas do TikTok)\n Este "erro" E o relatorio. Nada foi gravado: ele tambem e o rollback.\n\n%\n\n TOTAL %  ·  OK %  ·  FALHA %\n',
    v_rel, v_total, v_ok, v_total - v_ok;
end;
$$;

rollback;
