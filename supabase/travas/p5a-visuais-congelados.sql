-- ---------------------------------------------------------------------------
-- P5a — A TRAVA DAS IMAGENS CONGELADAS, AGORA COM OS VISUAIS. Executada, não avaliada.
-- ---------------------------------------------------------------------------
--
-- ⚠  RODE O ARQUIVO INTEIRO. O `begin;` da primeira linha e o `rollback;` da
--    última são o que faz isto não deixar rastro: a personagem, a versão e as
--    quatro imagens de teste nascem e morrem dentro da mesma transação.
--
-- O QUE ELE PROVA
--
-- A migration `20261219015150_visuais_congelados.sql` faz a trava de 07/08/2026
-- (`reject_canonical_entity_image_delete`) ler também `sheet -> 'visuais'`.
-- Este arquivo cria uma personagem de teste com UMA versão salva, que cita:
--
--   A   o Rosto de um visual
--   B   o Corpo do mesmo visual
--   D   a folha completa (o controle: a trava antiga tem de continuar valendo)
--
-- e uma imagem C ligada à personagem que versão nenhuma cita (só o rascunho).
-- Tenta apagar cada uma, e uma segunda versão com `visuais` malformado confere
-- que o guarda de tipo não derruba a trava.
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
  v_user    uuid;
  v_entity  uuid;
  v_a       uuid;
  v_b       uuid;
  v_c       uuid;
  v_d       uuid;
  v_sufixo  text := substr(md5(clock_timestamp()::text), 1, 8);
  v_estado  text;
  -- Cada tentativa abaixo roda num bloco begin … exception, que é uma
  -- subtransação: uma recusa não derruba o resto do arquivo.
begin
  if to_regprocedure('public.reject_canonical_entity_image_delete()') is null then
    raise exception 'a função reject_canonical_entity_image_delete não existe neste banco';
  end if;
  if position('visuais' in pg_get_functiondef('public.reject_canonical_entity_image_delete()'::regprocedure)) = 0 then
    raise exception 'a migration 20261219015150_visuais_congelados ainda não está aplicada neste banco — a função não lê visuais';
  end if;

  select id into v_user from auth.users order by created_at limit 1;
  if v_user is null then
    v_user := gen_random_uuid();
    insert into auth.users (id) values (v_user);
  end if;

  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-p5a/' || v_sufixo || '/a.png', 'image/png') returning id into v_a;
  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-p5a/' || v_sufixo || '/b.png', 'image/png') returning id into v_b;
  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-p5a/' || v_sufixo || '/c.png', 'image/png') returning id into v_c;
  insert into public.assets (user_id, kind, source, storage_path, mime_type)
  values (v_user, 'image', 'upload', 'trava-p5a/' || v_sufixo || '/d.png', 'image/png') returning id into v_d;

  insert into public.entities (user_id, kind, handle, display_name)
  values (v_user, 'character', 'trava-p5a-' || v_sufixo, 'Trava P5a')
  returning id into v_entity;

  insert into public.entity_images (entity_id, asset_id, user_id, role) values
    (v_entity, v_a, v_user, 'visual_rosto'),
    (v_entity, v_b, v_user, 'visual_corpo'),
    (v_entity, v_c, v_user, 'visual_rosto'),
    (v_entity, v_d, v_user, 'folha_completa');

  -- A versão salva: a folha é D, o visual Cereja é A (rosto) e B (corpo).
  insert into public.entity_versions (entity_id, user_id, sheet)
  values (v_entity, v_user, jsonb_build_object(
    'imagens_canonicas', jsonb_build_object('folha_completa', v_d::text),
    'visuais', jsonb_build_array(jsonb_build_object(
      'chave', 'cereja', 'nome', 'Cereja', 'rosto', v_a::text, 'corpo', v_b::text))
  ));

  -- Uma segunda versão com o bloco malformado: itens que não são objeto, e um
  -- objeto sem as chaves. O guarda de tipo tem de deixar a trava de pé.
  insert into public.entity_versions (entity_id, user_id, sheet)
  values (v_entity, v_user, jsonb_build_object(
    'visuais', jsonb_build_array('lixo', 3, jsonb_build_object('nome', 'sem imagens'))
  ));

  -- 1 · o Rosto do visual
  begin
    delete from public.entity_images where entity_id = v_entity and asset_id = v_a;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  insert into resultado values (1, 'imagem de visual congelada', 'apagar o Rosto do visual de uma versão salva',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 2 · o Corpo do visual
  begin
    delete from public.entity_images where entity_id = v_entity and asset_id = v_b;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  insert into resultado values (2, 'imagem de visual congelada', 'apagar o Corpo do visual de uma versão salva',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 3 · o controle: a folha completa continua protegida
  begin
    delete from public.entity_images where entity_id = v_entity and asset_id = v_d;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  insert into resultado values (3, 'vaga canônica congelada (a de antes)', 'apagar a folha completa de uma versão salva',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);

  -- 4 · o rascunho continua livre — com uma versão malformada no caminho
  begin
    delete from public.entity_images where entity_id = v_entity and asset_id = v_c;
    v_estado := case when found then 'apagou' else 'não achou a linha' end;
  exception when others then v_estado := 'erro: ' || sqlerrm;
  end;
  insert into resultado values (4, 'imagem só do rascunho', 'apagar uma imagem que versão nenhuma cita',
    v_estado, 'apagou', case when v_estado = 'apagou' then 'OK' else 'FALHA' end);

  -- 5 · apagar o arquivo de A pela raiz (a cascata de assets) também esbarra
  begin
    delete from public.assets where id = v_a;
    v_estado := 'apagou';
  exception when restrict_violation then v_estado := 'recusou (restrict_violation)';
  end;
  insert into resultado values (5, 'imagem de visual congelada, pela cascata', 'apagar o asset do Rosto do visual',
    v_estado, 'recusou (restrict_violation)', case when v_estado like 'recusou%' then 'OK' else 'FALHA' end);
end;
$$;

-- ---------------------------------------------------------------------------
-- O relatório, forma 1: a tabela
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

  raise exception E'\n\n=====================================================================\n RELATORIO DAS TRAVAS — P5a (as imagens dos visuais)\n Este "erro" E o relatorio. Nada foi gravado: ele tambem e o rollback.\n=====================================================================\n\n%\n\n---------------------------------------------------------------------\n TOTAL %  ·  OK %  ·  FALHA %\n=====================================================================\n',
    v_rel, v_total, v_ok, v_falhas;
end;
$$;

rollback;
