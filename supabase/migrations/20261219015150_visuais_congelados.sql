-- ---------------------------------------------------------------------------
-- P5a · As imagens dos VISUAIS também são imortais numa versão salva
-- ---------------------------------------------------------------------------
--
-- docs/plano-provador-virtual.md §8 (aprovado pelo dono em 18/12/2026, com o
-- ajuste «os visuais têm que entrar já»).
--
-- A ficha de cada versão ganha o bloco `visuais`: uma lista de
-- { chave, nome, rosto, corpo }, onde `rosto` e `corpo` são ids de `assets`,
-- como as vagas de `imagens_canonicas`. Não há coluna nova — a ficha é jsonb.
--
-- O que muda aqui é a trava de 07/08/2026 (spec 4.3 do versionamento):
-- `reject_canonical_entity_image_delete` impede apagar uma imagem que uma
-- versão salva cita, e só lia `imagens_canonicas`. Uma foto de visual, num
-- bloco à parte, ficaria apagável — e a versão congelada passaria a apontar
-- para uma imagem que não existe. Esta migration faz a trava ler os dois.
--
-- Só troca o corpo de uma função. Não toca em linha nenhuma, não cria nem
-- remove coluna, tabela ou gatilho: o gatilho `entity_images_reject_canonical_delete`
-- continua o mesmo, chamando a função pelo nome.
-- ---------------------------------------------------------------------------

-- O padrão da casa: conferir o que se acha antes de mexer. Se o gatilho não
-- estiver lá, trocar a função não protege nada, e o certo é parar.
do $$
begin
  if not exists (
    select 1 from pg_trigger
     where tgname = 'entity_images_reject_canonical_delete'
       and tgrelid = 'public.entity_images'::regclass
       and not tgisinternal
  ) then
    raise exception 'o gatilho entity_images_reject_canonical_delete não existe — a trava das imagens congeladas não está onde a P5a espera';
  end if;
end;
$$;

create or replace function public.reject_canonical_entity_image_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Same account-erasure exception as the other locks in this project.
  if not exists (select 1 from auth.users where id = old.user_id) then
    return old;
  end if;

  -- The sheet stores canonical images as a flat object of role -> asset id, for
  -- example {"turnaround_frente": "b3f2...", "folha_expressoes": null}. The ids
  -- are asset ids: entity_images has a composite primary key and no id column of
  -- its own, so there is nothing else they could be.
  --
  -- Since P5a (18/12/2026) the sheet also has `visuais`, a list of looks, each
  -- with a `rosto` and an optional `corpo` — asset ids too, frozen with the
  -- version exactly like the canonical slots, so they are protected the same way.
  --
  -- The spec says "any row of entity_versions", not "any version of this
  -- entity", so the search is deliberately not scoped by entity_id: an asset
  -- shared with another character must not disappear either. That means a scan
  -- of entity_versions on every image delete, which is acceptable at this scale
  -- and is the honest reading of the rule.
  --
  -- jsonb_typeof guards the sheets that predate each block or were written
  -- without it — jsonb_each_text and jsonb_array_elements raise on the wrong type.
  if exists (
    select 1
    from public.entity_versions ev
    where (
        jsonb_typeof(ev.sheet -> 'imagens_canonicas') = 'object'
        and exists (
          select 1
          from jsonb_each_text(ev.sheet -> 'imagens_canonicas')
            as canonical(image_role, asset_ref)
          where canonical.asset_ref = old.asset_id::text
        )
      )
      or (
        jsonb_typeof(ev.sheet -> 'visuais') = 'array'
        and exists (
          select 1
          from jsonb_array_elements(ev.sheet -> 'visuais') as visual(item)
          where jsonb_typeof(visual.item) = 'object'
            and old.asset_id::text in (visual.item ->> 'rosto', visual.item ->> 'corpo')
        )
      )
  ) then
    raise exception
      'this image is referenced by a saved entity version and cannot be deleted: deleting it would break a frozen snapshot'
      using errcode = 'restrict_violation';
  end if;

  return old;
end;
$$;

comment on function public.reject_canonical_entity_image_delete() is
  'Protects images that a frozen version depends on — its canonical slots and, '
  'since P5a (18/12/2026), the face and body of each of its looks (visuais). An '
  'image referenced only by the living draft stays deletable — the draft is meant '
  'to change.';
