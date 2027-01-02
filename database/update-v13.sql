-- Run once in Supabase > SQL Editor. Includes the version 11 change, so this file is enough on its own.
alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check
  check (kind in ('page','day','story','exam-daily','exam-math','exam-ict','exam-other'));

-- lets plugins save their own data for each member
alter table public.user_data drop constraint if exists user_data_key_check;
alter table public.user_data add constraint user_data_key_check
  check (key in ('routine','target') or key ~ '^plugin_[a-z0-9_]{1,40}$');
