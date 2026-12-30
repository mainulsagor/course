-- Version 5 update. Supabase > SQL Editor > New query > paste ALL of this > Run.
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

-- planner tasks are now saved to the member's account
alter table public.user_data drop constraint if exists user_data_key_check;
alter table public.user_data add constraint user_data_key_check check (key in ('routine','target','planner'));
alter table public.user_data drop constraint if exists user_data_value_check;
alter table public.user_data add constraint user_data_value_check check (pg_column_size(value) < 400000);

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
