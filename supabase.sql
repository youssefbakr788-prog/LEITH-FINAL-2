create table if not exists public.leith_eternal(
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 data jsonb not null);
alter table public.leith_eternal enable row level security;
create policy "own row" on public.leith_eternal for all to authenticated
 using (auth.uid()=user_id) with check (auth.uid()=user_id);
