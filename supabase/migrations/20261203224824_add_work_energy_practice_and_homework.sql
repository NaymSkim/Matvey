insert into public.activities(id, title, verification_mode, grade_thresholds, active, updated_at)
values
  ('work-energy-practice', 'Работа и энергия · по шагам', 'visit-only', '{"5":85,"4":65,"3":40,"2":0}'::jsonb, true, now()),
  ('gravity-work-homework', 'Домашняя работа · работа силы тяжести', 'server-graded', '{"5":85,"4":65,"3":40,"2":0}'::jsonb, true, now()),
  ('kinetic-energy-homework', 'Домашняя работа · кинетическая энергия', 'server-graded', '{"5":85,"4":65,"3":40,"2":0}'::jsonb, true, now()),
  ('potential-energy-homework', 'Домашняя работа · потенциальная энергия', 'server-graded', '{"5":85,"4":65,"3":40,"2":0}'::jsonb, true, now())
on conflict (id) do update set
  title = excluded.title,
  verification_mode = excluded.verification_mode,
  grade_thresholds = excluded.grade_thresholds,
  active = excluded.active,
  updated_at = excluded.updated_at;
