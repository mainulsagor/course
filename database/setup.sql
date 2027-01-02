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
  kind text not null check (kind in ('page','day','story','exam-daily','exam-math','exam-ict','exam-other')),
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
  key text not null check (key in ('routine','target') or key ~ '^plugin_[a-z0-9_]{1,40}$'),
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

create policy "admin reads cards" on public.cards for select using (public.is_admin());
create policy "admin removes cards" on public.cards for delete using (public.is_admin());
create policy "admin manages member data" on public.user_data for all using (public.is_admin()) with check (public.is_admin());
create policy "admin removes results" on public.results for delete using (public.is_admin());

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
