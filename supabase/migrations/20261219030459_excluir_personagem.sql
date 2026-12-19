-- ---------------------------------------------------------------------------
-- Excluir personagem é excluir de verdade (decisão do dono, 19/12/2026)
-- ---------------------------------------------------------------------------
--
-- Até aqui, "Excluir personagem" arquivava: a linha de `entities` ficava, com
-- `archived_at`, e o @ continuava preso — `entities_handle_unique_per_user` conta
-- as arquivadas. O dono apagou a @soraiajully para recomeçar e não conseguiu usar
-- o nome de novo. A decisão dele: «se eu apertar que é para excluir, é excluir
-- literalmente, mesmo se for um personagem que já tenha sido utilizado».
--
-- O que sai: a personagem, a ficha, as versões salvas, os vínculos das imagens
-- da ficha e os vínculos com os clientes. O @ fica livre na hora.
--
-- O que fica, e por quê — o extrato não perde uma linha:
--
--   generations   o registro de cada imagem que ela gerou. Hoje `entity_id` é
--                 ON DELETE CASCADE: apagar a personagem apagaria a geração, e o
--                 `generation_id` do ledger (ON DELETE SET NULL) viraria um UPDATE
--                 no ledger — que a trava append-only recusa. Passa a SET NULL: a
--                 geração fica, solta. `entity_version_id` já era SET NULL.
--   extractions   as leituras de foto pagas da ficha. Mesma história, pelo
--                 `extraction_id` do ledger. Passa a SET NULL. A forma
--                 `extractions_subject_shape` exigia personagem em toda leitura
--                 de personagem; essa exigência sai do CHECK — que valeria também
--                 para o SET NULL — e vai para um gatilho de INSERT, onde ela
--                 sempre quis estar: leitura nova de personagem sem personagem
--                 continua recusada (23514), leitura antiga de personagem
--                 excluída fica de pé.
--   assets        as fotos enviadas e as imagens geradas ficam na galeria: um
--                 arquivo pode estar num card de outro fluxo.
--
-- E a porta é uma só: `delete_character`, security definer, que confere a dona
-- e marca a exclusão numa configuração local da transação. As duas travas de
-- imagem congelada abrem para essa marca — e só quando a linha da personagem já
-- saiu, que é o que distingue a cascata de uma tentativa de apagar uma versão
-- avulsa. Fora dessa porta, versão salva continua impossível de apagar.
-- ---------------------------------------------------------------------------

-- 1 · as gerações ficam, soltas -----------------------------------------------

alter table public.generations
  drop constraint generations_entity_id_fkey,
  add constraint generations_entity_id_fkey
    foreign key (entity_id) references public.entities (id) on delete set null;

-- 2 · as leituras pagas ficam, soltas -----------------------------------------

alter table public.extractions
  drop constraint extractions_entity_id_fkey,
  add constraint extractions_entity_id_fkey
    foreign key (entity_id) references public.entities (id) on delete set null;

alter table public.extractions
  drop constraint extractions_subject_shape,
  add constraint extractions_subject_shape check (
    (
      subject = 'character'
      and node_id is null
      and project_id is null
    )
    or (
      subject = 'product'
      and entity_id is null
      and node_id is not null
      and source = 'photo'
      and source_text is null
    )
  );

comment on constraint extractions_subject_shape on public.extractions is
  'subject = product: produto é card de canvas, sem entidade. subject = character: '
  'sem card e sem projeto. A personagem é exigida na hora de gravar pelo gatilho '
  'extractions_character_needs_entity, não aqui: uma leitura de personagem excluída '
  '(19/12/2026) fica com entity_id nulo, e o extrato continua apontando para ela.';

create or replace function public.require_character_on_extraction()
returns trigger
language plpgsql
set search_path to ''
as $$
begin
  if new.subject = 'character' and new.entity_id is null then
    raise exception 'a character reading must point at a character'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger extractions_character_needs_entity
  before insert on public.extractions
  for each row execute function public.require_character_on_extraction();

-- 3 · as travas abrem para a exclusão da dona, e só para ela --------------------

create or replace function public.reject_entity_version_delete()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  -- Erasing the account must still work. During that cascade the auth.users row
  -- is already gone by the time this fires, which is the signal that the delete
  -- is a legitimate erasure rather than someone rewriting history. This is why
  -- the row carries its own user_id: the entities row has already been removed
  -- at this point, so it cannot be consulted.
  --
  -- security definer because `authenticated` cannot read auth.users.
  if not exists (select 1 from auth.users where id = old.user_id) then
    return old;
  end if;

  -- Deleting the character (19/12/2026): `delete_character` marks this
  -- transaction with the entity being deleted, and by the time the cascade
  -- reaches a version the entities row is already gone. Both halves are
  -- required: the mark alone would let someone set it and delete a version of a
  -- character that still exists.
  if current_setting('tks.excluindo_personagem', true) = old.entity_id::text
     and not exists (select 1 from public.entities where id = old.entity_id) then
    return old;
  end if;

  raise exception
    'entity_versions is append-only: a saved version can never be deleted — delete the character instead'
    using errcode = 'restrict_violation';
end;
$$;

create or replace function public.reject_canonical_entity_image_delete()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  -- Same account-erasure exception as the other locks in this project.
  if not exists (select 1 from auth.users where id = old.user_id) then
    return old;
  end if;

  -- Same character-deletion exception as reject_entity_version_delete: only this
  -- character's links go, and only once the character itself is gone. The asset
  -- stays, so an image another character's version cites is untouched — its own
  -- link is a different row.
  if current_setting('tks.excluindo_personagem', true) = old.entity_id::text
     and not exists (select 1 from public.entities where id = old.entity_id) then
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

-- 4 · a porta --------------------------------------------------------------------

create or replace function public.delete_character(p_entity_id uuid)
returns boolean
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'delete_character needs a signed-in user'
      using errcode = 'insufficient_privilege';
  end if;

  perform set_config('tks.excluindo_personagem', p_entity_id::text, true);

  delete from public.entities
   where id = p_entity_id
     and user_id = v_user
     and kind = 'character';

  if not found then
    perform set_config('tks.excluindo_personagem', '', true);
    return false;
  end if;

  perform set_config('tks.excluindo_personagem', '', true);
  return true;
end;
$$;

comment on function public.delete_character(uuid) is
  'Excluir personagem (19/12/2026): apaga a personagem da dona — ficha, versões, '
  'vínculos de imagem e de cliente — e libera o @. Gerações e leituras ficam, com '
  'entity_id nulo, e o extrato não muda. Devolve false se não for personagem dela.';

revoke all on function public.delete_character(uuid) from public, anon;
grant execute on function public.delete_character(uuid) to authenticated;
