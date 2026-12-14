-- =============================================================================
-- O catálogo de vídeo completo — Kling, Seedance e Veo, com versão, resolução e som
-- docs/plano-catalogo-aberto.md §10 — decisão do dono de 14/12/2026
-- =============================================================================
--
-- O dono, em 14/12: «eu quero todos os modelos implementados. Os Kling, Seedance
-- […], os do Veo. E dentro de cada modelo, eu quero ter a possibilidade de
-- escolher qual […] vou utilizar» — e «tudo precisa ser possível configurar antes
-- de enviar para geração: a qualidade, a proporção, a duração». E, no mesmo dia:
-- «para não ficar aquela montoeira de modelos, a gente traz só os mais recentes,
-- os melhores». Então a prateleira é curta: de cada linha, a geração mais nova
-- e a variante rápida dela. As variantes lidas e deixadas de fora (Kling 3.0 4K
-- e Turbo, O3, 2.6, 2.5 Turbo; Seedance 2.0 Fast e Mini) estão com o preço em
-- scratchpad\a3-fonte\tarifas.json, marcadas "later" — entrar é uma migration.
--
-- O que esta migration faz, tudo 0 ⚡:
--
--   1. `ai_models.model_line` — a LINHA do modelo (kling, seedance, veo). A tela
--      escolhe a linha e, dentro dela, a versão. (`model_family`, de 14/12, é
--      outra coisa: o MESMO modelo por dois caminhos.)
--   2. `ai_models.aspect_ratios` — as proporções que o modelo deixa o pedido
--      escolher. Nula = a proporção é a da imagem de entrada.
--   3. `ai_model_video_prices.with_audio` — o som nativo passa a ser dimensão de
--      preço: no Kling e no Veo, com som custa mais.
--   4. 8 modelos novos de imagem-para-vídeo, DESLIGADOS, e 635 linhas de preço
--      novas — duração × resolução × som —, pela régua da casa: custo real em
--      centavos (US$ × 550, para cima) × 1,35, para cima ao múltiplo de 5. As
--      tarifas foram lidas da página de cada modelo em 14/12/2026
--      (scratchpad\a3-fonte\tarifas.json).
--   5. `submit_video_generation` aprende `p_with_audio` (padrão: falso) e
--      `complete_video_generation` relê o preço com ele. Quem chama sem o
--      argumento — o app de antes do deploy, e toda geração já na fila — cai na
--      linha sem som, que é a única que existia: NADA muda para o que já roda.
--
-- Modelo desligado não gasta: `submit_video_generation` recusa (VD003), a tela
-- não o mostra, e o Roteiro não escreve as durações dele.
--
-- ⚠️ Os preços do Seedance são «roughly» na página: a fal cobra por token
-- (altura × largura × duração). A linha guarda o número citado por segundo; o
-- custo real de cada clipe se confere no painel da fal, por id.
--
-- As duas funções abaixo são as de produção, copiadas byte a byte de
-- 20261211024919 e 20260828143000, com TRÊS e UMA troca — geradas por
-- scratchpad\harness\gerar-migration-catalogo-video.mjs, nunca redigitadas.

-- ---------------------------------------------------------------------------
-- 1. A linha e as proporções
-- ---------------------------------------------------------------------------

alter table public.ai_models
  add column model_line text,
  add column aspect_ratios text[];

alter table public.ai_models
  add constraint ai_models_model_line_format
    check (model_line is null or model_line ~ '^[a-z0-9][a-z0-9-]{0,23}$'),
  add constraint ai_models_aspect_ratios_format
    check (
      aspect_ratios is null
      or (
        cardinality(aspect_ratios) > 0
        and array_to_string(aspect_ratios, ',') ~ '^[0-9]{1,2}:[0-9]{1,2}(,[0-9]{1,2}:[0-9]{1,2})*$'
      )
    );

comment on column public.ai_models.model_line is
  'A linha do modelo — kling, seedance, veo. A tela escolhe a linha e, dentro '
  'dela, a versão (decisão do dono, 14/12/2026). Diferente de model_family, que '
  'agrupa os CAMINHOS do mesmo modelo (fal ou direto na fonte).';

comment on column public.ai_models.aspect_ratios is
  'As proporções que o modelo deixa o pedido escolher (16:9, 9:16…). Nula = o '
  'modelo segue a proporção da imagem de entrada, e a tela mostra «da imagem».';

-- ---------------------------------------------------------------------------
-- 2. O som nativo como dimensão de preço
-- ---------------------------------------------------------------------------

alter table public.ai_model_video_prices
  add column with_audio boolean not null default false;

alter table public.ai_model_video_prices
  drop constraint ai_model_video_prices_unique;

alter table public.ai_model_video_prices
  add constraint ai_model_video_prices_unique
    unique (model_id, duration_seconds, resolution, with_audio);

comment on column public.ai_model_video_prices.with_audio is
  'Com o som nativo do modelo ligado. É dimensão de preço: no Kling e no Veo, '
  'com som custa mais; no Seedance, igual. Modelo sem linha with_audio = true '
  'não tem som nativo. A voz da personagem NÃO é isto — é a fala da ElevenLabs '
  'mais a sincronia labial (docs/plano-voz.md).';

-- ---------------------------------------------------------------------------
-- 3. Os modelos novos — desligados
-- ---------------------------------------------------------------------------

insert into public.ai_models (
  provider_id, slug, display_name, capabilities, is_default, enabled, sort_order, model_family
)
select p.id, v.slug, v.nome, '{video_gen}', false, false, v.ordem, v.familia
from public.ai_providers p
cross join (values
  ('kling/v4.5-preview/image-to-video', 'Kling 4.5 Preview', 100, 'kling-4.5-preview'),
  ('kling/v4/image-to-video', 'Kling 4.0', 105, 'kling-4.0'),
  ('kling/v4/flash/image-to-video', 'Kling 4.0 Flash', 110, 'kling-4.0-flash'),
  ('fal-ai/kling-video/v3/pro/image-to-video', 'Kling 3.0 Pro', 120, 'kling-3.0-pro'),
  ('bytedance/seedance-2.5/image-to-video', 'Seedance 2.5', 200, 'seedance-2.5'),
  ('bytedance/seedance-2.5/flash/image-to-video', 'Seedance 2.5 Flash', 205, 'seedance-2.5-flash'),
  ('bytedance/seedance-2.0/image-to-video', 'Seedance 2.0', 210, 'seedance-2.0'),
  ('fal-ai/veo3.1/fast/image-to-video', 'Veo 3.1 Fast', 305, 'veo-3.1-fast')
) as v (slug, nome, ordem, familia)
where p.slug = 'fal';

-- A linha, a ordem e as proporções de TODOS os modelos de vídeo — os de antes também.
update public.ai_models m
   set model_line = v.linha,
       sort_order = v.ordem,
       aspect_ratios = v.proporcoes
  from public.ai_providers p,
       (values
  ('kling/v4.5-preview/image-to-video', 'kling', 100, null::text[]),
  ('kling/v4/image-to-video', 'kling', 105, null::text[]),
  ('kling/v4/flash/image-to-video', 'kling', 110, null::text[]),
  ('fal-ai/kling-video/v3/pro/image-to-video', 'kling', 120, null::text[]),
  ('fal-ai/kling-video/v3/standard/image-to-video', 'kling', 125, null::text[]),
  ('fal-ai/kling-video/v2.1/standard/image-to-video', 'kling', 190, null::text[]),
  ('bytedance/seedance-2.5/image-to-video', 'seedance', 200, null::text[]),
  ('bytedance/seedance-2.5/flash/image-to-video', 'seedance', 205, null::text[]),
  ('bytedance/seedance-2.0/image-to-video', 'seedance', 210, array['21:9', '16:9', '4:3', '1:1', '3:4', '9:16']),
  ('fal-ai/veo3.1/image-to-video', 'veo', 300, array['16:9', '9:16']),
  ('fal-ai/veo3.1/fast/image-to-video', 'veo', 305, array['16:9', '9:16']),
  ('fal-ai/veo3.1/lite/image-to-video', 'veo', 310, array['16:9', '9:16'])
       ) as v (slug, linha, ordem, proporcoes)
 where p.id = m.provider_id
   and p.slug = 'fal'
   and m.slug = v.slug;

-- ---------------------------------------------------------------------------
-- 4. Os preços — duração × resolução × som, pela régua da casa
-- ---------------------------------------------------------------------------
-- numeric, nunca float: 0.03 × 4 × 550 tem de dar 66 exatos, não 66,00000000000001.

insert into public.ai_model_video_prices (
  model_id, duration_seconds, resolution, with_audio, sparks, real_cost_cents, sort_order
)
select m.id,
       s.segundos,
       t.resolucao,
       t.com_som,
       (ceil(ceil(t.usd_por_segundo * s.segundos * 550) * 1.35 / 5) * 5)::integer,
       ceil(t.usd_por_segundo * s.segundos * 550)::integer,
       s.segundos * 10 + t.ordem
from (values
  ('kling/v4.5-preview/image-to-video', '480p', false, 0.049, 3, 45, 1, 0),
  ('kling/v4.5-preview/image-to-video', '1080p', false, 0.197, 3, 45, 1, 4),
  ('kling/v4/image-to-video', '720p', false, 0.157, 3, 30, 1, 2),
  ('kling/v4/image-to-video', '1080p', false, 0.235, 3, 30, 1, 4),
  ('kling/v4/image-to-video', '4k', false, 0.549, 3, 30, 1, 6),
  ('kling/v4/flash/image-to-video', '720p', false, 0.094, 3, 20, 1, 2),
  ('fal-ai/kling-video/v3/pro/image-to-video', '1080p', false, 0.112, 3, 15, 1, 4),
  ('fal-ai/kling-video/v3/pro/image-to-video', '1080p', true, 0.168, 3, 15, 1, 5),
  ('fal-ai/kling-video/v3/standard/image-to-video', '720p', false, 0.084, 3, 15, 1, 2),
  ('fal-ai/kling-video/v3/standard/image-to-video', '720p', true, 0.126, 3, 15, 1, 3),
  ('bytedance/seedance-2.5/image-to-video', '480p', false, 0.2205, 4, 30, 1, 0),
  ('bytedance/seedance-2.5/image-to-video', '480p', true, 0.2205, 4, 30, 1, 1),
  ('bytedance/seedance-2.5/image-to-video', '720p', false, 0.4730, 4, 30, 1, 2),
  ('bytedance/seedance-2.5/image-to-video', '720p', true, 0.4730, 4, 30, 1, 3),
  ('bytedance/seedance-2.5/image-to-video', '1080p', false, 1.164, 4, 30, 1, 4),
  ('bytedance/seedance-2.5/image-to-video', '1080p', true, 1.164, 4, 30, 1, 5),
  ('bytedance/seedance-2.5/image-to-video', '4k', false, 1.840, 4, 30, 1, 6),
  ('bytedance/seedance-2.5/image-to-video', '4k', true, 1.840, 4, 30, 1, 7),
  ('bytedance/seedance-2.5/flash/image-to-video', '480p', false, 0.1345, 4, 30, 1, 0),
  ('bytedance/seedance-2.5/flash/image-to-video', '480p', true, 0.1345, 4, 30, 1, 1),
  ('bytedance/seedance-2.5/flash/image-to-video', '720p', false, 0.3024, 4, 30, 1, 2),
  ('bytedance/seedance-2.5/flash/image-to-video', '720p', true, 0.3024, 4, 30, 1, 3),
  ('bytedance/seedance-2.0/image-to-video', '720p', false, 0.3034, 4, 15, 1, 2),
  ('bytedance/seedance-2.0/image-to-video', '720p', true, 0.3034, 4, 15, 1, 3),
  ('bytedance/seedance-2.0/image-to-video', '1080p', false, 0.682, 4, 15, 1, 4),
  ('bytedance/seedance-2.0/image-to-video', '1080p', true, 0.682, 4, 15, 1, 5),
  ('fal-ai/veo3.1/image-to-video', '720p', false, 0.20, 4, 8, 2, 2),
  ('fal-ai/veo3.1/image-to-video', '720p', true, 0.40, 4, 8, 2, 3),
  ('fal-ai/veo3.1/image-to-video', '1080p', false, 0.20, 4, 8, 2, 4),
  ('fal-ai/veo3.1/image-to-video', '1080p', true, 0.40, 4, 8, 2, 5),
  ('fal-ai/veo3.1/image-to-video', '4k', false, 0.40, 4, 8, 2, 6),
  ('fal-ai/veo3.1/image-to-video', '4k', true, 0.60, 4, 8, 2, 7),
  ('fal-ai/veo3.1/fast/image-to-video', '720p', false, 0.10, 4, 8, 2, 2),
  ('fal-ai/veo3.1/fast/image-to-video', '720p', true, 0.15, 4, 8, 2, 3),
  ('fal-ai/veo3.1/fast/image-to-video', '1080p', false, 0.10, 4, 8, 2, 4),
  ('fal-ai/veo3.1/fast/image-to-video', '1080p', true, 0.15, 4, 8, 2, 5),
  ('fal-ai/veo3.1/fast/image-to-video', '4k', false, 0.30, 4, 8, 2, 6),
  ('fal-ai/veo3.1/fast/image-to-video', '4k', true, 0.35, 4, 8, 2, 7),
  ('fal-ai/veo3.1/lite/image-to-video', '720p', false, 0.03, 4, 8, 2, 2),
  ('fal-ai/veo3.1/lite/image-to-video', '720p', true, 0.05, 4, 8, 2, 3),
  ('fal-ai/veo3.1/lite/image-to-video', '1080p', false, 0.05, 4, 8, 2, 4),
  ('fal-ai/veo3.1/lite/image-to-video', '1080p', true, 0.08, 4, 8, 2, 5)
) as t (slug, resolucao, com_som, usd_por_segundo, de, ate, passo, ordem)
join public.ai_models m on m.slug = t.slug
join public.ai_providers p on p.id = m.provider_id and p.slug = 'fal'
cross join lateral generate_series(t.de, t.ate, t.passo) as s (segundos)
on conflict (model_id, duration_seconds, resolution, with_audio) do nothing;

-- ---------------------------------------------------------------------------
-- 5. submit_video_generation aprende p_with_audio
-- ---------------------------------------------------------------------------
-- Argumento novo = assinatura nova: a de antes sai, senão ficariam duas e a
-- chamada sem o argumento seria ambígua.

drop function public.submit_video_generation(
  uuid, uuid, text, integer, text, text, jsonb, jsonb, jsonb, uuid, uuid
);

create or replace function public.submit_video_generation(
  p_model_id uuid,
  p_project_id uuid,
  p_node_id text,
  p_duration_seconds integer,
  p_resolution text,
  p_prompt_user_pt text default null,
  p_prompt_compiled jsonb default null,
  p_params jsonb default null,
  p_summary jsonb default null,
  p_scene_id uuid default null,
  -- C2 (10/12/2026): em qual fluxo. Nulo cai no primeiro — a chamada de antes.
  p_workflow_id uuid default null,
  p_with_audio boolean default false
)
returns public.generations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_provider_slug text;
  v_model_slug text;
  v_sparks integer;
  v_workflow_id uuid;
  v_balance integer;
  v_scene_ordem integer;
  v_generation public.generations;
begin
  if v_user_id is null then
    raise exception 'submit_video_generation requires an authenticated session'
      using errcode = 'insufficient_privilege';
  end if;

  -- O projeto tem de ser de quem chama. `security definer` desliga o RLS, então
  -- esta checagem é a que sobra — sem ela, alguém arquivaria a própria geração
  -- na aba de outra pessoa.
  --
  -- C2 (10/12/2026): o cliente tem vários fluxos, e quem chama NOMEIA um — e o
  -- nome é conferido, nunca aceito: o fluxo tem de ser deste projeto, e o
  -- projeto, de quem chama. Fluxo de outro cliente é VD009, antes de tudo. Sem
  -- fluxo nomeado (a chamada de antes do deploy), cai no primeiro do cliente.
  if not exists (
    select 1 from public.projects p
     where p.id = p_project_id
       and p.user_id = v_user_id
  ) then
    raise exception 'project not found for this user'
      using errcode = 'VD002';
  end if;

  if p_workflow_id is not null then
    select w.id into v_workflow_id
      from public.workflows w
     where w.id = p_workflow_id
       and w.project_id = p_project_id;

    if v_workflow_id is null then
      raise exception 'workflow not found in this project'
        using errcode = 'VD009';
    end if;
  else
    select w.id into v_workflow_id
      from public.workflows w
     where w.project_id = p_project_id
     order by w.sort_order, w.created_at, w.id
     limit 1;

    if v_workflow_id is null then
      raise exception 'project not found for this user'
        using errcode = 'VD002';
    end if;
  end if;

  -- VD008 — a cena tem de ser do chamador e deste projeto (Ciclo 3, D1).
  if p_scene_id is not null then
    select s.ordem into v_scene_ordem
      from public.storyboard_scenes s
      join public.storyboards sb on sb.id = s.storyboard_id
     where s.id = p_scene_id
       and s.user_id = v_user_id
       and sb.project_id = p_project_id;

    if v_scene_ordem is null then
      raise exception 'scene not found for this user in this project'
        using errcode = 'VD008';
    end if;
  end if;

  -- O modelo, e ele tem de ser de vídeo e estar aceso — para si e para o
  -- fornecedor dele.
  select p.slug, m.slug
    into v_provider_slug, v_model_slug
    from public.ai_models m
    join public.ai_providers p on p.id = m.provider_id
   where m.id = p_model_id
     and m.enabled
     and p.enabled
     and 'video_gen' = any (m.capabilities);

  if v_model_slug is null then
    raise exception 'model is not an enabled video generation model'
      using errcode = 'VD003';
  end if;

  -- O preço, do catálogo e só do catálogo. Sem fallback: um modelo cuja tabela
  -- não precifica esta duração não pode gerar por um preço que a gente saiba
  -- nomear — e nomear outro é como 10 segundos acabariam cobrados como 5.
  select vp.sparks into v_sparks
    from public.ai_model_video_prices vp
   where vp.model_id = p_model_id
     and vp.duration_seconds = p_duration_seconds
     and vp.resolution = p_resolution
     and vp.with_audio = coalesce(p_with_audio, false);

  if v_sparks is null then
    raise exception 'model has no price for this duration and resolution'
      using errcode = 'VD004';
  end if;

  -- Saldo conferido agora, para a recusa ser barata e amigável. Não é reserva:
  -- nada é debitado nem bloqueado, e o mesmo saldo é conferido de novo lá na
  -- frente, quando houver vídeo para pagar.
  select w.balance_cents into v_balance
    from public.wallets w
   where w.user_id = v_user_id;

  if coalesce(v_balance, 0) < v_sparks * public.cents_per_spark() then
    raise exception 'insufficient balance for this video'
      using errcode = 'VD001';
  end if;

  insert into public.generations (
    user_id, model_id, provider, model, media_kind, status,
    project_id, workflow_id, node_id, scene_id,
    prompt_user_pt, prompt_compiled, summary, params,
    cost_real_cents, cost_charged_cents, sparks_charged
  )
  values (
    v_user_id, p_model_id, v_provider_slug, v_model_slug, 'video', 'queued',
    p_project_id, v_workflow_id, p_node_id, p_scene_id,
    p_prompt_user_pt, p_prompt_compiled, p_summary,
    -- As chaves da casa vão à direita do `||` de propósito: elas vencem o que
    -- o chamador mandou. Duração e resolução decidem o preço mais tarde, então
    -- não podem ser texto vindo do navegador — são os valores que esta função
    -- acabou de validar contra o catálogo.
    coalesce(p_params, '{}'::jsonb) || jsonb_build_object(
      'duration_seconds', p_duration_seconds,
      'resolution', p_resolution,
      'with_audio', coalesce(p_with_audio, false),
      'endpoint', v_model_slug
    ),
    0, 0, 0
  )
  returning * into v_generation;

  return v_generation;
end;
$$;

comment on function public.submit_video_generation is
  'Cria a linha de uma geração de vídeo como queued, antes de o provedor ser '
  'chamado — e sem cobrar nada. Fila é intenção, ledger é fato (invariante 5): '
  'o saldo é conferido aqui só para a recusa ser barata, e o débito acontece em '
  'complete_video_generation, quando existe vídeo. Duração, resolução e som '
  '(p_with_audio, desde 14/12/2026; padrão falso) são validados contra '
  'ai_model_video_prices e gravados em params, de onde o preço será relido — o '
  'chamador nomeia, o catálogo precifica. p_scene_id liga o trabalho a uma ficha '
  'já na submissão. p_workflow_id diz em qual fluxo do cliente (C2): conferido, '
  'nunca aceito; nulo cai no primeiro. Recusa com VD001 (saldo), VD002 (projeto '
  'não é do chamador), VD003 (modelo não é de vídeo habilitado), VD004 (sem '
  'preço para essa duração, resolução e som), VD008 (cena não é do chamador ou '
  'não é deste projeto) e VD009 (fluxo não é deste projeto).';

revoke execute on function public.submit_video_generation(
  uuid, uuid, text, integer, text, text, jsonb, jsonb, jsonb, uuid, uuid, boolean
) from public, anon;

grant execute on function public.submit_video_generation(
  uuid, uuid, text, integer, text, text, jsonb, jsonb, jsonb, uuid, uuid, boolean
) to authenticated;

-- ---------------------------------------------------------------------------
-- 6. complete_video_generation relê o preço com o som
-- ---------------------------------------------------------------------------
-- Mesma assinatura: create or replace, os grants ficam. Geração sem a chave
-- with_audio em params (toda a fila de antes) lê como falso.

create or replace function public.complete_video_generation(
  p_generation_id uuid,
  p_provider_job_id text,
  p_status public.generation_status,
  p_result_asset_id uuid default null,
  p_real_cost_cents integer default null,
  p_error_message text default null
)
returns public.generations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_generation public.generations;
  v_sparks integer;
  v_charged integer;
  v_charged_cents integer;
  v_balance integer;
  v_real_cost integer;
  v_scene_ordem integer;
  v_scene_titulo text;
begin
  if p_status not in ('succeeded', 'failed') then
    raise exception 'a video generation can only be completed as succeeded or failed'
      using errcode = 'VD007';
  end if;

  -- A trava que torna a reentrega segura, inclusive simultânea.
  select * into v_generation
    from public.generations
   where id = p_generation_id
     and media_kind = 'video'
   for update;

  if v_generation.id is null then
    raise exception 'no video generation with this id'
      using errcode = 'VD005';
  end if;

  -- Já terminou: não faz nada e devolve o que já era. Esta é a idempotência, e
  -- ela vem antes de qualquer escrita de propósito.
  if v_generation.status in ('succeeded', 'failed', 'canceled') then
    return v_generation;
  end if;

  -- O protocolo tem de bater. A linha pode ainda não ter um — é a janela entre
  -- o submit à fal e o attach — e nesse caso o webhook, que é assinado, é a
  -- autoridade sobre qual trabalho é este.
  if p_provider_job_id is not null and length(btrim(p_provider_job_id)) > 0 then
    if v_generation.provider_job_id is null then
      update public.generations
         set provider_job_id = p_provider_job_id
       where id = v_generation.id;
    elsif v_generation.provider_job_id <> p_provider_job_id then
      raise exception 'this delivery does not belong to this generation'
        using errcode = 'VD006';
    end if;
  end if;

  v_charged := 0;
  v_real_cost := coalesce(p_real_cost_cents, 0);

  if p_status = 'succeeded' then
    -- O preço, relido do catálogo pelo que a própria função de submissão gravou
    -- em params. Não é o chamador dizendo quanto custa: é o banco perguntando de
    -- novo ao catálogo, com valores que ele mesmo validou lá atrás.
    select vp.sparks, coalesce(p_real_cost_cents, vp.real_cost_cents)
      into v_sparks, v_real_cost
      from public.ai_model_video_prices vp
     where vp.model_id = v_generation.model_id
       and vp.duration_seconds = (v_generation.params->>'duration_seconds')::integer
       and vp.resolution = v_generation.params->>'resolution'
       and vp.with_audio = coalesce((v_generation.params->>'with_audio')::boolean, false);

    if v_sparks is null then
      raise exception 'model has no price for this duration and resolution'
        using errcode = 'VD004';
    end if;

    v_charged := v_sparks;
    v_charged_cents := v_charged * public.cents_per_spark();

    select w.balance_cents into v_balance
      from public.wallets w
     where w.user_id = v_generation.user_id
     for update;

    if coalesce(v_balance, 0) < v_charged_cents then
      -- Sem exceção, de propósito — ver o cabeçalho. A linha vira failed com o
      -- motivo, ninguém é cobrado, e a fal recebe 2xx e para de reentregar.
      update public.generations
         set status = 'failed',
             error_message = 'saldo insuficiente quando o vídeo ficou pronto',
             cost_real_cents = v_real_cost,
             completed_at = now()
       where id = v_generation.id
      returning * into v_generation;

      return v_generation;
    end if;
  end if;

  update public.generations
     set status = p_status,
         result_asset_id = case when p_status = 'succeeded' then p_result_asset_id else null end,
         sparks_charged = v_charged,
         cost_charged_cents = coalesce(v_charged_cents, 0),
         cost_real_cents = v_real_cost,
         error_message = p_error_message,
         completed_at = now()
   where id = v_generation.id
  returning * into v_generation;

  if v_charged > 0 then
    -- De qual cena é este vídeo, lido da LINHA e não do chamador (Ciclo 3, D1).
    -- Fica dentro do ramo que cobra porque é a única coisa que usa o resultado:
    -- um vídeo que não cobrou não escreve lançamento nenhum.
    --
    -- E ela pode não achar nada mesmo com scene_id preenchido — não pode, na
    -- prática, porque o ON DELETE SET NULL anula a coluna quando a ficha some;
    -- o coalesce abaixo existe assim mesmo, porque um extrato é o último lugar
    -- do sistema onde vale a pena arriscar um NULL propagando para dentro de uma
    -- concatenação e apagando a frase inteira.
    if v_generation.scene_id is not null then
      select s.ordem, sb.titulo
        into v_scene_ordem, v_scene_titulo
        from public.storyboard_scenes s
        join public.storyboards sb on sb.id = s.storyboard_id
       where s.id = v_generation.scene_id;
    end if;

    insert into public.ledger_transactions (
      user_id, kind, amount_cents, cost_real_cents, cost_charged_cents,
      generation_id, description
    )
    values (
      v_generation.user_id,
      'debit',
      -v_charged_cents,
      v_real_cost,
      v_charged_cents,
      v_generation.id,
      case
        when v_scene_ordem is not null
          then 'Vídeo da cena ' || v_scene_ordem
               || ' · «' || left(btrim(coalesce(v_scene_titulo, 'roteiro')), 60) || '»'
        else 'Vídeo no canvas'
      end
    );
  end if;

  return v_generation;
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. A conferência do que ficou
-- ---------------------------------------------------------------------------

do $$
declare
  v_modelos integer;
  v_ligados integer;
  v_sem_linha integer;
  v_precos integer;
  v_padrao_video text;
  v_fora_da_regua integer;
begin
  select count(*), count(*) filter (where m.enabled), count(*) filter (where m.model_line is null)
    into v_modelos, v_ligados, v_sem_linha
    from public.ai_models m
   where 'video_gen' = any (m.capabilities);

  if v_modelos <> 12 then
    raise exception 'catálogo de vídeo: esperava 12 modelos, achei %', v_modelos;
  end if;
  if v_ligados <> 1 then
    raise exception 'catálogo de vídeo: só o Kling 2.1 pode estar ligado — achei % ligado(s)', v_ligados;
  end if;
  if v_sem_linha <> 0 then
    raise exception 'catálogo de vídeo: % modelo(s) sem linha', v_sem_linha;
  end if;

  select count(*) into v_precos from public.ai_model_video_prices;
  if v_precos <> 661 then
    raise exception 'catálogo de vídeo: esperava 661 linhas de preço, achei %', v_precos;
  end if;

  -- A régua, relida de cada linha: Sparks = centavos × 1,35, para cima ao múltiplo de 5.
  select count(*) into v_fora_da_regua
    from public.ai_model_video_prices vp
   where vp.sparks <> (ceil(vp.real_cost_cents * 1.35 / 5) * 5)::integer;
  if v_fora_da_regua <> 0 then
    raise exception 'catálogo de vídeo: % linha(s) de preço fora da régua', v_fora_da_regua;
  end if;

  select m.slug into v_padrao_video
    from public.ai_models m
   where m.is_default and 'video_gen' = any (m.capabilities);
  if v_padrao_video is distinct from 'fal-ai/kling-video/v2.1/standard/image-to-video' then
    raise exception 'catálogo de vídeo: o padrão de vídeo mudou — achei %', v_padrao_video;
  end if;
end;
$$;
