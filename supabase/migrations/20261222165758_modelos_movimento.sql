-- M1 · cinco modelos que copiam o movimento de um vídeo (docs/plano-modelos-movimento.md).
-- SÓ INSERE: nenhuma linha que já existe muda, e nenhuma função é tocada.
--
-- Custo por segundo, lido em 22/12/2026 na página de cada rota na fal:
--   Kling 2.6 Pro 0,112 · Kling 3.0 Standard 0,126 · Kling 3.0 Pro 0,168 · DreamActor 2 0,05
--   Wan Motion 0,06 por segundo de 24 quadros. Os nossos trechos têm 30: 0,06 × 30/24 = 0,075.
-- A régua da casa: centavos = teto(US$ × 550) · Sparks = teto(centavos × 1,35 / 5) × 5.
do $$
declare
  v_provider uuid;
  v_before_models integer := (select count(*) from public.ai_models);
  v_before_prices integer := (select count(*) from public.ai_model_video_prices);
  v_new text := '[
    {"slug":"fal-ai/kling-video/v2.6/pro/motion-control","name":"Kling 2.6 Motion Control Pro","ord":161,"family":"kling-motion-26-pro","line":"kling-motion","res":"1080p","usd":0.112},
    {"slug":"fal-ai/kling-video/v3/standard/motion-control","name":"Kling 3.0 Motion Control Standard","ord":162,"family":"kling-motion-30","line":"kling-motion","res":"720p","usd":0.126},
    {"slug":"fal-ai/kling-video/v3/pro/motion-control","name":"Kling 3.0 Motion Control Pro","ord":163,"family":"kling-motion-30-pro","line":"kling-motion","res":"1080p","usd":0.168},
    {"slug":"fal-ai/bytedance/dreamactor/v2","name":"DreamActor 2","ord":170,"family":"dreamactor-2","line":"dreamactor-motion","res":"720p","usd":0.05},
    {"slug":"fal-ai/wan-motion","name":"Wan Motion","ord":171,"family":"wan-motion","line":"wan-motion","res":"720p","usd":0.075}
  ]';
begin
  select id into strict v_provider from public.ai_providers where slug = 'fal';

  if exists (select 1 from public.ai_models where slug in
      (select n.slug from jsonb_to_recordset(v_new::jsonb) as n(slug text))) then
    raise exception 'M1: um destes modelos já está no catálogo';
  end if;

  insert into public.ai_models
    (provider_id, slug, display_name, capabilities, is_default, enabled, sort_order, model_family, model_line)
  select v_provider, n.slug, n.name, '{video_gen}', false, true, n.ord, n.family, n.line
  from jsonb_to_recordset(v_new::jsonb) as n(slug text, name text, ord integer, family text, line text);

  insert into public.ai_model_video_prices
    (model_id, duration_seconds, resolution, with_audio, sparks, real_cost_cents, sort_order)
  select m.id, s, n.res, false, ceil(ceil(n.usd * s * 550) * 1.35 / 5) * 5, ceil(n.usd * s * 550), s
  from jsonb_to_recordset(v_new::jsonb) as n(slug text, res text, usd numeric)
  join public.ai_models m on m.slug = n.slug
  cross join generate_series(4, 30) s;

  if (select count(*) from public.ai_models) <> v_before_models + 5
     or (select count(*) from public.ai_model_video_prices) <> v_before_prices + 135 then
    raise exception 'M1: esperava 5 modelos e 135 preços novos';
  end if;
end;
$$;
