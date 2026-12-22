-- E6. Only the explicit Motion port can select this family. Activated by the owner for E6 validation.
insert into public.ai_models
  (provider_id, slug, display_name, capabilities, is_default, enabled, sort_order, model_family, model_line)
select id, 'fal-ai/kling-video/v2.6/standard/motion-control', 'Kling 2.6 Motion Control Standard',
  '{video_gen}', false, true, 160, 'kling-motion-26', 'kling-motion'
from public.ai_providers where slug = 'fal';

insert into public.ai_model_video_prices
  (model_id, duration_seconds, resolution, with_audio, sparks, real_cost_cents, sort_order)
select m.id, s, '720p', false, ceil(ceil(0.07 * s * 550) * 1.35 / 5) * 5, ceil(0.07 * s * 550), s
from public.ai_models m
cross join generate_series(4,30) s
where m.slug = 'fal-ai/kling-video/v2.6/standard/motion-control';

do $$
begin
  if (select count(*) from public.ai_model_video_prices p
      join public.ai_models m on m.id = p.model_id
      where m.slug = 'fal-ai/kling-video/v2.6/standard/motion-control' and m.enabled
        and not p.with_audio and p.duration_seconds between 4 and 30
        and p.sparks = ceil(ceil(0.07 * p.duration_seconds * 550) * 1.35 / 5) * 5) <> 27
    then raise exception 'E6: invalid motion catalog'; end if;
end;
$$;
