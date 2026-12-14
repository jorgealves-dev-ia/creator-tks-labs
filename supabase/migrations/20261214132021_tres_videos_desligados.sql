-- =============================================================================
-- Catálogo aberto · A2 preparada — os três primeiros modelos de vídeo, DESLIGADOS
-- docs/plano-catalogo-aberto.md, §5 (A2) e §8 — decisões do dono de 14/12/2026
-- =============================================================================
--
-- O que esta migration faz, e só isto:
--
--   1. uma coluna nova, `ai_models.model_family` — a proposta 8.7 aprovada pelo
--      dono: «um modelo, dois caminhos». Cada CAMINHO (pela fal, direto na fonte)
--      continua sendo uma linha de `ai_models`, com endereço, chave e preço
--      próprios; a família diz quais linhas são o MESMO modelo, para a tela
--      mostrar um só com a escolha do caminho ao lado. Nula = um caminho só.
--      **Nenhuma função que cobra muda**: o preço continua por linha;
--
--   2. três modelos de vídeo da fal — Veo 3.1 Lite, Kling 3.0 Standard e Veo 3.1,
--      a escolha do dono em 14/12 — com **enabled = false**;
--
--   3. o preço de cada um, por duração × resolução, MUDO.
--
-- **Por que desligados.** Decisão do dono, 14/12: *nenhum clipe mudo pago — os
-- testes esperam o áudio pronto*. Desligado, um modelo não aparece em seletor
-- nenhum (src/lib/ai/catalog.ts lê só os ligados), `submit_video_generation`
-- recusa vídeo nele (VD003: «model is not an enabled video generation model») e o
-- Roteiro não escreve as durações dele (`carregarDuracoesAnimaveis` também filtra
-- `enabled`). **Nada pode gastar com eles.** Cada um é ligado por uma migration
-- pequena, no dia do teste pago com voz — que é a prova da A2.
--
-- **Nenhuma linha que já existe é tocada**: nem o Kling 2.1, nem o padrão, nem
-- preço nenhum. A coluna nova nasce nula nas 14 linhas de hoje.
--
-- -----------------------------------------------------------------------------
-- O preço — a régua da casa, a mesma de 20260813170000
-- -----------------------------------------------------------------------------
--
-- custo real em centavos = US$ × 550 (src/lib/ai/pricing.ts), arredondado para
-- cima; Sparks = centavos × 1,35, arredondado para cima ao múltiplo de 5. A régua
-- foi conferida contra a linha de hoje: Kling 2.1, US$ 0,28 → 154 c → 210 ⚡.
--
-- Fonte, lida em 14/12/2026 na página de cada modelo (fal.ai/models/<rota>/llms.txt;
-- cópias em scratchpad\a0-fonte\paginas\):
--
--   Veo 3.1 Lite   "$0.03 for 720p without audio … $0.05 for 1080p without audio"
--                  por segundo; durações "4s" "6s" "8s"; 720p e 1080p.
--   Kling 3.0 Std  "$0.084 (audio off)" por segundo; durações "3" a "15".
--                  Sem campo de resolução: no Kling ela é do endpoint, como no 2.1
--                  — a linha diz 720p, a CONFIRMAR no clipe do teste pago.
--   Veo 3.1        "$0.20 without audio … for 720p or 1080p" por segundo;
--                  durações "4s" "6s" "8s". O 4k (preço outro) fica de fora.
--
-- Só o preço MUDO entra: o pedido sai com o som desligado (resposta 8.3). A tabela
-- não tem a dimensão do som, e não precisa ter enquanto ninguém o pedir.

-- -----------------------------------------------------------------------------
-- 1. A família — um modelo, dois caminhos
-- -----------------------------------------------------------------------------

alter table public.ai_models
  add column model_family text;

alter table public.ai_models
  add constraint ai_models_model_family_format
    check (model_family is null or model_family ~ '^[a-z0-9][a-z0-9.-]{0,39}$');

-- Um caminho por fornecedor dentro da família: «Veo 3.1 pela fal» existe uma vez.
create unique index ai_models_family_per_provider
  on public.ai_models (model_family, provider_id)
  where model_family is not null;

comment on column public.ai_models.model_family is
  'Quais linhas são o MESMO modelo servido por caminhos diferentes — pela fal ou '
  'direto na fonte (proposta 8.7 do plano-catalogo-aberto, aprovada em 14/12/2026). '
  'Cada caminho é uma linha, com endereço, chave e preço próprios; a tela agrupa '
  'pela família e mostra a escolha do caminho. Nula = um caminho só. Um caminho por '
  'fornecedor dentro da família (ai_models_family_per_provider).';

-- -----------------------------------------------------------------------------
-- 2. Os três modelos — desligados
-- -----------------------------------------------------------------------------

insert into public.ai_models (
  provider_id, slug, display_name, capabilities, is_default, enabled, sort_order, model_family
)
select p.id, v.slug, v.nome, '{video_gen}', false, false, v.ordem, v.familia
from public.ai_providers p
cross join (values
  ('fal-ai/veo3.1/lite/image-to-video',              'Veo 3.1 Lite',       20, 'veo-3.1-lite'),
  ('fal-ai/kling-video/v3/standard/image-to-video',  'Kling 3.0 Standard', 30, 'kling-3.0-standard'),
  ('fal-ai/veo3.1/image-to-video',                   'Veo 3.1',            40, 'veo-3.1')
) as v (slug, nome, ordem, familia)
where p.slug = 'fal'
on conflict (provider_id, slug) do nothing;

-- -----------------------------------------------------------------------------
-- 3. O preço — mudo, por duração × resolução
-- -----------------------------------------------------------------------------

insert into public.ai_model_video_prices (
  model_id, duration_seconds, resolution, sparks, real_cost_cents, sort_order
)
select m.id, v.segundos, v.resolucao, v.sparks, v.centavos, v.ordem
from public.ai_models m
join public.ai_providers p on p.id = m.provider_id and p.slug = 'fal'
join (values
  -- Veo 3.1 Lite: 720p US$ 0,03/s · 1080p US$ 0,05/s
  ('fal-ai/veo3.1/lite/image-to-video', 4, '720p',   90,  66, 10),
  ('fal-ai/veo3.1/lite/image-to-video', 4, '1080p', 150, 110, 11),
  ('fal-ai/veo3.1/lite/image-to-video', 6, '720p',  135,  99, 20),
  ('fal-ai/veo3.1/lite/image-to-video', 6, '1080p', 225, 165, 21),
  ('fal-ai/veo3.1/lite/image-to-video', 8, '720p',  180, 132, 30),
  ('fal-ai/veo3.1/lite/image-to-video', 8, '1080p', 300, 220, 31),
  -- Kling 3.0 Standard: US$ 0,084/s, 3 a 15 s
  ('fal-ai/kling-video/v3/standard/image-to-video',  3, '720p', 190, 139,  30),
  ('fal-ai/kling-video/v3/standard/image-to-video',  4, '720p', 250, 185,  40),
  ('fal-ai/kling-video/v3/standard/image-to-video',  5, '720p', 315, 231,  50),
  ('fal-ai/kling-video/v3/standard/image-to-video',  6, '720p', 380, 278,  60),
  ('fal-ai/kling-video/v3/standard/image-to-video',  7, '720p', 440, 324,  70),
  ('fal-ai/kling-video/v3/standard/image-to-video',  8, '720p', 500, 370,  80),
  ('fal-ai/kling-video/v3/standard/image-to-video',  9, '720p', 565, 416,  90),
  ('fal-ai/kling-video/v3/standard/image-to-video', 10, '720p', 625, 462, 100),
  ('fal-ai/kling-video/v3/standard/image-to-video', 11, '720p', 690, 509, 110),
  ('fal-ai/kling-video/v3/standard/image-to-video', 12, '720p', 750, 555, 120),
  ('fal-ai/kling-video/v3/standard/image-to-video', 13, '720p', 815, 601, 130),
  ('fal-ai/kling-video/v3/standard/image-to-video', 14, '720p', 875, 647, 140),
  ('fal-ai/kling-video/v3/standard/image-to-video', 15, '720p', 940, 693, 150),
  -- Veo 3.1: US$ 0,20/s em 720p e 1080p
  ('fal-ai/veo3.1/image-to-video', 4, '720p',   595, 440, 10),
  ('fal-ai/veo3.1/image-to-video', 4, '1080p',  595, 440, 11),
  ('fal-ai/veo3.1/image-to-video', 6, '720p',   895, 660, 20),
  ('fal-ai/veo3.1/image-to-video', 6, '1080p',  895, 660, 21),
  ('fal-ai/veo3.1/image-to-video', 8, '720p',  1190, 880, 30),
  ('fal-ai/veo3.1/image-to-video', 8, '1080p', 1190, 880, 31)
) as v (slug, segundos, resolucao, sparks, centavos, ordem) on v.slug = m.slug
on conflict (model_id, duration_seconds, resolution) do nothing;

-- -----------------------------------------------------------------------------
-- 4. A conferência — o padrão RAISE EXCEPTION da casa
-- -----------------------------------------------------------------------------
--
-- Se qualquer número não for o esperado, a migration inteira volta atrás.

do $$
declare
  v_modelos integer;
  v_ligados integer;
  v_precos integer;
  v_padrao_video text;
begin
  select count(*), count(*) filter (where m.enabled)
    into v_modelos, v_ligados
    from public.ai_models m
   where m.model_family in ('veo-3.1-lite', 'kling-3.0-standard', 'veo-3.1');

  if v_modelos <> 3 then
    raise exception 'A2: esperava 3 modelos novos, achei %', v_modelos;
  end if;

  if v_ligados <> 0 then
    raise exception 'A2: os modelos novos nascem DESLIGADOS — achei % ligado(s)', v_ligados;
  end if;

  select count(*) into v_precos
    from public.ai_model_video_prices vp
    join public.ai_models m on m.id = vp.model_id
   where m.model_family in ('veo-3.1-lite', 'kling-3.0-standard', 'veo-3.1');

  if v_precos <> 25 then
    raise exception 'A2: esperava 25 linhas de preço (6 + 13 + 6), achei %', v_precos;
  end if;

  -- O padrão de vídeo continua o de hoje.
  select m.slug into v_padrao_video
    from public.ai_models m
   where m.is_default and 'video_gen' = any (m.capabilities);

  if v_padrao_video is distinct from 'fal-ai/kling-video/v2.1/standard/image-to-video' then
    raise exception 'A2: o padrão de vídeo mudou — achei %', v_padrao_video;
  end if;
end;
$$;
