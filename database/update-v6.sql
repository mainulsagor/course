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
