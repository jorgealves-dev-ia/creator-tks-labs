-- A biblioteca de estilos — docs/plano-estilos-video.md §3.5 e «O desenho da E4».
--
-- Um estilo salvo é uma receita com nome: o estilo de base, os ajustes (chaves do
-- catálogo, nunca frases) e um vídeo de exemplo. Os onze da casa não moram aqui:
-- estão no código (src/lib/styles/menu.ts). Aqui moram os que alguém salvou — e o
-- último publicado de cada base é o exemplo do cartão da casa.
--
-- Nada aqui toca em dinheiro: nenhum preço, nenhum lançamento, nenhuma chamada.

create table public.saved_styles (
  id                 uuid        primary key default gen_random_uuid(),
  user_id            uuid        not null references auth.users (id) on delete cascade,
  title              text        not null check (char_length(btrim(title)) between 1 and 60),
  -- A chave do estilo de base. O catálogo mora no código; o banco só confere a forma.
  base_style         text        not null check (base_style ~ '^[a-z][a-z_]{1,39}$'),
  image_choice       jsonb       check (image_choice is null or jsonb_typeof(image_choice) = 'object'),
  video_choice       jsonb       check (video_choice is null or jsonb_typeof(video_choice) = 'object'),
  image_extra_pt     text        check (char_length(image_extra_pt) <= 600),
  video_extra_pt     text        check (char_length(video_extra_pt) <= 600),
  -- Caminhos no balde `style-library`. São CÓPIAS (decisão 10): apagar a geração,
  -- o projeto ou o arquivo da galeria não leva o exemplo.
  example_path       text        not null,
  example_mime       text        not null check (example_mime ~ '^video/'),
  before_path        text,
  from_generation_id uuid        references public.generations (id) on delete set null,
  recipe_version     text,
  published          boolean     not null default false,
  published_at       timestamptz,
  created_at         timestamptz not null default now(),
  -- O arquivo mora na pasta do dono, sempre: uma linha não aponta para o de outro.
  check (split_part(example_path, '/', 1) = user_id::text),
  check (before_path is null or split_part(before_path, '/', 1) = user_id::text),
  check (published = (published_at is not null))
);

comment on table public.saved_styles is
  'Estilos salvos — a biblioteca (docs/plano-estilos-video.md §3.5). O dono lê os '
  'seus; todos leem os publicados. Sem UPDATE: publicar passa por '
  'set_style_published, só para a conta dona da plataforma.';

create index saved_styles_user_idx on public.saved_styles (user_id, created_at desc);
create index saved_styles_published_idx on public.saved_styles (base_style, published_at desc)
  where published;

alter table public.saved_styles enable row level security;

create policy saved_styles_select_own_or_published
  on public.saved_styles for select
  to authenticated
  using (user_id = (select auth.uid()) or published);

-- Salvar nasce sempre privado. Publicar é outro gesto, e de outra pessoa.
create policy saved_styles_insert_own
  on public.saved_styles for insert
  to authenticated
  with check (user_id = (select auth.uid()) and not published);

create policy saved_styles_delete_own
  on public.saved_styles for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- Publicar para todos — só a conta dona da plataforma, e só o estilo que é dela.
-- Não recebe preço, não grava no ledger, não usa SQL dinâmico.
create function public.set_style_published(p_style_id uuid, p_published boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null
     or not exists (select 1 from public.platform_owners o where o.user_id = v_uid) then
    raise exception 'set_style_published: só a conta dona da plataforma publica'
      using errcode = '42501';
  end if;

  update public.saved_styles
     set published    = p_published,
         published_at = case when p_published then now() else null end
   where id = p_style_id
     and user_id = v_uid;

  return found;
end;
$$;

revoke all on function public.set_style_published(uuid, boolean) from public, anon;
grant execute on function public.set_style_published(uuid, boolean) to authenticated;

-- O balde dos exemplos. Privado, como o `assets`: quem entrega o arquivo é a URL
-- assinada, e quem decide se ela sai é a política abaixo.
insert into storage.buckets (id, name, "public", file_size_limit)
values ('style-library', 'style-library', false, 52428800)
on conflict (id) do nothing;

create policy style_library_insert_own
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'style-library'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );

-- Lê o dono do arquivo, ou qualquer conta quando um estilo PUBLICADO aponta para
-- ele — e o estilo tem de ser do dono da pasta.
create policy style_library_select_own_or_published
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'style-library'
    and (
      (select auth.uid())::text = (storage.foldername(objects.name))[1]
      or exists (
        select 1
          from public.saved_styles s
         where s.published
           and s.user_id::text = (storage.foldername(objects.name))[1]
           and (s.example_path = objects.name or s.before_path = objects.name)
      )
    )
  );

create policy style_library_delete_own
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'style-library'
    and (select auth.uid())::text = (storage.foldername(name))[1]
  );
