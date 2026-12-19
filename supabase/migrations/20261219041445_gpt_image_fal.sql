-- A4 · o GPT Image 2 pela fal — duas linhas no catálogo, alta e média, com o preço de 1K, 2K e 4K.
--
-- Decisão do dono, 19/12/2026 (docs/plano-catalogo-aberto.md §11): depois de 12 recusas seguidas dos
-- Nano Banana e do Muse no provador virtual, o GPT Image 2 entra pela fal, nas qualidades alta e média.
--
-- Lido na fal em 19/12: `openai/gpt-image-2` (texto) e `openai/gpt-image-2/edit` (até 16
-- referências); preço por qualidade e tamanho, «incluindo uma imagem de entrada». A qualidade é parte
-- do que se vende, então cada uma é uma linha, com o seu preço por tamanho: `record_generation` lê
-- `ai_model_image_prices` pelo tamanho, como lê o do Nano Banana, e nenhuma função de cobrança muda.
--
-- O preço, pela régua da casa — centavos = teto(US$ × 550); Sparks = teto(centavos × 1,35 ÷ 5) × 5 —,
-- sobre a linha da fal que cobre o tamanho mais pesado de cada faixa (o adaptador nunca desenha
-- maior que ela):
--   alta:  1K US$ 0,219 → 121 ¢ → 165 ⚡ · 2K US$ 0,234 → 129 ¢ → 175 ⚡ · 4K US$ 0,413 → 228 ¢ → 310 ⚡
--   média: 1K US$ 0,061 →  34 ¢ →  50 ⚡ · 2K US$ 0,068 →  38 ¢ →  55 ⚡ · 4K US$ 0,113 →  63 ¢ →  90 ⚡
-- O preço-base (`image_sparks`) é o do 2K, o tamanho padrão do bloco.
--
-- As famílias (proposta 8.7): `gpt-image-2` e `gpt-image-2-medium`. O caminho direto na OpenAI, quando
-- entrar, põe as linhas dela nas mesmas famílias — uma por fornecedor.
--
-- Só INSERE: nenhuma linha que existe é tocada — a linha `gpt-image-2` da OpenAI continua «em breve».
-- Nasce ligado, como o Muse: o site publicado não tem o adaptador até o push, e mostra as duas linhas
-- apagadas, no estado de hoje do GPT Image 2 da OpenAI (linha sem adaptador).

do $$
begin
  if not exists (select 1 from public.ai_providers where slug = 'fal') then
    raise exception 'o fornecedor fal não está no catálogo';
  end if;

  if exists (
    select 1 from public.ai_models m join public.ai_providers p on p.id = m.provider_id
     where p.slug = 'fal' and m.slug in ('openai/gpt-image-2', 'openai/gpt-image-2-medium')
  ) then
    raise exception 'o GPT Image 2 da fal já está no catálogo — esta migration não reescreve';
  end if;
end
$$;

insert into public.ai_models
  (provider_id, slug, display_name, capabilities, image_sparks, is_default, enabled, sort_order, model_family)
select p.id, v.slug, v.display_name, '{image_gen}', v.base, false, true, v.sort_order, v.family
  from public.ai_providers p
 cross join (values
   ('openai/gpt-image-2',        'GPT Image 2 · alta',  175, 70, 'gpt-image-2'),
   ('openai/gpt-image-2-medium', 'GPT Image 2 · média',  55, 71, 'gpt-image-2-medium')
 ) as v(slug, display_name, base, sort_order, family)
 where p.slug = 'fal';

insert into public.ai_model_image_prices (model_id, image_size, sparks, sort_order)
select m.id, v.image_size, v.sparks, v.sort_order
  from public.ai_models m
  join public.ai_providers p on p.id = m.provider_id
  join (values
    ('openai/gpt-image-2',        '1K', 165, 10),
    ('openai/gpt-image-2',        '2K', 175, 20),
    ('openai/gpt-image-2',        '4K', 310, 30),
    ('openai/gpt-image-2-medium', '1K',  50, 10),
    ('openai/gpt-image-2-medium', '2K',  55, 20),
    ('openai/gpt-image-2-medium', '4K',  90, 30)
  ) as v(slug, image_size, sparks, sort_order) on v.slug = m.slug
 where p.slug = 'fal';
