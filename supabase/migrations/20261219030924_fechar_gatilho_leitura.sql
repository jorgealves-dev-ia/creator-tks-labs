-- O gatilho de 20261219030459_excluir_personagem nasceu com EXECUTE para todos,
-- que é o padrão do Postgres em função nova. A casa fecha as funções de gatilho
-- desde 07/08/2026: o Supabase as publicaria como /rest/v1/rpc. O gatilho continua
-- disparando — o Postgres só confere EXECUTE na criação do gatilho.
revoke execute on function public.require_character_on_extraction()
  from public, anon, authenticated;
