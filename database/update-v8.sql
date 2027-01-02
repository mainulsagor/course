-- Version 8. Supabase > SQL Editor > New query > paste ALL of this file > Run.
-- Use it on a database that already has setup.sql (or fresh-install.sql). It keeps your data and is safe to run again.
-- It includes everything from update-v5, v6 and v7, so you do not need to run those.

alter table public.user_data drop constraint if exists user_data_key_check;
alter table public.user_data add constraint user_data_key_check check (key in ('routine','target','planner','progress','mistakes'));
alter table public.user_data drop constraint if exists user_data_value_check;
alter table public.user_data add constraint user_data_value_check check (pg_column_size(value) < 400000);

-- (from version 5). Supabase > SQL Editor > New query > paste ALL of this > Run.
-- Run it after setup.sql. It keeps your existing data and is safe to run again.

-- site edits, new pages and built-in flashcard changes
create table if not exists public.content (
  key text primary key check (char_length(key) <= 100),
  data jsonb not null check (pg_column_size(data) < 1000000),
  members_only boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.content enable row level security;
drop policy if exists "read" on public.content;
create policy "read" on public.content for select using (not members_only or public.is_member());
drop policy if exists "admin writes" on public.content;
create policy "admin writes" on public.content for all using (public.is_admin()) with check (public.is_admin());

-- admin can see and control members' work
drop policy if exists "admin all" on public.user_data;
create policy "admin all" on public.user_data for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin reads" on public.cards;
create policy "admin reads" on public.cards for select using (public.is_admin());
drop policy if exists "admin edits" on public.cards;
create policy "admin edits" on public.cards for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin removes" on public.cards;
create policy "admin removes" on public.cards for delete using (public.is_admin());
drop policy if exists "admin removes" on public.results;
create policy "admin removes" on public.results for delete using (public.is_admin());

-- (from version 6) payments. Run after update-v5.sql. Safe to run again.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  plan_id text not null,
  plan_name text not null default '',
  amount numeric not null default 0,
  days int not null default 0 check (days between 0 and 3650),
  method text not null check (method in ('bkash','nagad','rocket','admin')),
  sender text not null default '' check (char_length(sender) <= 20),
  trx_id text not null check (char_length(trx_id) between 6 and 40),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
-- one Transaction ID can be used only once
create unique index if not exists payments_trx on public.payments (upper(trx_id)) where status <> 'rejected';

-- price, days and status come from the database, never from the member's browser
create or replace function public.payment_rules() returns trigger language plpgsql security definer set search_path = '' as $$
declare plan jsonb; last_end timestamptz;
begin
  if tg_op = 'INSERT' then
    new.created_at := now(); new.expires_at := null;
    if not public.is_admin() then
      select p into plan from public.settings s, jsonb_array_elements(s.data #> '{plugins,pay,plans}') p
        where s.id = 1 and p->>'id' = new.plan_id and (s.data #>> '{plugins,pay,on}') = 'true';
      if plan is null or new.method = 'admin' then raise exception 'This plan is not available.'; end if;
      if (select count(*) from public.payments where user_id = new.user_id and status = 'pending') >= 3 then
        raise exception 'You already have payments waiting for approval.'; end if;
      new.plan_name := plan->>'name'; new.amount := (plan->>'price')::numeric; new.days := (plan->>'days')::int;
      new.status := 'pending';
    end if;
  end if;
  if new.status = 'approved' and new.expires_at is null then
    select max(expires_at) into last_end from public.payments where user_id = new.user_id and status = 'approved' and id <> new.id;
    new.expires_at := greatest(now(), coalesce(last_end, now())) + make_interval(days => new.days);
  elsif new.status <> 'approved' then new.expires_at := null;
  end if;
  return new;
end $$;
drop trigger if exists payment_rules on public.payments;
create trigger payment_rules before insert or update on public.payments for each row execute function public.payment_rules();

alter table public.payments enable row level security;
drop policy if exists "see own or admin" on public.payments;
create policy "see own or admin" on public.payments for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "add own" on public.payments;
create policy "add own" on public.payments for insert with check (public.is_admin() or (user_id = auth.uid() and public.is_member()));
drop policy if exists "admin edits" on public.payments;
create policy "admin edits" on public.payments for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin removes" on public.payments;
create policy "admin removes" on public.payments for delete using (public.is_admin());
grant select, insert, update, delete on public.payments to authenticated;

-- (from version 7) courses and packages. Run after update-v6.sql. Safe to run again.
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

-- Rocket payments, on a payments table made by an earlier version
alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check check (method in ('bkash','nagad','rocket','admin'));

grant select on public.content to anon, authenticated;
grant insert, update, delete on public.content to authenticated;
