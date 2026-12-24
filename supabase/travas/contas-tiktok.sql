-- ---------------------------------------------------------------------------
-- T4a · C1b — AS TRAVAS DAS CONTAS DO TIKTOK. Executadas, não avaliadas.
-- ---------------------------------------------------------------------------
--
-- ⚠  RODE O ARQUIVO INTEIRO. O `begin;` e o `rollback;` são o que faz isto não
--    deixar rastro. As pessoas, os Clientes, os vídeos e as contas de teste nascem
--    e morrem na mesma transação; nenhuma linha de gente de verdade é lida ou mudada.
--
-- Confere as migrations `20261224161205_contas_tiktok.sql` e `20261224181204_religar_contas_tiktok.sql`: quem pode o quê (condição 1
-- da blindagem), gravar a conta, reservar, desligar, o limite de tentativas e as
-- exclusões. NÃO confere reservar × desligar AO MESMO TEMPO: isso pede duas conexões.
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
  c_tabelas constant text[] := array['social_accounts', 'social_account_tokens', 'social_posts', 'action_attempts'];
  c_funcoes constant text[] := array['take_action_attempt', 'save_social_account', 'reserve_social_post', 'begin_social_unlink', 'refuse_social_renewal'];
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
  insert into resultado (trava, obtive, esperado) values ('RLS ligado', v_txt || ' de 4', '4 de 4');

  select coalesce(string_agg(tablename || ':' || cmd, ' ' order by tablename), '') into v_txt from pg_policies
   where schemaname = 'public' and tablename = any (c_tabelas);
  insert into resultado (trava, obtive, esperado) values
    ('políticas', v_txt, 'social_accounts:SELECT social_posts:SELECT');

  select coalesce(string_agg(r || ':' || t || ':' || p, ' ' order by t, r, p), '') into v_txt
    from unnest(array['anon', 'authenticated']) r, unnest(c_tabelas || 'platform_owners'::text) t, unnest(c_poderes) p
   where has_table_privilege(r, 'public.' || t, p);
  insert into resultado (trava, obtive, esperado) values
    ('permissões da pessoa nas 4 tabelas e em platform_owners', v_txt,
     'authenticated:platform_owners:SELECT authenticated:social_accounts:SELECT authenticated:social_posts:SELECT');

  select count(*) filter (where not prosecdef and proconfig = array['search_path=""'])
         || ' sem definer e com search_path, ' || count(*) filter (where has_function_privilege('anon', oid, 'EXECUTE')
                                                 or has_function_privilege('authenticated', oid, 'EXECUTE'))
         || ' abertas à pessoa, ' || count(*) filter (where has_function_privilege('service_role', oid, 'EXECUTE'))
         || ' do servidor'
    into v_txt from pg_proc where pronamespace = 'public'::regnamespace and proname = any (c_funcoes);
  insert into resultado (trava, obtive, esperado) values
    ('as 5 funções', v_txt, '5 sem definer e com search_path, 0 abertas à pessoa, 5 do servidor');

  select count(*) || ' de 16' into v_txt
    from unnest(c_tabelas) t, unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE']) p
   where has_table_privilege('service_role', 'public.' || t, p);
  v_txt := v_txt || ', assets ' || has_table_privilege('service_role', 'public.assets', 'SELECT');
  insert into resultado (trava, obtive, esperado) values
    ('o servidor lê e grava nas 4 tabelas, e lê os vídeos', v_txt, '16 de 16, assets true');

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
  v_t := public.save_social_account(v_c1, v_ana, v_p1, 'simulated', 'aberto-1', c_escopos, 'a1', 'r1', now(), now(), false);
  insert into resultado (trava, obtive, esperado) values ('conta nova', v_t || ' ' ||
    (select status from public.social_accounts where id = v_c1), 'saved active');

  v_txt := concat_ws(' ',
    public.save_social_account(v_c1, v_ana, v_p2, 'simulated', 'aberto-1', c_escopos, 'x', 'x', now(), now(), false),
    public.save_social_account(v_c1, v_ana, v_p1, 'simulated', 'aberto-1', array['user.info.basic'], 'x', 'x', now(), now(), false),
    public.save_social_account(v_c1, v_ana, v_p1, 'simulated', 'aberto-1', array['video.publish'], 'x', 'x', now(), now(), false),
    public.save_social_account(gen_random_uuid(), v_ana, v_p1, 'simulated', 'aberto-1', c_escopos, 'x', 'x', now(), now(), false));
  -- Outro comando: no mesmo, a leitura ainda veria os tokens de antes.
  v_txt := v_txt || ' ' || (select t.access_token || t.refresh_token || ' ' || (a.scopes = c_escopos)
    from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('outro Cliente, sem publicar, sem o básico e outro id não mexem na ligação boa', v_txt,
     'other-client missing-permission missing-permission changed a1r1 true');

  update public.social_accounts set status = 'needs_login' where id = v_c1;
  update public.social_account_tokens set renewal_owner = v_ana, renewal_until = now() where account_id = v_c1;
  v_t := public.save_social_account(v_c1, v_ana, v_p1, 'simulated', 'aberto-1', c_escopos, 'a2', 'r2', now(), now(), true);
  insert into resultado (trava, obtive, esperado) values ('ligar de novo', v_t || ' ' ||
    (select a.status || ' ' || t.access_token || t.refresh_token || ' ' || (t.renewal_owner is null)
       from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1),
    'saved active a2r2 true');

  -- A mesma conta do TikTok também em «live». Religa uma e depois a outra: cada uma acha só a dela.
  v_txt := public.save_social_account(v_cr, v_ana, v_p1, 'live', 'aberto-1', c_escopos, 'l1', 'l1', now(), now(), false);
  update public.social_accounts set checked_at = now() - interval '10 days' where id in (v_c1, v_cr);
  v_txt := v_txt || ' ' || public.save_social_account(v_c1, v_ana, v_p1, 'simulated', 'aberto-1', c_escopos || 'video.list'::text, 'a2', 'r2', now() + interval '1 day', now() + interval '9 days', true);
  v_txt := v_txt || ' ' || (select t.access_token || ' ' || (a.checked_at < now()) from public.social_accounts a
    join public.social_account_tokens t on t.account_id = a.id where a.id = v_cr);
  v_txt := v_txt || ' ' || public.save_social_account(v_cr, v_ana, v_p1, 'live', 'aberto-1', c_escopos, 'l2', 'l2', now(), now(), true);
  v_txt := v_txt || ' ' || (select concat_ws(' ', a.scopes = c_escopos || 'video.list'::text, a.checked_at = now(),
      t.access_expires_at = now() + interval '1 day', t.refresh_expires_at = now() + interval '9 days', t.access_token)
    from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('religar grava permissões, conferência e os dois vencimentos, só no ambiente dela', v_txt, 'saved saved l1 true saved t t t t a2');
  delete from public.social_accounts where id = v_cr;

  -- A conta foi apagada no meio do login: religar não a traz de volta. Nem sem dizer se é religar.
  v_txt := public.save_social_account(gen_random_uuid(), v_ana, v_p1, 'simulated', 'aberto-8', c_escopos, 'x', 'x', now(), now(), true)
    || ' ' || public.save_social_account(gen_random_uuid(), v_ana, v_p1, 'simulated', 'aberto-8', c_escopos, 'x', 'x', now(), now(), null);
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

  perform public.save_social_account(v_c2, v_ana, v_p1, 'simulated', 'aberto-2', array['user.info.basic'], 'a', 'r', now(), now(), false);
  v_t := public.save_social_account(v_c2, v_ana, v_p1, 'simulated', 'aberto-2', c_escopos, 'x', 'x', now(), now(), false);
  insert into resultado (trava, obtive, esperado) values ('sem a permissão nasce em revoking, e revoking não religa',
    (select status || ' ' || (delete_by = now() + interval '30 days') from public.social_accounts where id = v_c2) || ' ' || v_t,
    'revoking true revoking');

  update public.social_account_tokens set renewal_owner = v_ana, renewal_until = now() + interval '30 seconds' where account_id = v_c2;
  v_b := public.refuse_social_renewal(v_c2, v_ana);
  insert into resultado (trava, obtive, esperado) values ('renovação recusada em revoking: continua em revoking', v_b || ' ' ||
    (select status || ' ' || (delete_by is not null) from public.social_accounts where id = v_c2), 'true revoking true');

  v_t := pg_temp.tenta('service_role', v_ana, format(
    'select public.save_social_account(%L, %L, %L, ''simulated'', ''aberto-3'', %L, null, ''r'', now(), now(), false)',
    v_c3, v_ana, v_p1, c_escopos));
  insert into resultado (trava, obtive, esperado) values ('token que falta: a conta também não entra', v_t || ' ' ||
    (select count(*) from public.social_accounts where id = v_c3), '23502 0');

  v_t := pg_temp.tenta('service_role', v_ana, format(
    'select public.save_social_account(%L, %L, %L, ''simulated'', ''aberto-4'', %L, ''a'', ''r'', now(), now(), false)',
    gen_random_uuid(), v_ana, v_pb, c_escopos));
  insert into resultado (trava, obtive, esperado) values ('Cliente de outra pessoa', v_t, '23503');

  -- Bia liga a MESMA conta do TikTok no Cliente dela: é outra linha. Com o id da conta
  -- de Ana, é recusada, e a de Ana não muda.
  v_txt := public.save_social_account(v_cb, v_bia, v_pb, 'simulated', 'aberto-1', c_escopos, 'b', 'b', now(), now(), false) || ' ' ||
    pg_temp.tenta('service_role', v_bia, format(
      'select public.save_social_account(%L, %L, %L, ''simulated'', ''aberto-7'', %L, ''b'', ''b'', now(), now(), false)',
      v_c1, v_bia, v_pb, c_escopos));
  v_txt := v_txt || ' ' || (select (a.user_id = v_ana) || ' ' || t.access_token || t.refresh_token
    from public.social_accounts a join public.social_account_tokens t on t.account_id = a.id where a.id = v_c1);
  insert into resultado (trava, obtive, esperado) values
    ('outra pessoa liga a mesma conta à parte, e não toma a da primeira', v_txt, 'saved 23505 true a2r2');

  v_txt := pg_temp.tenta('service_role', v_ana, format(
      'select public.save_social_account(%L, %L, %L, ''teste'', ''aberto-5'', %L, ''a'', ''r'', now(), now(), false)',
      gen_random_uuid(), v_ana, v_p1, c_escopos)) || ' ' ||
    pg_temp.tenta('service_role', v_ana, format('select public.take_action_attempt(%L, ''teste'', ''x'', 1, 60)', v_ana));
  insert into resultado (trava, obtive, esperado) values ('ambiente fora dos dois valores', v_txt, '23514 23514');

  -- ----------------------------------------------------------------- reservar
  perform public.save_social_account(v_c3, v_ana, v_p1, 'live', 'aberto-3', c_escopos, 'a', 'r', now(), now(), false);
  update public.social_accounts set status = 'needs_login', checked_at = now() - interval '10 days' where id = v_c3;
  v_txt := concat_ws(' ',
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_v2, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_foto, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'live', v_c1, v_v1, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_bia, 'simulated', v_c1, v_v1, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_bia, 'simulated', v_c1, v_vb, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_vb, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_bia, 'simulated', v_cb, v_v1, '{}'),
    -- Um vídeo de Bia gravado com o Cliente de Ana: o Cliente confere, a pessoa não.
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c1, v_vx, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'simulated', v_c2, v_v1, '{}'),
    public.reserve_social_post(gen_random_uuid(), v_ana, 'live', v_c3, v_v1, '{}'));
  insert into resultado (trava, obtive, esperado) values
    ('recusas: vídeo de outro Cliente, foto, outro ambiente, conta alheia (2), vídeo alheio (3), revoking, needs_login', v_txt,
     'video video account account account video video video account account');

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
  insert into resultado (trava, obtive, esperado) values ('escritas da pessoa logada recusadas', v_n || ' de 12', '12 de 12');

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
  perform public.save_social_account(v_c4, v_ana, v_p1, 'simulated', 'aberto-6', c_escopos, 'a', 'r', now(), now(), false);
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
    ('excluir o Cliente: recusado com conta ligada, livre sem', v_txt, '23503 ok 1');

  delete from auth.users where id = v_ana;
  insert into resultado (trava, obtive, esperado) values ('excluir a pessoa: o que sobra dela nas 4 tabelas, e a conta da outra', (
    (select count(*) from public.social_accounts where user_id = v_ana) || ' ' ||
    (select count(*) from public.social_account_tokens where account_id in (v_c1, v_c2, v_c3, v_c4)) || ' ' ||
    (select count(*) from public.social_posts where user_id = v_ana) || ' ' ||
    (select count(*) from public.action_attempts where user_id = v_ana) || ' ' ||
    (select count(*) from public.social_accounts where id = v_cb)), '0 0 0 0 1');
end;
$$;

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

  raise exception E'\n\n RELATORIO DAS TRAVAS — T4a C1b (contas do TikTok)\n Este "erro" E o relatorio. Nada foi gravado: ele tambem e o rollback.\n\n%\n\n TOTAL %  ·  OK %  ·  FALHA %\n',
    v_rel, v_total, v_ok, v_total - v_ok;
end;
$$;

rollback;
