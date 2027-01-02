-- Run once in Supabase > SQL Editor (needed only for adding your own exams from the admin panel).
alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check check (kind in ('page','day','story','exam-daily','exam-math','exam-ict','exam-other'));
