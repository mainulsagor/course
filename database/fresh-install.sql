-- FRESH INSTALL for a new, empty Supabase project. Run this whole file once.

-- Run this once: Supabase dashboard > SQL Editor > New query > paste > Run.
create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  role text not null default 'user' check (role in ('user','admin')),
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);

-- every new sign-up becomes a normal user; the role never comes from the browser
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email not like '%@user.eudaimonia.invalid' then raise exception 'Register on the website.'; end if;
  insert into public.profiles (id, name, username)
  values (new.id, new.raw_user_meta_data->>'name', split_part(new.email, '@', 1));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.is_member() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and not blocked) $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not blocked) $$;

create table public.settings (id int primary key check (id = 1), data jsonb not null);
create table public.items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('page','day','story')),
  title text not null, number int, members_only boolean not null default false,
  path text not null, created_at timestamptz not null default now()
);
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  is_public boolean not null default false,
  word text not null check (char_length(word) <= 300), meaning text not null check (char_length(meaning) <= 300),
  bangla text, synonym text, antonym text, example text, image_path text,
  created_at timestamptz not null default now()
);
create table public.user_data (
  user_id uuid not null references auth.users on delete cascade,
  key text not null check (key in ('routine','target')),
  value jsonb not null check (pg_column_size(value) < 60000),
  primary key (user_id, key)
);
create table public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  exam text not null check (char_length(exam) <= 80),
  score int not null, total int not null check (total between 1 and 2000),
  taken_at timestamptz not null default now(),
  check (score between 0 and total)
);

alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.items enable row level security;
alter table public.cards enable row level security;
alter table public.user_data enable row level security;
alter table public.results enable row level security;
create policy "see own or admin" on public.results for select using (user_id = auth.uid() or public.is_admin());
create policy "add own" on public.results for insert with check (user_id = auth.uid() and public.is_member());

create policy "own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "edit own" on public.profiles for update using (id = auth.uid() and public.is_member()) with check (id = auth.uid());
-- members may change only their name, never role or blocked
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (name) on public.profiles to authenticated;

create policy "read" on public.settings for select using (true);
create policy "admin writes" on public.settings for all using (public.is_admin()) with check (public.is_admin());
create policy "read" on public.items for select using (true);
create policy "admin writes" on public.items for all using (public.is_admin()) with check (public.is_admin());

create policy "read" on public.cards for select using (is_public or owner = auth.uid());
create policy "add" on public.cards for insert with check (owner = auth.uid() and public.is_member() and (not is_public or public.is_admin()));
create policy "remove" on public.cards for delete using (owner = auth.uid() or (is_public and public.is_admin()));

create policy "own" on public.user_data for all using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member());

create function public.admin_set_user(p_id uuid, p_role text, p_blocked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Only an admin can do this.'; end if;
  if p_id = auth.uid() then raise exception 'You cannot change your own account here.'; end if;
  update public.profiles set role = p_role, blocked = p_blocked where id = p_id;
end $$;

create function public.admin_reset_password(p_id uuid, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Only an admin can do this.'; end if;
  if char_length(p_password) < 8 then raise exception 'Use a password of at least 8 characters.'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = p_id;
  delete from auth.sessions where user_id = p_id;  -- signs the member out
end $$;

create function public.admin_delete_user(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Only an admin can do this.'; end if;
  if p_id = auth.uid() then raise exception 'You cannot delete your own account.'; end if;
  delete from auth.users where id = p_id;  -- profile, cards, results and settings go with it
end $$;

-- file storage
insert into storage.buckets (id, name, public, file_size_limit) values
  ('public-files', 'public-files', true, 20971520),
  ('member-files', 'member-files', false, 20971520),
  ('card-images', 'card-images', false, 2097152);

create policy "admin public files" on storage.objects for all
  using (bucket_id = 'public-files' and public.is_admin()) with check (bucket_id = 'public-files' and public.is_admin());
create policy "admin member files" on storage.objects for all
  using (bucket_id = 'member-files' and public.is_admin()) with check (bucket_id = 'member-files' and public.is_admin());
create policy "members read files" on storage.objects for select
  using (bucket_id = 'member-files' and public.is_member());
create policy "read card images" on storage.objects for select
  using (bucket_id = 'card-images' and (name like 'shared/%' or split_part(name, '/', 1) = auth.uid()::text));
create policy "admin sees card images" on storage.objects for select
  using (bucket_id = 'card-images' and public.is_admin());
create policy "admin removes card images" on storage.objects for delete
  using (bucket_id = 'card-images' and public.is_admin());
create policy "add card images" on storage.objects for insert
  with check (bucket_id = 'card-images' and public.is_member()
    and (split_part(name, '/', 1) = auth.uid()::text or (name like 'shared/%' and public.is_admin())));
create policy "remove card images" on storage.objects for delete
  using (bucket_id = 'card-images' and (split_part(name, '/', 1) = auth.uid()::text or (name like 'shared/%' and public.is_admin())));

-- AFTER you register on the website, make yourself admin (put your user name, remove the two dashes):
-- update public.profiles set role = 'admin' where username = 'yourname';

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

-- Version 6: payments. Run after update-v5.sql. Safe to run again.
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  plan_id text not null,
  plan_name text not null default '',
  amount numeric not null default 0,
  days int not null default 0 check (days between 0 and 3650),
  method text not null check (method in ('bkash','nagad','admin')),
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
