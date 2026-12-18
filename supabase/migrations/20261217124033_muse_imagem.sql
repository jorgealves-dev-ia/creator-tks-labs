-- T2 · o Muse de imagem (Meta, pela fal) — uma linha no catálogo, com o preço do único tamanho.
--
-- Lido na página da fal em 17/12/2026: dois endereços (`meta/muse-image/text-to-image`, só
-- texto; `meta/muse-image/edit`, de 1 a 10 referências), resolução fixa «perto de 2,5
-- megapixels», US$ 0,01 por imagem. O adaptador (`src/lib/providers/fal-image.ts`) escolhe o
-- endereço pela presença de referência; o catálogo guarda UM modelo.
--
-- O preço, pela régua da casa: centavos = teto(0,01 × 550) = 6; Sparks = teto(6 × 1,35 ÷ 5) × 5
-- = 10. Um tamanho só, o 2K: o Muse não desenha 1K nem 4K, e vender um deles seria nomear um
-- tamanho que não sai. Os outros aparecem apagados no bloco, «indisponível».
--
-- Só INSERE: nenhuma linha que existe é tocada. Nasce ligado porque é a última peça — mas o
-- site publicado não tem o adaptador até o push, e mostra o Muse apagado no grupo da fal, o
-- mesmo estado em que mostra hoje o GPT Image 2 (linha sem adaptador). Nenhuma função nova:
-- `record_generation` lê este preço como lê o do Nano Banana.

do $$
begin
  if not exists (select 1 from public.ai_providers where slug = 'fal') then
    raise exception 'o fornecedor fal não está no catálogo';
  end if;

  if exists (select 1 from public.ai_models where slug = 'meta/muse-image') then
    raise exception 'o Muse já está no catálogo — esta migration não reescreve';
  end if;
end
$$;

insert into public.ai_models
  (provider_id, slug, display_name, capabilities, image_sparks, is_default, enabled, sort_order)
select p.id, 'meta/muse-image', 'Muse Image', '{image_gen}', 10, false, true, 60
  from public.ai_providers p
 where p.slug = 'fal';

insert into public.ai_model_image_prices (model_id, image_size, sparks, sort_order)
select m.id, '2K', 10, 20
  from public.ai_models m
  join public.ai_providers p on p.id = m.provider_id
 where p.slug = 'fal'
   and m.slug = 'meta/muse-image';
