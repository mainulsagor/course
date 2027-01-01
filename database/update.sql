-- Run once in Supabase SQL Editor if you already ran setup.sql before this update.
create policy "admin reads cards" on public.cards for select using (public.is_admin());
create policy "admin removes cards" on public.cards for delete using (public.is_admin());
create policy "admin manages member data" on public.user_data for all using (public.is_admin()) with check (public.is_admin());
create policy "admin removes results" on public.results for delete using (public.is_admin());
