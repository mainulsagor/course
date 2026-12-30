-- Version 7: courses and packages. Run after update-v6.sql. Safe to run again.
alter table public.user_data drop constraint if exists user_data_key_check;
alter table public.user_data add constraint user_data_key_check check (key in ('routine','target','planner','progress'));

-- lesson videos and notes are stored apart from the public course list, so only buyers can read them
create table if not exists public.lesson_bodies (
  course text not null, lesson text not null,
  data jsonb not null check (pg_column_size(data) < 200000),
  primary key (course, lesson)
);

create or replace function public.has_course(p_course text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.payments p, public.settings s, jsonb_array_elements(s.data #> '{plugins,pay,plans}') plan
    where p.user_id = auth.uid() and p.status = 'approved' and p.expires_at > now()
      and s.id = 1 and plan->>'id' = p.plan_id and (plan->'courses' ? p_course or plan->'courses' ? '*'))
$$;

create or replace function public.can_open_lesson(p_course text, p_lesson text) returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (
    select 1 from public.content c, jsonb_array_elements(c.data->'lessons') l
    where c.key = 'course:' || p_course and l->>'id' = p_lesson and coalesce(c.data->>'draft','false') <> 'true'
      and (l->>'free' = 'true' or (public.is_member() and (c.data->>'free' = 'true' or public.has_course(p_course)))))
$$;

alter table public.lesson_bodies enable row level security;
drop policy if exists "buyers read" on public.lesson_bodies;
create policy "buyers read" on public.lesson_bodies for select using (public.can_open_lesson(course, lesson));
drop policy if exists "admin writes" on public.lesson_bodies;
create policy "admin writes" on public.lesson_bodies for all using (public.is_admin()) with check (public.is_admin());
grant select on public.lesson_bodies to anon, authenticated;
grant insert, update, delete on public.lesson_bodies to authenticated;
