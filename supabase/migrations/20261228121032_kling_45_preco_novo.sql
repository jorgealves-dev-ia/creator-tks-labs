-- O preço novo do Kling 4.5 Preview. Ok do dono em 28/12/2026: «Corrigir os preços».
-- Reescreve 86 linhas do catálogo; não toca em geração nem em lançamento.
--
-- A fal subiu o preço entre 14 e 26/12/2026, nas rotas de texto e de imagem:
--   480p    US$ 0,049 -> 0,066 por segundo      5 s: 185 -> 250 Sparks
--   1080p   US$ 0,197 -> 0,246 por segundo      5 s: 735 -> 915 Sparks
-- A régua é a da casa: centavos = US$/s x segundos x 550, para cima; Sparks =
-- centavos x 1,35, para cima ao múltiplo de 5.
--
-- Um bloco só: ou tudo muda, ou nada muda. Para, sem mudar nada, se
--   · alguém estiver gravando em `generations` e não soltar em 5 segundos;
--   · houver vídeo na fila ou em andamento: a cobrança relê o preço no fim, e a
--     pessoa pagaria diferente do botão;
--   · alguma das 86 linhas não tiver o preço antigo (inclusive se já foi trocado);
--   · no fim, alguma linha de vídeo estiver fora da régua, ou outra tiver mudado.

do $$
declare
  c_modelo   constant text := 'kling/v4.5-preview/image-to-video';
  v_modelo   uuid;
  v_n        integer;
  v_outras   text;
  v_depois   text;
begin
  -- Ninguém grava geração até o fim: um pedido novo espera, e o que já entrou aparece abaixo.
  perform set_config('lock_timeout', '5s', true);
  lock table public.generations in share mode;

  select count(*) into v_n
    from public.generations
   where media_kind = 'video' and status not in ('succeeded', 'failed', 'canceled');
  if v_n > 0 then
    raise exception 'Kling 4.5: % vídeo(s) na fila ou em andamento. Nada foi trocado.', v_n;
  end if;

  select id into v_modelo from public.ai_models where slug = c_modelo;
  if v_modelo is null then
    raise exception 'Kling 4.5: modelo % não encontrado. Nada foi trocado.', c_modelo;
  end if;

  select md5(string_agg(p::text, '|' order by p::text)) into v_outras
    from public.ai_model_video_prices p where p.model_id <> v_modelo;

  create temp table preco_novo on commit drop as
  select t.resolucao, s.segundos,
         ceil(t.antes  * s.segundos * 550)::integer as centavos_antes,
         ceil(t.depois * s.segundos * 550)::integer as centavos_depois
    from (values ('480p', 0.049, 0.066), ('1080p', 0.197, 0.246)) as t (resolucao, antes, depois),
         generate_series(3, 45) as s (segundos);

  -- As linhas do modelo são estas 86, e cada uma tem o preço antigo.
  select count(*) into v_n from public.ai_model_video_prices where model_id = v_modelo;
  if v_n <> 86 then
    raise exception 'Kling 4.5: esperava 86 linhas do modelo, achei %. Nada foi trocado.', v_n;
  end if;

  select count(*) into v_n
    from public.ai_model_video_prices p
    join preco_novo n on n.resolucao = p.resolution and n.segundos = p.duration_seconds
   where p.model_id = v_modelo
     and p.real_cost_cents = n.centavos_antes
     and p.sparks = ceil(n.centavos_antes * 1.35 / 5) * 5;
  if v_n <> 86 then
    raise exception 'Kling 4.5: só % das 86 linhas têm o preço antigo. Nada foi trocado.', v_n;
  end if;

  update public.ai_model_video_prices p
     set real_cost_cents = n.centavos_depois,
         sparks = (ceil(n.centavos_depois * 1.35 / 5) * 5)::integer
    from preco_novo n
   where p.model_id = v_modelo and n.resolucao = p.resolution and n.segundos = p.duration_seconds;
  get diagnostics v_n = row_count;
  if v_n <> 86 then
    raise exception 'Kling 4.5: trocaria % linhas, e não 86. Nada foi trocado.', v_n;
  end if;

  -- A conferência do fim, relida da tabela.
  select count(*) into v_n
    from public.ai_model_video_prices
   where sparks <> (ceil(real_cost_cents * 1.35 / 5) * 5)::integer;
  if v_n > 0 then
    raise exception 'Kling 4.5: % linha(s) de vídeo fora da régua. Nada foi trocado.', v_n;
  end if;

  select count(*) into v_n
    from public.ai_model_video_prices
   where model_id = v_modelo
     and (resolution, duration_seconds, real_cost_cents, sparks) in
         (('480p', 5, 182, 250), ('1080p', 5, 677, 915), ('480p', 45, 1634, 2210), ('1080p', 45, 6089, 8225));
  if v_n <> 4 then
    raise exception 'Kling 4.5: % de 4 preços de amostra bateram. Nada foi trocado.', v_n;
  end if;

  select md5(string_agg(p::text, '|' order by p::text)) into v_depois
    from public.ai_model_video_prices p where p.model_id <> v_modelo;
  if v_depois is distinct from v_outras then
    raise exception 'Kling 4.5: o preço de outro modelo mudou. Nada foi trocado.';
  end if;
end $$;
