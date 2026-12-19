-- ---------------------------------------------------------------------------
-- EXCLUIR PERSONAGEM (19/12/2026). Executada, não avaliada.
-- ---------------------------------------------------------------------------
--
-- ⚠  RODE O ARQUIVO INTEIRO. O `begin;` da primeira linha e o `rollback;` da
--    última são o que faz isto não deixar rastro: as personagens, as versões, as
--    imagens, a geração, a leitura e os lançamentos de teste nascem e morrem
--    dentro da mesma transação.
--
-- O QUE ELE PROVA
--
-- A migration `20261219030459_excluir_personagem.sql` faz «Excluir personagem»
-- apagar de verdade, pela função `delete_character`. Este arquivo monta uma
-- personagem X com tudo o que uma personagem usada tem — versão salva com folha
-- e visual, imagens ligadas, um cliente, uma geração cobrada, uma leitura de
-- foto cobrada — e uma personagem Y, igual, de controle. Exclui X e confere:
--
--   o que SAI   a personagem, as versões, os vínculos das imagens e do cliente;
--   o que FICA  a geração e a leitura (soltas), os lançamentos (apontando para
--               elas, sem mudar uma vírgula), a carteira igual à soma do extrato,
--               e os arquivos;
--   o @         livre na hora;
--   a porta     só a dona passa; e, fora da função, versão salva continua
--               impossível de apagar — nem com a marca posta à mão.
--
--     Trava que nunca reprovou de verdade ainda não é trava.  (regra do Jorge)
--
-- Não lê nem grava dado de ninguém além do que ela mesma cria, e desfaz tudo.
-- Pega o primeiro usuário que achar só para ser dono das linhas de teste; no
-- banco de ensaio, sem usuário, cria um dentro da transação.
-- ---------------------------------------------------------------------------

begin;

create temp table resultado (
  n          integer,
  trava      text,
  tentei     text,
  aconteceu  text,
  esperado   text,
  veredito   text
) on commit drop;

do $$
declare
  v_user      uuid;
  v_user_2    uuid;
  v_tem_2     boolean;
  v_x         uuid;
  v_y         uuid;
  v_vx        uuid;
  v_vy        uuid;
  v_folha_x   uuid;
  v_visual_x  uuid;
  v_folha_y   uuid;
  v_project   uuid;
  v_model     uuid;
  v_ger       uuid;
  v_ext       uuid;
  v_lanc_ger  uuid;
  v_lanc_ext  uuid;
  v_handle_x  text;
  v_sufixo    text := substr(md5(clock_timestamp()::text), 1, 8);
  v_ok        boolean;
  v_estado    text;
  v_n         integer;
  v_saldo     integer;
  v_soma      integer;
  v_ledger_antes integer;
  v_prod      uuid;
begin
  if to_regprocedure('public.delete_character(uuid)') is null then
    raise exception 'a migration 20261219030459_excluir_personagem ainda não está aplicada neste banco — não existe delete_character';
  end if;

  select id into v_user from auth.users order by created_at limit 1;
  if v_user is null then
    v_user := gen_random_uuid();
    insert into auth.users (id) values (v_user);
  end if;

  select m.id into v_model from public.ai_models m order by m.slug limit 1;
  if v_model is null then
    raise exception 'faltou cenário: o catálogo ai_models está vazio';
  end if;

  perform set_config('request.jwt.claims', json_build_object('sub', v_user::text)::text, true);

  -- As imagens: a folha e o visual de X, a folha de Y.
  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-excluir/' || v_sufixo || '/folha-x.png', 'image/png') returning id into v_folha_x;
  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-excluir/' || v_sufixo || '/visual-x.png', 'image/png') returning id into v_visual_x;
  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-excluir/' || v_sufixo || '/folha-y.png', 'image/png') returning id into v_folha_y;

  v_handle_x := 'trava-excluir-x-' || v_sufixo;

  insert into public.entities (user_id, kind, handle, display_name)
  values (v_user, 'character', v_handle_x, 'Trava Excluir X') returning id into v_x;
  insert into public.entities (user_id, kind, handle, display_name)
  values (v_user, 'character', 'trava-excluir-y-' || v_sufixo, 'Trava Excluir Y') returning id into v_y;

  insert into public.entity_images (entity_id, asset_id, user_id, role) values
    (v_x, v_folha_x, v_user, 'folha_completa'),
    (v_x, v_visual_x, v_user, 'visual_rosto'),
    (v_y, v_folha_y, v_user, 'folha_completa');

  insert into public.entity_versions (entity_id, user_id, sheet)
  values (v_x, v_user, jsonb_build_object(
    'imagens_canonicas', jsonb_build_object('folha_completa', v_folha_x::text),
    'visuais', jsonb_build_array(jsonb_build_object(
      'chave', 'cereja', 'nome', 'Cereja', 'rosto', v_visual_x::text, 'corpo', null))
  )) returning id into v_vx;
  update public.entities set active_version_id = v_vx where id = v_x;

  insert into public.entity_versions (entity_id, user_id, sheet)
  values (v_y, v_user, jsonb_build_object(
    'imagens_canonicas', jsonb_build_object('folha_completa', v_folha_y::text)
  )) returning id into v_vy;
  update public.entities set active_version_id = v_vy where id = v_y;

  -- Um cliente com X dentro.
  insert into public.projects (user_id, name) values (v_user, 'trava excluir ' || v_sufixo) returning id into v_project;
  insert into public.project_entities (project_id, entity_id, user_id) values (v_project, v_x, v_user);

  -- O dinheiro: um depósito, e os dois débitos que uma personagem usada deixa —
  -- uma imagem gerada com ela e uma leitura de foto da ficha.
  insert into public.generations (user_id, provider, model, status, entity_id, entity_version_id, sheet_source, sparks_charged)
  values (v_user, 'trava', 'trava-excluir', 'succeeded', v_x, v_vx, 'version', 75) returning id into v_ger;
  insert into public.extractions (user_id, subject, entity_id, model_id, source, status, sparks_charged, source_text)
  values (v_user, 'character', v_x, v_model, 'text', 'succeeded', 20, 'texto de teste da trava') returning id into v_ext;

  insert into public.ledger_transactions (user_id, kind, amount_cents, description)
  values (v_user, 'deposit', 1000, 'trava excluir personagem — desfeito pelo rollback');
  insert into public.ledger_transactions (user_id, kind, amount_cents, description, generation_id)
  values (v_user, 'debit', -75, 'trava excluir personagem — geração', v_ger) returning id into v_lanc_ger;
  insert into public.ledger_transactions (user_id, kind, amount_cents, description, extraction_id)
  values (v_user, 'debit', -20, 'trava excluir personagem — leitura', v_ext) returning id into v_lanc_ext;

  select count(*) into v_ledger_antes from public.ledger_transactions where user_id = v_user;

  -- Um SEGUNDO dono, para o caso "a personagem não é sua". Guardado: se o schema
  -- do auth não deixar, o teste vira "nao exercitado" COM NOME — nunca OK.
  begin
    v_user_2 := gen_random_uuid();
    insert into auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    values (v_user_2, 'authenticated', 'authenticated', 'teste-excluir-' || v_user_2::text || '@exemplo.invalido',
            '{}'::jsonb, '{}'::jsonb, now(), now());
    v_tem_2 := true;
  exception when others then
    v_tem_2 := false;
  end;

  -- =========================================================================
  -- A PORTA, ANTES: quem não é dona não passa
  -- =========================================================================

  -- 1 · sem sessão
  perform set_config('request.jwt.claims', '', true);
  begin
    v_ok := public.delete_character(v_y);
    v_estado := 'devolveu ' || coalesce(v_ok::text, 'nulo');
  exception when insufficient_privilege then v_estado := 'recusou (insufficient_privilege)';
  end;
  insert into resultado values (1, 'a porta', 'excluir sem estar logado',
    v_estado, 'recusou (insufficient_privilege)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 2 · outra dona
  if v_tem_2 then
    perform set_config('request.jwt.claims', json_build_object('sub', v_user_2::text)::text, true);
    begin
      v_ok := public.delete_character(v_y);
      v_estado := 'devolveu ' || coalesce(v_ok::text, 'nulo') || ' · Y existe: '
        || exists (select 1 from public.entities where id = v_y)::text;
    exception when others then v_estado := 'erro: ' || sqlerrm;
    end;
    insert into resultado values (2, 'a porta', 'excluir a personagem de outra pessoa',
      v_estado, 'devolveu false · Y existe: true', case when v_estado = 'devolveu false · Y existe: true' then 'OK' else 'FALHA' end);
  else
    insert into resultado values (2, 'a porta', 'excluir a personagem de outra pessoa',
      'o schema do auth não deixou criar um segundo dono', 'devolveu false · Y existe: true', 'nao exercitado');
  end if;

  perform set_config('request.jwt.claims', json_build_object('sub', v_user::text)::text, true);

  -- 3 · um produto não é personagem
  begin
    insert into public.entities (user_id, kind, handle, display_name)
    values (v_user, 'product', 'trava-excluir-p-' || v_sufixo, 'Trava Produto') returning id into v_prod;
    v_ok := public.delete_character(v_prod);
    v_estado := 'devolveu ' || coalesce(v_ok::text, 'nulo') || ' · o produto existe: '
      || exists (select 1 from public.entities where id = v_prod)::text;
    insert into resultado values (3, 'a porta', 'excluir, pela função, algo que não é personagem',
      v_estado, 'devolveu false · o produto existe: true',
      case when v_estado = 'devolveu false · o produto existe: true' then 'OK' else 'FALHA' end);
  exception when others then
    insert into resultado values (3, 'a porta', 'excluir, pela função, algo que não é personagem',
      'erro: ' || sqlerrm, 'devolveu false · o produto existe: true', 'FALHA');
  end;

  -- =========================================================================
  -- FORA DA PORTA: a trava das versões continua de pé
  -- =========================================================================

  -- 4 · apagar uma versão salva direto
  begin
    delete from public.entity_versions where id = v_vy;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  insert into resultado values (4, 'versão congelada', 'apagar uma versão salva direto, sem a função',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 5 · a marca posta à mão, com a personagem ainda de pé
  perform set_config('tks.excluindo_personagem', v_y::text, true);
  begin
    delete from public.entity_versions where id = v_vy;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  perform set_config('tks.excluindo_personagem', '', true);
  insert into resultado values (5, 'versão congelada', 'pôr a marca da exclusão à mão e apagar uma versão de quem ainda existe',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 6 · apagar a personagem direto, sem a função
  begin
    delete from public.entities where id = v_y;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  insert into resultado values (6, 'versão congelada', 'apagar uma personagem com versão salva direto, sem a função',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 7 · leitura nova de personagem sem personagem
  begin
    insert into public.extractions (user_id, subject, entity_id, model_id, source, status, sparks_charged, source_text)
    values (v_user, 'character', null, v_model, 'text', 'failed', 0, 'texto de teste da trava');
    v_estado := 'gravou';
  exception when check_violation then v_estado := 'recusou (check_violation)';
  end;
  insert into resultado values (7, 'leitura de personagem', 'gravar uma leitura de personagem sem personagem',
    v_estado, 'recusou (check_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- =========================================================================
  -- A EXCLUSÃO
  -- =========================================================================

  -- 8 · a dona exclui X
  begin
    v_ok := public.delete_character(v_x);
    v_estado := 'devolveu ' || coalesce(v_ok::text, 'nulo');
  exception when others then v_estado := 'erro: ' || sqlerrm;
  end;
  insert into resultado values (8, 'a exclusão', 'a dona exclui uma personagem usada',
    v_estado, 'devolveu true', case when v_estado = 'devolveu true' then 'OK' else 'FALHA' end);

  -- 9 · o que sai
  v_estado := format('personagem %s · versões %s · imagens ligadas %s · no cliente %s',
    (select count(*) from public.entities where id = v_x),
    (select count(*) from public.entity_versions where entity_id = v_x),
    (select count(*) from public.entity_images where entity_id = v_x),
    (select count(*) from public.project_entities where entity_id = v_x));
  insert into resultado values (9, 'o que sai', 'contar o que restou de X',
    v_estado, 'personagem 0 · versões 0 · imagens ligadas 0 · no cliente 0',
    case when v_estado = 'personagem 0 · versões 0 · imagens ligadas 0 · no cliente 0' then 'OK' else 'FALHA' end);

  -- 10 · a geração fica, solta
  select format('existe %s · personagem %s · versão %s · cobrou %s',
           count(*), coalesce(max(entity_id::text), 'nula'), coalesce(max(entity_version_id::text), 'nula'), coalesce(max(sparks_charged), -1))
    into v_estado
    from public.generations where id = v_ger;
  insert into resultado values (10, 'o que fica', 'a geração que X fez',
    v_estado, 'existe 1 · personagem nula · versão nula · cobrou 75',
    case when v_estado = 'existe 1 · personagem nula · versão nula · cobrou 75' then 'OK' else 'FALHA' end);

  -- 11 · a leitura fica, solta
  select format('existe %s · personagem %s · cobrou %s',
           count(*), coalesce(max(entity_id::text), 'nula'), coalesce(max(sparks_charged), -1))
    into v_estado
    from public.extractions where id = v_ext;
  insert into resultado values (11, 'o que fica', 'a leitura paga da ficha de X',
    v_estado, 'existe 1 · personagem nula · cobrou 20',
    case when v_estado = 'existe 1 · personagem nula · cobrou 20' then 'OK' else 'FALHA' end);

  -- 12 · o extrato não mudou uma vírgula
  select count(*) into v_n from public.ledger_transactions where user_id = v_user;
  v_estado := format('lançamentos %s de %s · a geração ainda aponta: %s · a leitura ainda aponta: %s',
    v_n, v_ledger_antes,
    exists (select 1 from public.ledger_transactions where id = v_lanc_ger and generation_id = v_ger and amount_cents = -75)::text,
    exists (select 1 from public.ledger_transactions where id = v_lanc_ext and extraction_id = v_ext and amount_cents = -20)::text);
  insert into resultado values (12, 'o que fica', 'o extrato depois da exclusão',
    v_estado, format('lançamentos %s de %s · a geração ainda aponta: true · a leitura ainda aponta: true', v_ledger_antes, v_ledger_antes),
    case when v_estado = format('lançamentos %s de %s · a geração ainda aponta: true · a leitura ainda aponta: true', v_ledger_antes, v_ledger_antes)
         then 'OK' else 'FALHA' end);

  -- 13 · carteira = soma do extrato
  select w.balance_cents into v_saldo from public.wallets w where w.user_id = v_user;
  select coalesce(sum(amount_cents), 0) into v_soma from public.ledger_transactions where user_id = v_user;
  v_estado := format('carteira %s · soma %s', coalesce(v_saldo::text, 'sem carteira'), v_soma);
  insert into resultado values (13, 'o que fica', 'a carteira contra o extrato',
    v_estado, format('carteira %s · soma %s', v_soma, v_soma),
    case when v_saldo = v_soma then 'OK' else 'FALHA' end);

  -- 14 · os arquivos ficam
  v_estado := format('folha %s · visual %s',
    (select count(*) from public.assets where id = v_folha_x),
    (select count(*) from public.assets where id = v_visual_x));
  insert into resultado values (14, 'o que fica', 'os arquivos que eram de X',
    v_estado, 'folha 1 · visual 1', case when v_estado = 'folha 1 · visual 1' then 'OK' else 'FALHA' end);

  -- 15 · o @ fica livre na hora
  begin
    insert into public.entities (user_id, kind, handle, display_name)
    values (v_user, 'character', v_handle_x, 'Trava Excluir X de novo');
    v_estado := 'criou';
  exception when unique_violation then v_estado := 'recusou (o @ continua em uso)';
  end;
  insert into resultado values (15, 'o @', 'criar outra personagem com o mesmo @',
    v_estado, 'criou', case when v_estado = 'criou' then 'OK' else 'FALHA' end);

  -- 16 · Y, ao lado, não perdeu nada
  v_estado := format('personagem %s · versões %s · imagens ligadas %s',
    (select count(*) from public.entities where id = v_y),
    (select count(*) from public.entity_versions where entity_id = v_y),
    (select count(*) from public.entity_images where entity_id = v_y));
  insert into resultado values (16, 'a vizinha', 'Y depois de tudo',
    v_estado, 'personagem 1 · versões 1 · imagens ligadas 1',
    case when v_estado = 'personagem 1 · versões 1 · imagens ligadas 1' then 'OK' else 'FALHA' end);

  -- 17 · a marca não sobra na transação
  v_estado := coalesce(nullif(current_setting('tks.excluindo_personagem', true), ''), 'vazia');
  insert into resultado values (17, 'a porta', 'a marca da exclusão depois da função',
    v_estado, 'vazia', case when v_estado = 'vazia' then 'OK' else 'FALHA' end);
end;
$$;

-- ---------------------------------------------------------------------------
-- O relatório, forma 1: a tabela (no SQL Editor, aparece como resultado)
-- ---------------------------------------------------------------------------

select n as "#", veredito, trava, tentei, aconteceu, esperado
  from resultado
 order by n;

-- ---------------------------------------------------------------------------
-- O relatório, forma 2: a exceção — que é também o que desfaz tudo
-- ---------------------------------------------------------------------------

do $$
declare
  v_rel    text;
  v_total  integer;
  v_ok     integer;
  v_falhas integer;
begin
  select count(*),
         count(*) filter (where veredito = 'OK'),
         count(*) filter (where veredito = 'FALHA'),
         string_agg(
           lpad(n::text, 2) || '  ' || rpad(veredito, 7) || trava
           || E'\n      tentei:   ' || tentei
           || E'\n      obtive:   ' || aconteceu
           || E'\n      esperado: ' || esperado,
           E'\n' order by n)
    into v_total, v_ok, v_falhas, v_rel
    from resultado;

  raise exception E'\n\n=====================================================================\n RELATORIO DAS TRAVAS — EXCLUIR PERSONAGEM\n Este "erro" E o relatorio. Nada foi gravado: ele tambem e o rollback.\n=====================================================================\n\n%\n\n---------------------------------------------------------------------\n TOTAL %  ·  OK %  ·  FALHA %\n=====================================================================\n',
    v_rel, v_total, v_ok, v_falhas;
end;
$$;

rollback;
